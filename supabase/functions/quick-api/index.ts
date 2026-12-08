import { createClient } from 'jsr:@supabase/supabase-js@2'
import * as webpush from 'npm:web-push@3.6.7'

const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://ccezzionale.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}

const ALLOWED_URLS = new Set([
  'index.html',
  'waiver.html',
  'trade-room.html',
  'classifica.html',
  'giornale.html',
  'regolamento.html',
  'allstar.html',
  'crashoutcup.html',
  'hall-of-fame.html',
  'hall-of-fame.html#albo',
])

const ALLOWED_NOTIFICATION_TYPES = new Set([
  'admin',
  'news',
  'competition',
  'system',
  'trade',
  'waiver',
])

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT') || 'mailto:tringali0511@gmail.com',
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!
)

function cleanText(value: unknown, max: number) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response(JSON.stringify({ error: 'Missing Authorization header' }), { status: 401, headers: corsHeaders })

    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: userError } = await supabaseUser.auth.getUser()
    if (userError || !user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders })

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: callerProfile } = await supabaseAdmin
      .from('profiles')
      .select('id, role')
      .eq('id', user.id)
      .maybeSingle()

    if (callerProfile?.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Admin only' }), { status: 403, headers: corsHeaders })
    }

    const body = await req.json()
    const scope = ['league', 'conference', 'team'].includes(body?.scope) ? body.scope : 'league'
    const conference = cleanText(body?.conference, 80)
    const teamId = cleanText(body?.team_id, 100)
    const notificationType = ALLOWED_NOTIFICATION_TYPES.has(String(body?.notification_type || ''))
      ? String(body.notification_type)
      : 'admin'
    const titleInput = cleanText(body?.title, 100)
    const message = cleanText(body?.message, 600)
    const url = ALLOWED_URLS.has(String(body?.url || '')) ? String(body.url) : null
    const requestId = cleanText(body?.request_id, 120) || crypto.randomUUID()
    const customEventKey = cleanText(body?.event_key, 180)

    const effectiveTitleInput = titleInput || (notificationType === 'admin' ? 'Parla il Commissioner' : '')

    if (!effectiveTitleInput || !message) {
      return new Response(JSON.stringify({ error: 'Titolo e messaggio sono obbligatori' }), { status: 400, headers: corsHeaders })
    }
    if (scope === 'conference' && !conference) {
      return new Response(JSON.stringify({ error: 'Conference mancante' }), { status: 400, headers: corsHeaders })
    }
    if (scope === 'team' && !teamId) {
      return new Response(JSON.stringify({ error: 'Squadra mancante' }), { status: 400, headers: corsHeaders })
    }

    let teamIds: string[] | null = null
    if (scope === 'conference') {
      const { data: teams, error } = await supabaseAdmin.from('teams').select('id').eq('conference', conference)
      if (error) throw error
      teamIds = (teams || []).map((row: any) => String(row.id))
    } else if (scope === 'team') {
      teamIds = [teamId]
    }

    let profileQuery = supabaseAdmin.from('profiles').select('id, team_id').not('team_id', 'is', null)
    if (teamIds) {
      if (!teamIds.length) {
        return new Response(JSON.stringify({ success: true, recipients: 0, inserted: 0, sent: 0 }), { headers: corsHeaders })
      }
      profileQuery = profileQuery.in('team_id', teamIds)
    }

    const { data: profiles, error: profilesError } = await profileQuery
    if (profilesError) throw profilesError

    const title = notificationType === 'admin'
      ? (effectiveTitleInput.startsWith('📢') ? effectiveTitleInput : `📢 ${effectiveTitleInput}`)
      : effectiveTitleInput
    const eventKey = customEventKey || `${notificationType}:${requestId}`
    const insertedUserIds: string[] = []
    let duplicates = 0
    let failed = 0

    for (const profile of profiles || []) {
      const { error } = await supabaseAdmin.from('app_notifications').insert({
        user_id: profile.id,
        team_id: profile.team_id,
        type: notificationType,
        title,
        body: message,
        url,
        event_key: eventKey,
      })

      if (!error) insertedUserIds.push(profile.id)
      else if (error.code === '23505') duplicates++
      else { failed++; console.log('Admin notification insert failed:', error.message) }
    }

    let sent = 0
    let pushFailed = 0

    if (insertedUserIds.length) {
      const { data: subscriptions, error: subsError } = await supabaseAdmin
        .from('push_subscriptions')
        .select('id, user_id, endpoint, p256dh, auth')
        .eq('is_active', true)
        .in('user_id', insertedUserIds)

      if (!subsError) {
        const pushUrl = url ? `https://ccezzionale.github.io/Test/${url}` : 'https://ccezzionale.github.io/Test/'
        const payload = JSON.stringify({ title, body: message, url: pushUrl })

        for (const sub of subscriptions || []) {
          try {
            await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload)
            sent++
          } catch (error: any) {
            pushFailed++
            const statusCode = error?.statusCode || error?.status
            if (statusCode === 404 || statusCode === 410) {
              await supabaseAdmin.from('push_subscriptions').update({ is_active: false, disabled_reason: `provider_${statusCode}`, disabled_source: 'quick-api', updated_at: new Date().toISOString() }).eq('id', sub.id)
            }
          }
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      recipients: (profiles || []).length,
      inserted: insertedUserIds.length,
      duplicates,
      failed,
      sent,
      push_failed: pushFailed,
      event_key: eventKey,
    }), { status: 200, headers: corsHeaders })
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), { status: 500, headers: corsHeaders })
  }
})
