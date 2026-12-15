import { createClient } from 'jsr:@supabase/supabase-js@2'
import * as webpush from 'npm:web-push@3.6.7'




type InAppNotificationRow = {
  user_id: string
  team_id: string | null
  type: string
  title: string
  body: string
  url: string | null
  event_key: string
}

async function saveInAppNotifications(
  supabaseAdmin: any,
  rows: InAppNotificationRow[]
) {
  let inserted = 0
  let duplicates = 0
  let failed = 0

  for (const row of rows) {
    const { error } = await supabaseAdmin
      .from('app_notifications')
      .insert(row)

    if (!error) {
      inserted++
      continue
    }

    // event_key è univoco per utente: i retry della Edge Function
    // non devono creare notifiche duplicate.
    if (error.code === '23505') {
      duplicates++
      continue
    }

    failed++

    console.log('❌ IN-APP NOTIFICATION INSERT FAILED', {
      userId: row.user_id,
      eventKey: row.event_key,
      error: error.message,
    })
  }

  return { inserted, duplicates, failed }
}

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT')!,
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!
)

Deno.serve(async (req) => {
const corsHeaders = {
  'Access-Control-Allow-Origin': req.headers.get('origin') === 'https://lega-degli-eroi-2.vercel.app'
    ? 'https://lega-degli-eroi-2.vercel.app' : 'https://ccezzionale.github.io',
  'Vary': 'Origin',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: corsHeaders,
      })
    }

    const authHeader = req.headers.get('Authorization')

    if (!authHeader) {
      console.log('❌ Missing Authorization header')

      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: corsHeaders,
      })
    }

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      {
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
      }
    )

    const {
      data: { user },
      error: userError,
    } = await supabaseUser.auth.getUser()

    if (userError || !user) {
      console.log('❌ Unauthorized user', {
        error: userError?.message || null,
      })

      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: corsHeaders,
      })
    }

    const body = await req.json()
    const proposalId = body?.proposal_id || null
    const tradeType = body?.trade_type === 'waiver_call'
      ? 'waiver_call'
      : 'standard'
    const eventType = body?.event_type === 'rejected'
      ? 'rejected'
      : 'proposal'

    // Compatibilita temporanea con il vecchio JavaScript della Trade Room.
    const legacyToTeam = body?.to_team || null
    const legacyFromTeamName = body?.from_team_name || 'Una squadra'

    console.log('📩 SEND TARGETED TRADE NOTIFICATION', {
      proposalId,
      tradeType,
      eventType,
      userEmail: user.email,
    })

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: senderProfile, error: senderProfileError } = await supabaseAdmin
      .from('profiles')
      .select('team_id')
      .eq('email', user.email)
      .maybeSingle()

    if (senderProfileError || !senderProfile?.team_id) {
      console.log('❌ Sender profile not found', {
        userEmail: user.email,
        error: senderProfileError?.message || null,
      })

      return new Response(JSON.stringify({ error: 'Sender profile not found' }), {
        status: 400,
        headers: corsHeaders,
      })
    }

    let toTeam: string | null = null
    let senderTeamId: string | null = senderProfile.team_id
    let senderTeamName = legacyFromTeamName

    if (proposalId) {
      let fromTeamId: string | null = null
      let receivingTeamId: string | null = null
      let proposalStatus: string | null = null

      if (tradeType === 'waiver_call') {
        const { data: proposal, error: proposalError } = await supabaseAdmin
          .from('waiver_call_trade_proposals')
          .select('id, proposing_team_id, receiving_team_id, status')
          .eq('id', proposalId)
          .maybeSingle()

        if (proposalError || !proposal) {
          return new Response(JSON.stringify({
            error: proposalError?.message || 'Waiver trade not found',
          }), {
            status: proposalError ? 400 : 404,
            headers: corsHeaders,
          })
        }

        fromTeamId = proposal.proposing_team_id
        receivingTeamId = proposal.receiving_team_id
        proposalStatus = proposal.status
      } else {
        const { data: proposal, error: proposalError } = await supabaseAdmin
          .from('trade_proposals')
          .select('id, from_team, to_team, status')
          .eq('id', proposalId)
          .maybeSingle()

        if (proposalError || !proposal) {
          return new Response(JSON.stringify({
            error: proposalError?.message || 'Trade not found',
          }), {
            status: proposalError ? 400 : 404,
            headers: corsHeaders,
          })
        }

        fromTeamId = proposal.from_team
        receivingTeamId = proposal.to_team
        proposalStatus = proposal.status
      }

      const expectedActorTeam = eventType === 'rejected'
        ? receivingTeamId
        : fromTeamId

      const expectedStatus = eventType === 'rejected'
        ? 'rejected'
        : 'pending'

      toTeam = eventType === 'rejected'
        ? fromTeamId
        : receivingTeamId

      if (String(senderProfile.team_id) !== String(expectedActorTeam)) {
        return new Response(JSON.stringify({
          error: 'You cannot send this notification',
        }), {
          status: 403,
          headers: corsHeaders,
        })
      }

      if (proposalStatus !== expectedStatus) {
        return new Response(JSON.stringify({
          error: `Invalid trade status for ${eventType}: ${proposalStatus}`,
        }), {
          status: 409,
          headers: corsHeaders,
        })
      }

      const { data: senderTeam } = await supabaseAdmin
        .from('teams')
        .select('name')
        .eq('id', senderProfile.team_id)
        .maybeSingle()

      senderTeamName = senderTeam?.name || 'Una squadra'
    } else {
      // Il vecchio client puo ancora inviare una proposta standard durante
      // il breve intervallo tra il deploy della funzione e quello del JS.
      if (eventType !== 'proposal' || tradeType !== 'standard' || !legacyToTeam) {
        return new Response(JSON.stringify({ error: 'Missing proposal_id' }), {
          status: 400,
          headers: corsHeaders,
        })
      }

      toTeam = legacyToTeam
    }

    if (!toTeam || String(senderTeamId) === String(toTeam)) {
      return new Response(JSON.stringify({ error: 'Invalid target team' }), {
        status: 400,
        headers: corsHeaders,
      })
    }

    const isWaiverTrade = tradeType === 'waiver_call'

    const notificationTitle = eventType === 'rejected'
      ? '❌ Niente da fare, fenomeno'
      : isWaiverTrade
        ? '🔁 Qualcuno vuole le tue chiamate'
        : '🤝 Ti cercano al tavolo'

    const defaultBody = eventType === 'rejected'
      ? isWaiverTrade
        ? `${senderTeamName} ha rifiutato la tua proposta di scambio chiamate.`
        : `${senderTeamName} ha rifiutato la tua proposta di trade.`
      : isWaiverTrade
        ? `${senderTeamName} ti ha proposto uno scambio di chiamate settimanali.`
        : `${senderTeamName} ti ha inviato una proposta.`

    const reason = typeof body?.rejection_reason === 'string'
      ? Array.from(String(body.rejection_reason).replace(/[<>]/g, c => c === '<' ? '‹' : '›').replace(/\s+/g,' ').trim()).slice(0,240).join('')
      : ''
    const notificationBody = eventType === 'rejected' && proposalId && !isWaiverTrade && reason
      ? defaultBody + ' «' + reason + '»' : defaultBody

    const suffix = eventType === 'rejected' && !isWaiverTrade && proposalId
      ? '?archive=standard.' + encodeURIComponent(proposalId) : ''
    const inAppUrl = isWaiverTrade
      ? 'waiver.html'
      : 'trade-room.html' + suffix

    const pushUrl = isWaiverTrade
      ? 'https://ccezzionale.github.io/Test/waiver.html'
      : 'https://ccezzionale.github.io/Test/trade-room.html' + suffix

    let inApp = {
      inserted: 0,
      duplicates: 0,
      failed: 0,
    }

    // Il client attuale passa proposal_id. La compatibilità legacy resta
    // valida per le push, ma senza proposal_id non possiamo creare
    // un event_key affidabile e quindi non salviamo una notifica interna.
    if (proposalId) {
      const { data: targetProfiles, error: targetProfilesError } = await supabaseAdmin
        .from('profiles')
        .select('id, team_id')
        .eq('team_id', toTeam)

      if (targetProfilesError) {
        console.log('❌ TARGET PROFILES QUERY ERROR', {
          toTeam,
          error: targetProfilesError.message,
        })

        inApp.failed++
      } else {
        const eventKey = `trade:${tradeType}:${proposalId}:${eventType}`

        const rows: InAppNotificationRow[] = (targetProfiles || []).map((profile) => ({
          user_id: profile.id,
          team_id: profile.team_id,
          type: isWaiverTrade ? 'waiver' : 'trade',
          title: notificationTitle,
          body: notificationBody,
          url: inAppUrl,
          event_key: eventKey,
        }))

        inApp = await saveInAppNotifications(supabaseAdmin, rows)

        console.log('📥 IN-APP TARGETED NOTIFICATION RESULT', {
          toTeam,
          eventKey,
          recipients: rows.length,
          ...inApp,
        })
      }
    }

    const { data: subscriptions, error: subsError } = await supabaseAdmin
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('team_id', toTeam)
      .eq('is_active', true)

    if (subsError) {
      console.log('❌ SUBSCRIPTIONS QUERY ERROR', {
        toTeam,
        error: subsError.message,
      })

      return new Response(JSON.stringify({
        success: true,
        sent: 0,
        failed: 0,
        in_app: inApp,
        push_error: subsError.message,
      }), {
        status: 200,
        headers: corsHeaders,
      })
    }

    console.log('🔔 ACTIVE SUBSCRIPTIONS FOUND', {
      toTeam,
      count: subscriptions?.length || 0,
      subscriptionIds: (subscriptions || []).map((sub) => sub.id),
    })

    const notificationPayload = JSON.stringify({
      title: notificationTitle,
      body: notificationBody,
      url: pushUrl,
    })

    let sent = 0
    let failed = 0

    for (const sub of subscriptions || []) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          notificationPayload
        )

        sent++

        console.log('✅ PUSH SENT', {
          toTeam,
          subscriptionId: sub.id,
        })
      } catch (err) {
        failed++

        const statusCode = err?.statusCode

        console.log('❌ PUSH SEND FAILED', {
          toTeam,
          subscriptionId: sub.id,
          statusCode,
          error: String(err),
        })

        if (statusCode === 404 || statusCode === 410) {
          console.log('🧹 DEACTIVATING DEAD SUBSCRIPTION', {
            subscriptionId: sub.id,
            statusCode,
          })

          await supabaseAdmin
            .from('push_subscriptions')
            .update({
              is_active: false, disabled_reason: `provider_${statusCode}`, disabled_source: 'send-trade-notification',
              updated_at: new Date().toISOString(),
            })
            .eq('id', sub.id)
        }
      }
    }

    console.log('📬 SEND TRADE NOTIFICATION RESULT', {
      toTeam,
      sent,
      failed,
    })

    return new Response(JSON.stringify({
      success: true,
      sent,
      failed,
      in_app: inApp,
    }), {
      status: 200,
      headers: corsHeaders,
    })
  } catch (err) {
    console.log('🔥 UNEXPECTED ERROR SEND TRADE NOTIFICATION', {
      error: String(err),
    })

    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: corsHeaders,
    })
  }
})
