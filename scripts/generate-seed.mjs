import { writeFile } from "node:fs/promises";

const workers = [
  ["a1000000-0000-4000-8000-000000000001", "Marie-Claire B.", "marie.claire@heart2home.example", ["caregiver"], 8, "PSW certificate", ["FR", "EN"], 26, 30, ["mornings", "afternoons"], "Laval", "QC", "Laval and north shore", "Sample profile. Experienced home caregiver supporting seniors with meals, mobility, and medication reminders.", "/photos/marieClaire.jpg", ["part-time", "full-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000002", "Nadia K.", "nadia.k@heart2home.example", ["caregiver"], 5, "First aid", ["EN", "FR"], 24, 28, ["evenings", "weekends"], "Toronto", "ON", "Toronto and East York", "Sample profile. Companion caregiver focused on conversation, walks, and daily routines.", "/photos/nadia.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000003", "Sophie L.", "sophie.l@heart2home.example", ["caregiver"], 10, "PAB certified", ["FR", "IT"], 28, 32, ["mornings", "livein"], "Montreal", "QC", "Montreal East", "Sample profile. Dementia-aware caregiver with a calm, structured approach.", "/photos/sophie.jpg", ["full-time"], ["live-in", "live-out"]],
  ["a1000000-0000-4000-8000-000000000004", "Jean-Francois T.", "jf.tremblay@heart2home.example", ["caregiver"], 7, "Mobility support", ["FR", "EN"], 25, 29, ["afternoons", "weekends"], "Ottawa", "ON", "Ottawa and Gatineau", "Sample profile. Helps with transfers, appointments, and companionship.", "/photos/jeanFrancois.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000005", "Isabelle G.", "isabelle.g@heart2home.example", ["caregiver"], 12, "Dementia care", ["FR", "EN"], 27, 32, ["livein", "weekends"], "Vancouver", "BC", "Vancouver and Burnaby", "Sample profile. Live-in support for families needing overnight coverage.", "/photos/isabelle.jpg", ["full-time"], ["live-in"]],
  ["a1000000-0000-4000-8000-000000000006", "Amina R.", "amina.r@heart2home.example", ["childcare"], 6, "Early childhood courses", ["FR", "EN", "AR"], 22, 26, ["mornings", "afternoons"], "Montreal", "QC", "Plateau and Mile End", "Sample profile. Bilingual childcare provider building warm daily rhythms for infants and school-age children.", "/photos/amina.jpg", ["part-time", "full-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000007", "Camille D.", "camille.d@heart2home.example", ["childcare"], 4, "First aid and CPR", ["FR", "EN"], 21, 25, ["afternoons"], "Quebec City", "QC", "Quebec City", "Sample profile. After-school childcare with homework help and outdoor play.", "/photos/camille.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000008", "Fatima H.", "fatima.h@heart2home.example", ["childcare"], 8, "Newborn care", ["FR", "EN"], 23, 27, ["mornings", "evenings"], "Calgary", "AB", "Calgary", "Sample profile. Infant and newborn childcare, including bilingual routines.", "/photos/fatima.jpg", ["part-time", "full-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000009", "Priya N.", "priya.n@heart2home.example", ["childcare"], 5, "Child development diploma", ["EN", "HI"], 22, 26, ["mornings", "afternoons", "weekends"], "Mississauga", "ON", "Mississauga and Brampton", "Sample profile. Patient childcare provider for toddlers and preschoolers.", "/photos/priya.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-00000000000a", "Lucia M.", "lucia.m@heart2home.example", ["housekeeper"], 9, "WHMIS", ["FR", "IT", "EN"], 22, 26, ["mornings", "afternoons"], "Winnipeg", "MB", "Winnipeg", "Sample profile. Detailed housekeeping, laundry, and weekly home resets.", "/photos/lucia.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-00000000000b", "Elena V.", "elena.v@heart2home.example", ["housekeeper"], 6, "Eco cleaning", ["FR", "EN"], 21, 24, ["weekends", "afternoons"], "Halifax", "NS", "Halifax", "Sample profile. Organized housekeeper using low-scent products.", "/photos/elena.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-00000000000c", "Hannah C.", "hannah.c@heart2home.example", ["housekeeper"], 4, "Food safe", ["EN"], 20, 24, ["mornings"], "Victoria", "BC", "Victoria", "Sample profile. Reliable weekly cleaning and kitchen reset.", "/photos/lucia.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-00000000000d", "Marc-Andre P.", "marc.andre@heart2home.example", ["tutor"], 7, "B.Ed.", ["FR", "EN"], 40, 50, ["evenings", "weekends"], "Longueuil", "QC", "South Shore", "Sample profile. Math and science tutor for high school students.", "/photos/marcAndre.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-00000000000e", "Priya S.", "priya.s@heart2home.example", ["tutor"], 5, "Math specialist", ["EN", "FR", "HI"], 35, 45, ["afternoons", "evenings"], "Ottawa", "ON", "Ottawa", "Sample profile. Patient tutor for math, science, and exam prep.", "/photos/priya.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-00000000000f", "Owen L.", "owen.l@heart2home.example", ["tutor"], 6, "TESL", ["EN", "FR"], 32, 42, ["evenings"], "Edmonton", "AB", "Edmonton", "Sample profile. French and English literacy support for teens.", "/photos/marcAndre.jpg", ["part-time"], ["live-out"]],
  ["a1000000-0000-4000-8000-000000000010", "Samira Benali", "demo.worker@heart2home.example", ["childcare", "tutor"], 5, "First aid, homework support", ["EN", "FR"], 23, 28, ["afternoons", "evenings", "weekends"], "Vancouver", "BC", "Vancouver", "Sample demo worker. Childcare and homework help for school-age children.", "/photos/amina.jpg", ["part-time"], ["live-out"]],
];

const families = [
  ["b1000000-0000-4000-8000-000000000001", "Claire M.", "claire.m@heart2home.example", "Laval", "QC", "Sample family looking for weekday senior support."],
  ["b1000000-0000-4000-8000-000000000002", "Marc T.", "marc.t@heart2home.example", "Toronto", "ON", "Sample family comparing childcare options after school."],
  ["b1000000-0000-4000-8000-000000000003", "Aisha R.", "aisha.r@heart2home.example", "Calgary", "AB", "Sample family needing a weekly housekeeper."],
  ["b1000000-0000-4000-8000-000000000004", "Daniel P.", "daniel.p@heart2home.example", "Ottawa", "ON", "Sample family seeking a math tutor."],
  ["b1000000-0000-4000-8000-000000000005", "Helene B.", "helene.b@heart2home.example", "Quebec City", "QC", "Sample family looking for bilingual infant care."],
  ["b1000000-0000-4000-8000-000000000006", "Noah W.", "noah.w@heart2home.example", "Halifax", "NS", "Sample family arranging companion care."],
  ["b1000000-0000-4000-8000-000000000007", "Jordan Hale", "demo.family@heart2home.example", "Vancouver", "BC", "Sample demo family. After-school childcare and weekend tutoring."],
];

const jobs = [
  ["c1000000-0000-4000-8000-000000000001", families[0][0], "caregiver", "Weekday senior companion — Laval", "Laval", "QC", "Weekday mornings", 15, "part-time", "live-out", 26, 28, ["FR"], "Mobility help and meal prep", "Sample job. Looking for a calm companion for a parent in Laval."],
  ["c1000000-0000-4000-8000-000000000002", families[1][0], "childcare", "After-school childcare — Toronto", "Toronto", "ON", "Weekday afternoons", 12, "part-time", "live-out", 22, 25, ["EN"], "Homework help", "Sample job. Pickup, snack, and homework support for two school-age children."],
  ["c1000000-0000-4000-8000-000000000003", families[2][0], "housekeeper", "Weekly housekeeping — Calgary", "Calgary", "AB", "Thursday mornings", 4, "part-time", "live-out", 22, 24, ["EN"], "Eco products preferred", "Sample job. Kitchen, bathrooms, and laundry once a week."],
  ["c1000000-0000-4000-8000-000000000004", families[3][0], "tutor", "High school math tutor — Ottawa", "Ottawa", "ON", "Tue and Thu evenings", 3, "part-time", "live-out", 40, 45, ["EN", "FR"], "Grade 11 math", "Sample job. Exam prep twice a week."],
  ["c1000000-0000-4000-8000-000000000005", families[4][0], "childcare", "Bilingual infant childcare — Quebec City", "Quebec City", "QC", "Weekday mornings", 20, "part-time", "live-out", 23, 27, ["FR", "EN"], "Newborn experience", "Sample job. Gentle morning care for an infant."],
  ["c1000000-0000-4000-8000-000000000006", families[5][0], "caregiver", "Weekend live-in caregiver — Halifax", "Halifax", "NS", "Saturday to Sunday", 24, "part-time", "live-in", 28, 30, ["EN"], "Overnight availability", "Sample job. Weekend live-in support for an older adult."],
  ["c1000000-0000-4000-8000-000000000007", families[6][0], "childcare", "After-school childcare — Vancouver", "Vancouver", "BC", "Weekday afternoons", 10, "part-time", "live-out", 23, 27, ["EN", "FR"], "School pickup", "Sample demo job. After-school care near East Vancouver."],
  ["c1000000-0000-4000-8000-000000000008", families[6][0], "tutor", "Weekend French tutor — Vancouver", "Vancouver", "BC", "Saturday mornings", 2, "part-time", "live-out", 32, 40, ["FR", "EN"], "Conversational French", "Sample demo job. Weekend French practice for a teen."],
  ["c1000000-0000-4000-8000-000000000009", families[1][0], "housekeeper", "Biweekly deep clean — Toronto", "Toronto", "ON", "Friday afternoons", 5, "part-time", "live-out", 22, 26, ["EN"], "Supplies provided", "Sample job. Deep clean every other Friday."],
  ["c1000000-0000-4000-8000-00000000000a", families[0][0], "caregiver", "Evening mobility support — Montreal", "Montreal", "QC", "Four evenings a week", 12, "part-time", "live-out", 26, 29, ["FR"], "Transfer experience", "Sample job. Evening help with mobility and dinner."],
  ["c1000000-0000-4000-8000-00000000000b", families[2][0], "tutor", "French exam prep — Edmonton", "Edmonton", "AB", "Weekend afternoons", 3, "part-time", "live-out", 35, 42, ["FR", "EN"], "High school French", "Sample job. Weekend exam preparation."],
  ["c1000000-0000-4000-8000-00000000000c", families[5][0], "housekeeper", "Move-out clean — Winnipeg", "Winnipeg", "MB", "One Saturday", 6, "part-time", "live-out", 23, 26, ["EN"], "Own supplies a plus", "Sample job. One-time move-out cleaning."],
];

function sqlStr(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}
function sqlArr(values) {
  return `ARRAY[${values.map(sqlStr).join(", ")}]::text[]`;
}

const lines = [];
lines.push("-- Clearly fictional sample marketplace data for Heart2Home.");
lines.push("insert into users (id, email, password_hash, role, status, consent_at) values");
const users = [
  ...workers.map((w) => `(${sqlStr(w[0])}, ${sqlStr(w[2])}, 'locked$seed', 'worker', 'active', now())`),
  ...families.map((f) => `(${sqlStr(f[0])}, ${sqlStr(f[2])}, 'locked$seed', 'family', 'active', now())`),
];
lines.push(users.join(",\n") + "\non conflict (id) do nothing;");

lines.push("insert into worker_profiles (user_id, display_name, categories, experience_years, certifications, languages, rate_min, rate_max, availability, city, province, service_area, bio, photo_path, employment_types, live_arrangements) values");
lines.push(workers.map((w) => `(${sqlStr(w[0])}, ${sqlStr(w[1])}, ${sqlArr(w[3])}, ${w[4]}, ${sqlStr(w[5])}, ${sqlArr(w[6])}, ${w[7]}, ${w[8]}, ${sqlArr(w[9])}, ${sqlStr(w[10])}, ${sqlStr(w[11])}, ${sqlStr(w[12])}, ${sqlStr(w[13])}, ${sqlStr(w[14])}, ${sqlArr(w[15])}, ${sqlArr(w[16])})`).join(",\n") + "\non conflict (user_id) do nothing;");

lines.push("insert into family_profiles (user_id, display_name, city, province, about) values");
lines.push(families.map((f) => `(${sqlStr(f[0])}, ${sqlStr(f[1])}, ${sqlStr(f[3])}, ${sqlStr(f[4])}, ${sqlStr(f[5])})`).join(",\n") + "\non conflict (user_id) do nothing;");

lines.push("insert into jobs (id, family_id, category, title, city, province, schedule, hours_per_week, employment_type, live_arrangement, pay_min, pay_max, languages, requirements, description, status) values");
lines.push(jobs.map((j) => `(${sqlStr(j[0])}, ${sqlStr(j[1])}, ${sqlStr(j[2])}, ${sqlStr(j[3])}, ${sqlStr(j[4])}, ${sqlStr(j[5])}, ${sqlStr(j[6])}, ${j[7]}, ${sqlStr(j[8])}, ${sqlStr(j[9])}, ${j[10]}, ${j[11]}, ${sqlArr(j[12])}, ${sqlStr(j[13])}, ${sqlStr(j[14])}, 'open')`).join(",\n") + "\non conflict (id) do nothing;");

lines.push(`insert into applications (id, job_id, worker_id, cover_note, status) values
('d1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000010', 'Sample application from the demo worker.', 'submitted'),
('d1000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000002', 'a1000000-0000-4000-8000-000000000006', 'Sample application for after-school care.', 'reviewed')
on conflict (job_id, worker_id) do nothing;`);

lines.push(`insert into invitations (id, family_id, worker_id, job_id, message, status) values
('e1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000009', 'c1000000-0000-4000-8000-000000000007', 'Sample invitation from the demo family.', 'pending')
on conflict (id) do nothing;`);

lines.push(`insert into conversations (id, family_id, worker_id) values
('f1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000010')
on conflict (family_id, worker_id) do nothing;`);

lines.push(`insert into messages (id, conversation_id, sender_id, body) values
('f2000000-0000-4000-8000-000000000001', 'f1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007', 'Hello Samira, this is a sample message from the demo family.'),
('f2000000-0000-4000-8000-000000000002', 'f1000000-0000-4000-8000-000000000001', 'a1000000-0000-4000-8000-000000000010', 'Hello Jordan, this is a sample reply from the demo worker.')
on conflict (id) do nothing;`);

lines.push(`insert into favorites (family_id, worker_id) values
('b1000000-0000-4000-8000-000000000007', 'a1000000-0000-4000-8000-000000000006')
on conflict do nothing;`);

await writeFile(new URL("../migrations/002_seed.sql", import.meta.url), lines.join("\n\n") + "\n");
console.log("wrote migrations/002_seed.sql");
