-- PostgreSQL schema behind the contract in docs/API.md. The app runs without it today.
create type answer_kind as enum ('player','coach','team','college','stadium','country','performer');
create type rarity_mode as enum ('record','crowd');

create table prompts (
  id text primary key,                       -- 'sb-mvp'
  category text not null,
  answer_kind answer_kind not null,
  body text not null,
  hint text,
  valid_through date,                        -- last date the answer list covers
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table answers (
  prompt_id text not null references prompts(id) on delete cascade,
  id text not null,                          -- slug, unique within the prompt
  name text not null,
  aliases text[] not null default '{}',
  tier smallint not null check (tier between 1 and 5),   -- record-based rarity
  rarity_rank integer not null,              -- 0 = most obvious; sets points inside the tier
  note text,
  primary key (prompt_id, id)
);

create unique index one_krillion_per_prompt on answers (prompt_id) where tier = 5;

-- Freeze each board when it is published; later prompt edits then cannot rewrite history.
create table daily_boards (
  date_key date primary key,                 -- UTC
  match_number integer not null unique,
  prompt_ids text[] not null check (cardinality(prompt_ids) = 7),
  rarity rarity_mode not null default 'record'
);

create table players (
  id uuid primary key default gen_random_uuid(),   -- anonymous device identity
  display_name text check (char_length(display_name) between 2 and 24),
  created_at timestamptz not null default now()
);

create table daily_runs (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references players(id) on delete cascade,
  date_key date not null references daily_boards(date_key),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score integer not null default 0 check (score between 0 and 700),
  unique (player_id, date_key)               -- one run per player per day
);

create table run_rounds (
  run_id uuid not null references daily_runs(id) on delete cascade,
  round smallint not null check (round between 1 and 7),
  prompt_id text not null references prompts(id),
  answer_id text,                            -- null = missed
  tier smallint check (tier between 1 and 5),
  points smallint not null check (points between 0 and 100),
  opened_at timestamptz not null,            -- the server's clock decides timeouts
  locked_at timestamptz,
  primary key (run_id, round),
  foreign key (prompt_id, answer_id) references answers(prompt_id, id)
);
create index on run_rounds (prompt_id, answer_id);

-- Crowd rarity input; refresh on a schedule.
create materialized view answer_picks as
  select prompt_id, answer_id, count(*)::int as picks from run_rounds where answer_id is not null group by 1, 2;
create unique index on answer_picks (prompt_id, answer_id);

-- Optional party rooms: everyone plays one seeded board on a shared clock.
create table rooms (
  code char(5) primary key,
  host_id uuid not null references players(id),
  prompt_ids text[] not null,
  rarity rarity_mode not null default 'record',
  state text not null default 'lobby' check (state in ('lobby','playing','reveal','done')),
  round smallint not null default 0,
  round_ends_at timestamptz,
  created_at timestamptz not null default now()
);
create table room_answers (
  room_code char(5) not null references rooms(code) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  round smallint not null,
  answer_id text,
  points smallint not null default 0,
  primary key (room_code, player_id, round)
);
