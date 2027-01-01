create table if not exists users (
  id uuid primary key,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('family', 'worker')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists family_profiles (
  user_id uuid primary key references users(id) on delete cascade,
  display_name text not null,
  city text not null default '',
  province text not null default '',
  about text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists worker_profiles (
  user_id uuid primary key references users(id) on delete cascade,
  display_name text not null,
  categories text[] not null default '{}',
  experience_years integer not null default 0,
  certifications text not null default '',
  languages text[] not null default '{}',
  rate_min integer not null default 0,
  rate_max integer not null default 0,
  availability text[] not null default '{}',
  city text not null default '',
  province text not null default '',
  service_area text not null default '',
  bio text not null default '',
  photo_path text not null default '',
  employment_types text[] not null default '{}',
  live_arrangements text[] not null default '{}',
  hidden boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key,
  family_id uuid not null references users(id) on delete cascade,
  category text not null check (category in ('caregiver', 'childcare', 'housekeeper', 'tutor')),
  title text not null,
  city text not null,
  province text not null,
  schedule text not null default '',
  hours_per_week integer not null default 0,
  employment_type text not null default 'either',
  live_arrangement text not null default 'either',
  pay_min integer not null default 0,
  pay_max integer not null default 0,
  languages text[] not null default '{}',
  requirements text not null default '',
  description text not null default '',
  status text not null default 'open' check (status in ('open', 'closed', 'hidden')),
  created_at timestamptz not null default now()
);

create table if not exists favorites (
  family_id uuid not null references users(id) on delete cascade,
  worker_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (family_id, worker_id)
);

create table if not exists invitations (
  id uuid primary key,
  family_id uuid not null references users(id) on delete cascade,
  worker_id uuid not null references users(id) on delete cascade,
  job_id uuid references jobs(id) on delete set null,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create table if not exists applications (
  id uuid primary key,
  job_id uuid not null references jobs(id) on delete cascade,
  worker_id uuid not null references users(id) on delete cascade,
  cover_note text not null default '',
  status text not null default 'submitted' check (status in ('submitted', 'reviewed', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (job_id, worker_id)
);

create table if not exists conversations (
  id uuid primary key,
  family_id uuid not null references users(id) on delete cascade,
  worker_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (family_id, worker_id)
);

create table if not exists messages (
  id uuid primary key,
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists password_resets (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists photos (
  id uuid primary key,
  owner_id uuid not null references users(id) on delete cascade,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists admin_sessions (
  id uuid primary key,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists app_kv (
  key text primary key,
  value text not null
);

create index if not exists jobs_category_idx on jobs (category);
create index if not exists jobs_city_idx on jobs (city);
create index if not exists worker_profiles_city_idx on worker_profiles (city);
create index if not exists messages_conversation_idx on messages (conversation_id, created_at);
create index if not exists applications_job_idx on applications (job_id);
create index if not exists sessions_user_idx on sessions (user_id);
