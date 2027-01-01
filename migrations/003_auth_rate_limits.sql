create table if not exists auth_rate_limits (
  id uuid primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);

create index if not exists auth_rate_limits_bucket_idx on auth_rate_limits (bucket, created_at);
