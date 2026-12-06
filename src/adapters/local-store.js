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

export const store = {
  getProfile: () =>
    safeRead(PROFILE_KEY, { name: "", education: "", bio: "", skills: [] }),
  saveProfile: (value) =>
    localStorage.setItem(PROFILE_KEY, JSON.stringify(value)),
  getOutreach: () => safeRead(OUTREACH_KEY, []),
  saveOutreach: (value) =>
    localStorage.setItem(OUTREACH_KEY, JSON.stringify(value)),
};
