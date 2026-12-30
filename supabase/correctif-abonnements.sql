-- Miaou Duel : un même téléphone peut être abonné aux notifications de tous ses duels.
-- (Avant, chaque nouvel abonnement remplaçait le précédent : seul le dernier duel recevait les notifications.)
-- À coller une fois dans Supabase → SQL Editor → New query → Run. On peut le relancer sans risque.

alter table mdk_subs drop constraint if exists mdk_subs_pkey;
alter table mdk_subs add constraint mdk_subs_pkey primary key (endpoint, player);

create or replace function mdk_subscribe(p_room text, p_player uuid, p_sub jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform mdk_check(p_room, p_player);
  if coalesce(p_sub->>'endpoint', '') !~ '^https://' then raise exception 'abonnement invalide'; end if;
  insert into mdk_subs(endpoint, player, sub) values (p_sub->>'endpoint', p_player, p_sub)
  on conflict (endpoint, player) do update set sub = excluded.sub, at = now();
end $$;
