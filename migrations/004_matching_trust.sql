-- Additive matching, location, and trust fields. Existing rows stay in place.

alter table worker_profiles add column if not exists postal_fsa text not null default '';
alter table worker_profiles add column if not exists skills text[] not null default '{}';
alter table worker_profiles add column if not exists cert_tags text[] not null default '{}';
alter table worker_profiles add column if not exists days text[] not null default '{}';
alter table worker_profiles add column if not exists pets_ok boolean not null default false;
alter table worker_profiles add column if not exists non_smoker boolean not null default false;
alter table worker_profiles add column if not exists has_licence boolean not null default false;
alter table worker_profiles add column if not exists has_car boolean not null default false;
alter table worker_profiles add column if not exists special_needs boolean not null default false;
alter table worker_profiles add column if not exists dementia boolean not null default false;
alter table worker_profiles add column if not exists tutor_subjects text[] not null default '{}';
alter table worker_profiles add column if not exists tutor_grades text[] not null default '{}';
alter table worker_profiles add column if not exists cleaning_types text[] not null default '{}';

alter table family_profiles add column if not exists postal_fsa text not null default '';

alter table jobs add column if not exists postal_fsa text not null default '';
alter table jobs add column if not exists skills text[] not null default '{}';
alter table jobs add column if not exists cert_tags text[] not null default '{}';
alter table jobs add column if not exists days text[] not null default '{}';
alter table jobs add column if not exists times text[] not null default '{}';
alter table jobs add column if not exists start_date date;
alter table jobs add column if not exists urgent boolean not null default false;
alter table jobs add column if not exists pets_ok boolean not null default false;
alter table jobs add column if not exists non_smoker boolean not null default false;
alter table jobs add column if not exists needs_licence boolean not null default false;
alter table jobs add column if not exists needs_car boolean not null default false;
alter table jobs add column if not exists special_needs boolean not null default false;
alter table jobs add column if not exists dementia boolean not null default false;
alter table jobs add column if not exists tutor_subject text not null default '';
alter table jobs add column if not exists tutor_grade text not null default '';
alter table jobs add column if not exists cleaning_type text not null default '';

alter table messages add column if not exists hidden boolean not null default false;

create table if not exists blocks (
  blocker_id uuid not null references users(id) on delete cascade,
  blocked_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists reports (
  id uuid primary key,
  reporter_id uuid not null references users(id) on delete cascade,
  target_type text not null check (target_type in ('profile', 'job', 'message')),
  target_id text not null,
  target_user_id uuid references users(id) on delete set null,
  reason text not null,
  note text not null default '',
  status text not null default 'open' check (status in ('open', 'dismissed', 'hidden', 'suspended')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists reports_status_idx on reports (status, created_at desc);
create index if not exists blocks_blocked_idx on blocks (blocked_id);
create index if not exists worker_profiles_fsa_idx on worker_profiles (postal_fsa);
create index if not exists jobs_fsa_idx on jobs (postal_fsa);

-- Remove clearly labelled test jobs and the accounts created while testing the live site.
delete from jobs
where title in ('Live caregiver check — Ottawa', 'Live tutor check — Toronto');

delete from users
where email not like '%@heart2home.example'
  and id in (
    select user_id from worker_profiles where display_name in ('Dom', 'Live Worker', 'Shot Worker')
    union
    select user_id from family_profiles where display_name in ('Shot Family', 'Live Family', 'Live Worker')
  );

-- Keep the earliest open copy of a repeated job post.
update jobs set status = 'hidden'
where id in (
  select id from (
    select id, row_number() over (
      partition by family_id, lower(title), lower(city), category
      order by created_at, id
    ) as rn
    from jobs
    where status = 'open'
  ) ranked
  where rn > 1
);
