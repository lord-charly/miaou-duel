-- Miaou Duel : base de données des duels.
-- À coller tel quel dans Supabase → SQL Editor → New query → Run.
-- On peut le relancer sans risque : il ne supprime rien.

create table if not exists mdk_players (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  name text not null check (char_length(name) between 1 and 16),
  created_at timestamptz not null default now()
);
create index if not exists mdk_players_room on mdk_players(room);

create table if not exists mdk_duels (
  id uuid primary key default gen_random_uuid(),
  room text not null,
  seed bigint not null,
  d smallint not null check (d between 0 and 3),
  by uuid not null references mdk_players(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists mdk_duels_room on mdk_duels(room, at desc);

create table if not exists mdk_results (
  duel uuid not null references mdk_duels(id) on delete cascade,
  player uuid not null references mdk_players(id) on delete cascade,
  t int not null check (t between 0 and 86400),
  m int not null check (m between 0 and 999),
  h int not null check (h between 0 and 99),
  at timestamptz not null default now(),
  primary key (duel, player)
);

create table if not exists mdk_subs (
  endpoint text not null,
  player uuid not null references mdk_players(id) on delete cascade,
  sub jsonb not null,
  at timestamptz not null default now(),
  primary key (endpoint, player)
);
create index if not exists mdk_subs_player on mdk_subs(player);

-- Personne n'accède aux tables directement : tout passe par les fonctions ci-dessous,
-- qui vérifient le code du salon. (RLS activé sans aucune règle = accès refusé.)
alter table mdk_players enable row level security;
alter table mdk_duels   enable row level security;
alter table mdk_results enable row level security;
alter table mdk_subs    enable row level security;

create or replace function mdk_check(p_room text, p_player uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from mdk_players where id = p_player and room = p_room) then
    raise exception 'joueuse inconnue dans ce salon';
  end if;
end $$;

-- Liste des prénoms d'un salon (pour « Qui es-tu ? »).
create or replace function mdk_room(p_room text) returns json
language sql security definer set search_path = public stable as $$
  select coalesce(json_agg(json_build_object('id', id, 'name', name) order by created_at), '[]'::json)
  from mdk_players where room = p_room and char_length(p_room) >= 10;
$$;

-- Entrer dans un salon (le crée s'il n'existe pas). Un salon est limité à deux joueuses.
create or replace function mdk_join(p_room text, p_name text, p_player uuid default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid; n int;
begin
  if p_room !~ '^[A-Z0-9-]{10,40}$' then raise exception 'code de salon invalide'; end if;
  if p_player is not null then
    select id into v from mdk_players where id = p_player and room = p_room;
    if v is not null then return v; end if;
  end if;
  if char_length(trim(coalesce(p_name, ''))) = 0 then raise exception 'prénom manquant'; end if;
  select count(*) into n from mdk_players where room = p_room;
  if n >= 2 then raise exception 'ce salon est complet : il est réservé à vous deux'; end if;
  insert into mdk_players(room, name) values (p_room, left(trim(p_name), 16)) returning id into v;
  return v;
end $$;

-- Tout ce qu'il faut pour afficher l'accueil.
create or replace function mdk_new_duel(p_room text, p_player uuid, p_seed bigint, p_d int) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  perform mdk_check(p_room, p_player);
  insert into mdk_duels(room, seed, d, by) values (p_room, p_seed, p_d, p_player) returning id into v;
  return v;
end $$;

create or replace function mdk_result(p_room text, p_player uuid, p_duel uuid, p_t int, p_m int, p_h int) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform mdk_check(p_room, p_player);
  if not exists (select 1 from mdk_duels where id = p_duel and room = p_room) then
    raise exception 'duel introuvable';
  end if;
  insert into mdk_results(duel, player, t, m, h) values (p_duel, p_player, p_t, p_m, p_h)
  on conflict (duel, player) do nothing;
end $$;

revoke all on function mdk_check(text, uuid) from public, anon, authenticated;
grant execute on function mdk_room(text), mdk_join(text, text, uuid), mdk_state(text, uuid),
  mdk_new_duel(text, uuid, bigint, int), mdk_result(text, uuid, uuid, int, int, int),
  mdk_subscribe(text, uuid, jsonb) to anon, authenticated;

-- La fonction « notify » (rôle service_role) lit les joueuses, duels et résultats,
-- et supprime les abonnements expirés. Les projets récents ne lui donnent pas ces droits d'office.
grant usage on schema public to service_role;
grant select on mdk_players, mdk_duels, mdk_results to service_role;
grant select, delete on mdk_subs to service_role;

-- Niveau « Super difficile » (d = 3) : à lancer une fois sur une base déjà créée.
alter table mdk_duels drop constraint if exists mdk_duels_d_check;
alter table mdk_duels add constraint mdk_duels_d_check check (d between 0 and 3);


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
