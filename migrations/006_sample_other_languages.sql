-- Give a few fictional sample profiles an extra language so Other-language matching can be tried.
update worker_profiles
set languages = ARRAY['FR', 'IT', 'EN', 'Spanish']::text[]
where user_id = 'a1000000-0000-4000-8000-00000000000a'
  and not ('Spanish' = any(languages));

update worker_profiles
set languages = ARRAY['FR', 'EN', 'AR', 'Spanish']::text[]
where user_id = 'a1000000-0000-4000-8000-000000000006'
  and not ('Spanish' = any(languages));
