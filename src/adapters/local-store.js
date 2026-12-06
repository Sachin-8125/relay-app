const PROFILE_KEY = "relay.profile.v1";
const OUTREACH_KEY = "relay.outreach.v1";
const safeRead = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const emptyProfile = () => ({ name: "", education: "", bio: "", skills: [] });

function readProfile() {
  const value = safeRead(PROFILE_KEY, emptyProfile());
  if (!value || typeof value !== "object" || Array.isArray(value))
    return emptyProfile();
  return {
    name: typeof value.name === "string" ? value.name : "",
    education: typeof value.education === "string" ? value.education : "",
    bio: typeof value.bio === "string" ? value.bio : "",
    skills: Array.isArray(value.skills)
      ? value.skills.filter((skill) => typeof skill === "string")
      : [],
  };
}

function readOutreach() {
  const value = safeRead(OUTREACH_KEY, []);
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.companyId === "string" &&
      typeof item.companyName === "string" &&
      typeof item.founder === "string" &&
      typeof item.draft === "string",
  );
}

export const store = {
  getProfile: readProfile,
  saveProfile: (value) =>
    localStorage.setItem(PROFILE_KEY, JSON.stringify(value)),
  getOutreach: readOutreach,
  saveOutreach: (value) =>
    localStorage.setItem(OUTREACH_KEY, JSON.stringify(value)),
};
