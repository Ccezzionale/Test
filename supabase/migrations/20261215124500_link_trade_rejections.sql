update public.app_notifications n
set url='trade-room.html?archive='||split_part(n.event_key,':',2)||'.'||split_part(n.event_key,':',3)
where n.url='trade-room.html' and n.type='trade'
and n.event_key ~ '^trade:(standard|conditional):[0-9a-f-]{36}:rejected$'
and (exists(select 1 from public.trade_proposals p where n.event_key='trade:standard:'||p.id::text||':rejected' and p.status='rejected' and n.team_id::text=p.from_team)
or exists(select 1 from public.conditional_trade_offers o where n.event_key='trade:conditional:'||o.id::text||':rejected' and o.status='rejected' and n.team_id=o.from_team_id));