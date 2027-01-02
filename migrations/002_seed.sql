-- Clearly fictional sample marketplace data for Heart2Home.

insert into users (id, email, password_hash, role, status, consent_at) values

('a1000000-0000-4000-8000-000000000001', 'marie.claire@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000002', 'nadia.k@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000003', 'sophie.l@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000004', 'jf.tremblay@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000005', 'isabelle.g@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000006', 'amina.r@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000007', 'camille.d@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000008', 'fatima.h@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000009', 'priya.n@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-00000000000a', 'lucia.m@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-00000000000b', 'elena.v@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-00000000000c', 'hannah.c@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-00000000000d', 'marc.andre@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-00000000000e', 'priya.s@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-00000000000f', 'owen.l@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('a1000000-0000-4000-8000-000000000010', 'demo.worker@heart2home.example', 'locked$seed', 'worker', 'active', now()),
('b1000000-0000-4000-8000-000000000001', 'claire.m@heart2home.example', 'locked$seed', 'family', 'active', now()),
('b1000000-0000-4000-8000-000000000002', 'marc.t@heart2home.example', 'locked$seed', 'family', 'active', now()),
('b1000000-0000-4000-8000-000000000003', 'aisha.r@heart2home.example', 'locked$seed', 'family', 'active', now()),
('b1000000-0000-4000-8000-000000000004', 'daniel.p@heart2home.example', 'locked$seed', 'family', 'active', now()),
('b1000000-0000-4000-8000-000000000005', 'helene.b@heart2home.example', 'locked$seed', 'family', 'active', now()),
('b1000000-0000-4000-8000-000000000006', 'noah.w@heart2home.example', 'locked$seed', 'family', 'active', now()),
('b1000000-0000-4000-8000-000000000007', 'demo.family@heart2home.example', 'locked$seed', 'family', 'active', now())
on conflict (id) do nothing;

insert into worker_profiles (user_id, display_name, categories, experience_years, certifications, languages, rate_min, rate_max, availability, city, province, service_area, bio, photo_path, employment_types, live_arrangements) values

('a1000000-0000-4000-8000-000000000001', 'Marie-Claire B.', ARRAY['caregiver']::text[], 8, 'PSW certificate', ARRAY['FR', 'EN']::text[], 26, 30, ARRAY['mornings', 'afternoons']::text[], 'Laval', 'QC', 'Laval and north shore', 'Sample profile. Experienced home caregiver supporting seniors with meals, mobility, and medication reminders.', '/photos/marieClaire.jpg', ARRAY['part-time', 'full-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000002', 'Nadia K.', ARRAY['caregiver']::text[], 5, 'First aid', ARRAY['EN', 'FR']::text[], 24, 28, ARRAY['evenings', 'weekends']::text[], 'Toronto', 'ON', 'Toronto and East York', 'Sample profile. Companion caregiver focused on conversation, walks, and daily routines.', '/photos/nadia.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000003', 'Sophie L.', ARRAY['caregiver']::text[], 10, 'PAB certified', ARRAY['FR', 'IT']::text[], 28, 32, ARRAY['mornings', 'livein']::text[], 'Montreal', 'QC', 'Montreal East', 'Sample profile. Dementia-aware caregiver with a calm, structured approach.', '/photos/sophie.jpg', ARRAY['full-time']::text[], ARRAY['live-in', 'live-out']::text[]),
('a1000000-0000-4000-8000-000000000004', 'Jean-Francois T.', ARRAY['caregiver']::text[], 7, 'Mobility support', ARRAY['FR', 'EN']::text[], 25, 29, ARRAY['afternoons', 'weekends']::text[], 'Ottawa', 'ON', 'Ottawa and Gatineau', 'Sample profile. Helps with transfers, appointments, and companionship.', '/photos/jeanFrancois.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000005', 'Isabelle G.', ARRAY['caregiver']::text[], 12, 'Dementia care', ARRAY['FR', 'EN']::text[], 27, 32, ARRAY['livein', 'weekends']::text[], 'Vancouver', 'BC', 'Vancouver and Burnaby', 'Sample profile. Live-in support for families needing overnight coverage.', '/photos/isabelle.jpg', ARRAY['full-time']::text[], ARRAY['live-in']::text[]),
('a1000000-0000-4000-8000-000000000006', 'Amina R.', ARRAY['childcare']::text[], 6, 'Early childhood courses', ARRAY['FR', 'EN', 'AR']::text[], 22, 26, ARRAY['mornings', 'afternoons']::text[], 'Montreal', 'QC', 'Plateau and Mile End', 'Sample profile. Bilingual childcare provider building warm daily rhythms for infants and school-age children.', '/photos/amina.jpg', ARRAY['part-time', 'full-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000007', 'Camille D.', ARRAY['childcare']::text[], 4, 'First aid and CPR', ARRAY['FR', 'EN']::text[], 21, 25, ARRAY['afternoons']::text[], 'Quebec City', 'QC', 'Quebec City', 'Sample profile. After-school childcare with homework help and outdoor play.', '/photos/camille.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000008', 'Fatima H.', ARRAY['childcare']::text[], 8, 'Newborn care', ARRAY['FR', 'EN']::text[], 23, 27, ARRAY['mornings', 'evenings']::text[], 'Calgary', 'AB', 'Calgary', 'Sample profile. Infant and newborn childcare, including bilingual routines.', '/photos/fatima.jpg', ARRAY['part-time', 'full-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000009', 'Priya N.', ARRAY['childcare']::text[], 5, 'Child development diploma', ARRAY['EN', 'HI']::text[], 22, 26, ARRAY['mornings', 'afternoons', 'weekends']::text[], 'Mississauga', 'ON', 'Mississauga and Brampton', 'Sample profile. Patient childcare provider for toddlers and preschoolers.', '/photos/priya.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-00000000000a', 'Lucia M.', ARRAY['housekeeper']::text[], 9, 'WHMIS', ARRAY['FR', 'IT', 'EN']::text[], 22, 26, ARRAY['mornings', 'afternoons']::text[], 'Winnipeg', 'MB', 'Winnipeg', 'Sample profile. Detailed housekeeping, laundry, and weekly home resets.', '/photos/lucia.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-00000000000b', 'Elena V.', ARRAY['housekeeper']::text[], 6, 'Eco cleaning', ARRAY['FR', 'EN']::text[], 21, 24, ARRAY['weekends', 'afternoons']::text[], 'Halifax', 'NS', 'Halifax', 'Sample profile. Organized housekeeper using low-scent products.', '/photos/elena.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-00000000000c', 'Hannah C.', ARRAY['housekeeper']::text[], 4, 'Food safe', ARRAY['EN']::text[], 20, 24, ARRAY['mornings']::text[], 'Victoria', 'BC', 'Victoria', 'Sample profile. Reliable weekly cleaning and kitchen reset.', '/photos/lucia.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-00000000000d', 'Marc-Andre P.', ARRAY['tutor']::text[], 7, 'B.Ed.', ARRAY['FR', 'EN']::text[], 40, 50, ARRAY['evenings', 'weekends']::text[], 'Longueuil', 'QC', 'South Shore', 'Sample profile. Math and science tutor for high school students.', '/photos/marcAndre.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-00000000000e', 'Priya S.', ARRAY['tutor']::text[], 5, 'Math specialist', ARRAY['EN', 'FR', 'HI']::text[], 35, 45, ARRAY['afternoons', 'evenings']::text[], 'Ottawa', 'ON', 'Ottawa', 'Sample profile. Patient tutor for math, science, and exam prep.', '/photos/priya.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-00000000000f', 'Owen L.', ARRAY['tutor']::text[], 6, 'TESL', ARRAY['EN', 'FR']::text[], 32, 42, ARRAY['evenings']::text[], 'Edmonton', 'AB', 'Edmonton', 'Sample profile. French and English literacy support for teens.', '/photos/marcAndre.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[]),
('a1000000-0000-4000-8000-000000000010', 'Samira Benali', ARRAY['childcare', 'tutor']::text[], 5, 'First aid, homework support', ARRAY['EN', 'FR']::text[], 23, 28, ARRAY['afternoons', 'evenings', 'weekends']::text[], 'Vancouver', 'BC', 'Vancouver', 'Sample demo worker. Childcare and homework help for school-age children.', '/photos/amina.jpg', ARRAY['part-time']::text[], ARRAY['live-out']::text[])
on conflict (user_id) do nothing;

insert into family_profiles (user_id, display_name, city, province, about) values

('b1000000-0000-4000-8000-000000000001', 'Claire M.', 'Laval', 'QC', 'Sample family looking for weekday senior support.'),
('b1000000-0000-4000-8000-000000000002', 'Marc T.', 'Toronto', 'ON', 'Sample family comparing childcare options after school.'),
('b1000000-0000-4000-8000-000000000003', 'Aisha R.', 'Calgary', 'AB', 'Sample family needing a weekly housekeeper.'),
('b1000000-0000-4000-8000-000000000004', 'Daniel P.', 'Ottawa', 'ON', 'Sample family seeking a math tutor.'),
('b1000000-0000-4000-8000-000000000005', 'Helene B.', 'Quebec City', 'QC', 'Sample family looking for bilingual infant care.'),
('b1000000-0000-4000-8000-000000000006', 'Noah W.', 'Halifax', 'NS', 'Sample family arranging companion care.'),
('b1000000-0000-4000-8000-000000000007', 'Jordan Hale', 'Vancouver', 'BC', 'Sample demo family. After-school childcare and weekend tutoring.')
on conflict (user_id) do nothing;

insert into jobs (id, family_id, category, title, city, province, schedule, hours_per_week, employment_type, live_arrangement, pay_min, pay_max, languages, requirements, description, status) values

('c1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001', 'caregiver', 'Weekday senior companion — Laval', 'Laval', 'QC', 'Weekday mornings', 15, 'part-time', 'live-out', 26, 28, ARRAY['FR']::text[], 'Mobility help and meal prep', 'Sample job. Looking for a calm companion for a parent in Laval.', 'open'),
('c1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000002', 'childcare', 'After-school childcare — Toronto', 'Toronto', 'ON', 'Weekday afternoons', 12, 'part-time', 'live-out', 22, 25, ARRAY['EN']::text[], 'Homework help', 'Sample job. Pickup, snack, and homework support for two school-age children.', 'open'),
('c1000000-0000-4000-8000-000000000003', 'b1000000-0000-4000-8000-000000000003', 'housekeeper', 'Weekly housekeeping — Calgary', 'Calgary', 'AB', 'Thursday mornings', 4, 'part-time', 'live-out', 22, 24, ARRAY['EN']::text[], 'Eco products preferred', 'Sample job. Kitchen, bathrooms, and laundry once a week.', 'open'),
('c1000000-0000-4000-8000-000000000004', 'b1000000-0000-4000-8000-000000000004', 'tutor', 'High school math tutor — Ottawa', 'Ottawa', 'ON', 'Tue and Thu evenings', 3, 'part-time', 'live-out', 40, 45, ARRAY['EN', 'FR']::text[], 'Grade 11 math', 'Sample job. Exam prep twice a week.', 'open'),
('c1000000-0000-4000-8000-000000000005', 'b1000000-0000-4000-8000-000000000005', 'childcare', 'Bilingual infant childcare — Quebec City', 'Quebec City', 'QC', 'Weekday mornings', 20, 'part-time', 'live-out', 23, 27, ARRAY['FR', 'EN']::text[], 'Newborn experience', 'Sample job. Gentle morning care for an infant.', 'open'),
('c1000000-0000-4000-8000-000000000006', 'b1000000-0000-4000-8000-000000000006', 'caregiver', 'Weekend live-in caregiver — Halifax', 'Halifax', 'NS', 'Saturday to Sunday', 24, 'part-time', 'live-in', 28, 30, ARRAY['EN']::text[], 'Overnight availability', 'Sample job. Weekend live-in support for an older adult.', 'open'),
('c1000000-0000-4000-8000-000000000007', 'b1000000-0000-4000-8000-000000000007', 'childcare', 'After-school childcare — Vancouver', 'Vancouver', 'BC', 'Weekday afternoons', 10, 'part-time', 'live-out', 23, 27, ARRAY['EN', 'FR']::text[], 'School pickup', 'Sample demo job. After-school care near East Vancouver.', 'open'),
('c1000000-0000-4000-8000-000000000008', 'b1000000-0000-4000-8000-000000000007', 'tutor', 'Weekend French tutor — Vancouver', 'Vancouver', 'BC', 'Saturday mornings', 2, 'part-time', 'live-out', 32, 40, ARRAY['FR', 'EN']::text[], 'Conversational French', 'Sample demo job. Weekend French practice for a teen.', 'open'),
('c1000000-0000-4000-8000-000000000009', 'b1000000-0000-4000-8000-000000000002', 'housekeeper', 'Biweekly deep clean — Toronto', 'Toronto', 'ON', 'Friday afternoons', 5, 'part-time', 'live-out', 22, 26, ARRAY['EN']::text[], 'Supplies provided', 'Sample job. Deep clean every other Friday.', 'open'),
('c1000000-0000-4000-8000-00000000000a', 'b1000000-0000-4000-8000-000000000001', 'caregiver', 'Evening mobility support — Montreal', 'Montreal', 'QC', 'Four evenings a week', 12, 'part-time', 'live-out', 26, 29, ARRAY['FR']::text[], 'Transfer experience', 'Sample job. Evening help with mobility and dinner.', 'open'),
('c1000000-0000-4000-8000-00000000000b', 'b1000000-0000-4000-8000-000000000003', 'tutor', 'French exam prep — Edmonton', 'Edmonton', 'AB', 'Weekend afternoons', 3, 'part-time', 'live-out', 35, 42, ARRAY['FR', 'EN']::text[], 'High school French', 'Sample job. Weekend exam preparation.', 'open'),
('c1000000-0000-4000-8000-00000000000c', 'b1000000-0000-4000-8000-000000000006', 'housekeeper', 'Move-out clean — Winnipeg', 'Winnipeg', 'MB', 'One Saturday', 6, 'part-time', 'live-out', 23, 26, ARRAY['EN']::text[], 'Own supplies a plus', 'Sample job. One-time move-out cleaning.', 'open')
on conflict (id) do nothing;

insert into applications (id, job_id, worker_id, cover_note, status) values
('d1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000010', 'Sample application from the demo worker.', 'submitted'),
('d1000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000006', 'Sample application for after-school care.', 'reviewed')
on conflict (job_id, worker_id) do nothing;

insert into invitations (id, family_id, worker_id, job_id, message, status) values
('e1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000009', 'c1000000-0000-4000-8000-000000000007', 'Sample invitation from the demo family.', 'pending')
on conflict (id) do nothing;

insert into conversations (id, family_id, worker_id) values
('f1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000010')
on conflict (family_id, worker_id) do nothing;

insert into messages (id, conversation_id, sender_id, body) values
('f2000000-0000-4000-8000-000000000001', 'f1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007', 'Hello Samira, this is a sample message from the demo family.'),
('f2000000-0000-4000-8000-000000000002', 'f1000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000010', 'Hello Jordan, this is a sample reply from the demo worker.')
on conflict (id) do nothing;

insert into favorites (family_id, worker_id) values
('b1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000006')
on conflict do nothing;
