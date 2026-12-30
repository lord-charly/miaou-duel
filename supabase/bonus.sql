-- Miaou Duel : points de compensation ajoutés au score total entre deux joueurs.
-- À coller une fois dans Supabase → SQL Editor → New query → Run. On peut le relancer sans risque.

create table if not exists mdk_bonus (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  player uuid not null references mdk_players(id) on delete cascade,
  points int not null,
  note text,
  at timestamptz not null default now()
);
alter table mdk_bonus enable row level security;

-- L'accueil reçoit aussi les points de compensation de chaque joueur du salon.
create or replace function mdk_state(p_room text, p_player uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform mdk_check(p_room, p_player);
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
