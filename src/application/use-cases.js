import { parseSkills, rankCompanies, makeDraft } from "../domain/matching.js";

export const createProfile = (raw) => ({
  name: raw.name?.trim() || "",
  education: raw.education?.trim() || "",
  bio: raw.bio?.trim() || "",
  skills: parseSkills(raw.skills || ""),
});

export const discoverCompanies = (profile, companies) =>
  rankCompanies(profile, companies);
export const draftFor = (profile, company) => makeDraft(profile, company);

export function saveOutreach(items, company, draft) {
  if (!company) return items;
  const existing = items.find((item) => item.companyId === company.id);
  const next = {
    companyId: company.id,
    companyName: company.name,
    founder: company.founder,
    email: company.email,
    draft,
    status: existing?.status || "Draft",
    updatedAt: new Date().toISOString(),
  };
  return existing
    ? items.map((item) => (item.companyId === company.id ? next : item))
    : [next, ...items];
}
