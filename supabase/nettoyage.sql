-- Miaou Duel : les duels pas terminés (il manque au moins un résultat) disparaissent 7 jours après leur création.
-- Le ménage se fait à chaque actualisation d'un salon. À coller une fois dans Supabase → SQL Editor → Run.

create or replace function mdk_state(p_room text, p_player uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mdk_check(p_room, p_player);
  -- ménage : duels de plus de 7 jours qui n'ont pas les deux résultats (leurs résultats partent avec eux)
  delete from mdk_duels du
  where du.room = p_room and du.at < now() - interval '7 days'
    and (select count(*) from mdk_results r where r.duel = du.id) < 2;
  return json_build_object(
    'players', (select coalesce(json_agg(json_build_object('id', id, 'name', name)), '[]'::json)
                from mdk_players where room = p_room),
    'duels',   (select coalesce(json_agg(x), '[]'::json) from (
                  select id, seed, d, by, (extract(epoch from at) * 1000)::bigint as at
                  from mdk_duels where room = p_room order by at desc limit 300) x),
    'results', (select coalesce(json_agg(x), '[]'::json) from (
                  select r.duel, r.player, r.t, r.m, r.h, (extract(epoch from r.at) * 1000)::bigint as at
                  from mdk_results r join mdk_duels du on du.id = r.duel
                  where du.room = p_room order by r.at desc limit 600) x),
    'bonus',   (select coalesce(json_agg(x), '[]'::json) from (
                  select player, sum(points)::int as points from mdk_bonus where room = p_room group by player) x)
  );
end $$;
