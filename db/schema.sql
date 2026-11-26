-- Qubit Dynamics schema. Applied with `npm run db:migrate` (idempotent).

create table if not exists app_users (
  seq bigserial primary key,
  id text not null unique,
  name text not null,
  email text not null,
  role text not null check (role in ('Admin', 'Manager', 'Analyst', 'Viewer')),
  status text not null check (status in ('Active', 'Invited', 'Suspended')),
  joined_at date not null,
  last_active date not null
);

create unique index if not exists app_users_email_lower_idx on app_users (lower(email));

create table if not exists revenue_points (
  month text primary key,
  revenue integer not null,
  new_customers integer not null,
  churned integer not null
);

-- A single row (id = 1) holding the workspace owner's profile and preferences.
create table if not exists workspace_settings (
  id integer primary key check (id = 1),
  profile jsonb not null,
  preferences jsonb not null
);

-- Login accounts (separate from "team members" in app_users).
create table if not exists accounts (
  id text primary key,
  name text not null,
  email text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists accounts_email_lower_idx on accounts (lower(email));
