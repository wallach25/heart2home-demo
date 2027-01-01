export const SKILLS = {
  caregiver: ["companionship", "meals", "bathing", "medication", "mobility", "dementia", "appointments", "overnight"],
  childcare: ["infants", "toddlers", "schoolAge", "homework", "pickup", "mealPrep", "lightHouse", "bilingualCare", "overnight"],
  housekeeper: ["regularClean", "deepClean", "laundry", "ironing", "organizing", "windows", "moveClean", "eco"],
  tutor: ["examPrep", "onlineTutor", "inPersonTutor", "learningNeeds"],
};

export const CERTS = ["cpr", "firstAid", "pab", "ece", "psw"];
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const TIMES = ["mornings", "afternoons", "evenings"];
export const JOB_TYPES = ["one-time", "part-time", "full-time", "urgent"];
export const LIVE_TYPES = ["live-in", "live-out"];
export const SUBJECTS = ["math", "science", "french", "english", "homeworkHelp"];
export const GRADES = ["elementary", "highSchool", "cegep", "adult"];
export const CLEANING = ["regularClean", "deepClean", "moveClean", "eco"];
export const RADII = [5, 10, 25, 50];
export const SORTS = ["match", "distance", "rate", "newest"];

export const REPORT_REASONS = ["spam", "harassment", "fake", "inappropriate", "scam", "other"];

export function skillsFor(categories) {
  const list = [];
  for (const category of categories || []) {
    for (const skill of SKILLS[category] || []) {
      if (!list.includes(skill)) list.push(skill);
    }
  }
  return list;
}
