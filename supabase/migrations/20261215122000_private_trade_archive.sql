alter table public.trade_proposals add column closed_at timestamptz,
 add column rejection_reason text check (rejection_reason is null or (status='rejected' and char_length(rejection_reason)<=240));
alter table public.conditional_trade_offers add column rejection_reason text
 check (rejection_reason is null or (status='rejected' and char_length(rejection_reason)<=240));

-- Recover the message delivered by the previous client, including dismissed notifications.
with prior as (
 select distinct on (event_key) event_key,created_at,substring(body from ' «(.*)»$') as note
 from public.app_notifications where event_key like 'trade:standard:%:rejected'
 order by event_key,created_at
)
update public.trade_proposals t set closed_at=n.created_at,rejection_reason=left(n.note,240)
 from prior n where t.status='rejected' and n.event_key='trade:standard:'||t.id||':rejected';

create function public.trade_archive_guard() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then
   new.rejection_reason:=null;
   new.closed_at:=null;
 elsif old.status in ('rejected','cancelled') then
   if new.rejection_reason is distinct from old.rejection_reason or
      new.from_team is distinct from old.from_team or new.to_team is distinct from old.to_team or
      new.status is distinct from old.status then
     raise exception 'Proposta già archiviata.';
   end if;
   new.closed_at:=old.closed_at;
 elsif new.status in ('rejected','cancelled') then
   new.closed_at:=now();
   if new.rejection_reason is not null and (old.status<>'pending' or new.status<>'rejected' or
      old.to_team is distinct from public.current_team_id()::text or
      new.from_team is distinct from old.from_team or new.to_team is distinct from old.to_team) then
     raise exception 'Motivazione non autorizzata.';
   end if;
 end if;
 return new;
end $$;
create trigger trade_archive_guard before insert or update on public.trade_proposals
for each row execute function public.trade_archive_guard();

create function public.reject_conditional_with_note(p_offer_id uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
 result:=public.conditional_respond_offer(p_offer_id,false);
 update public.conditional_trade_offers set rejection_reason=nullif(btrim(p_reason),'')
 where id=p_offer_id and status='rejected' and to_team_id=public.current_team_id();
 if not found then raise exception 'Proposta non disponibile.'; end if;
 return result;
end $$;
revoke all on function public.reject_conditional_with_note(uuid,text) from public,anon;
grant execute on function public.reject_conditional_with_note(uuid,text) to authenticated;