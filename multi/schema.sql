-- Vite un mot ! — base pour le jeu « chacun son téléphone » (Supabase)
-- À exécuter dans l'éditeur SQL du projet Supabase.

create table if not exists rooms (
  code        text primary key,                 -- ex: 'BLEU42' (4-6 caractères, partagé en famille)
  host_name   text not null,
  mode        text not null check (mode in ('theme','ladder')),
  settings    jsonb not null default '{}',      -- thèmes, vies, temps par tour
  state       text not null default 'lobby' check (state in ('lobby','playing','over')),
  created_at  timestamptz not null default now()
);

create table if not exists room_players (
  id          uuid primary key default gen_random_uuid(),
  room_code   text not null references rooms(code) on delete cascade,
  name        text not null,
  avatar      text not null default '🦊',
  small       boolean not null default false,   -- temps doublé pour les petits
  lives       int  not null default 3,
  score       int  not null default 0,
  joined_at   timestamptz not null default now()
);

-- Classement cumulé d'une famille (garde l'historique des parties)
create table if not exists game_results (
  id          bigint generated always as identity primary key,
  room_code   text not null,
  player_name text not null,
  score       int  not null,
  won         boolean not null default false,
  played_at   timestamptz not null default now()
);

-- Sécurité : accès anonyme limité aux salons (pas de comptes pour l'instant).
-- À durcir plus tard (auth anonyme Supabase + règles par salon).
alter table rooms enable row level security;
alter table room_players enable row level security;
alter table game_results enable row level security;
create policy "rooms_all" on rooms for all using (true) with check (true);
create policy "players_all" on room_players for all using (true) with check (true);
create policy "results_all" on game_results for all using (true) with check (true);
