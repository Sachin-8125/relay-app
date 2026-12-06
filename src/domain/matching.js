const normalize = (value) => String(value).trim().toLocaleLowerCase();
const stopWords = new Set([
  "and", "are", "for", "from", "have", "into", "our", "the", "their",
  "this", "was", "were", "with", "you", "your",
]);

export function parseSkills(value) {
  return [
    ...new Set(
      String(value || "")
        .split(",")
        .map(normalize)
        .filter(Boolean),
    ),
  ];
}

export function rankCompanies(profile, companies) {
  const terms = [
    ...new Set([
      ...(Array.isArray(profile.skills) ? profile.skills : []),
      ...(profile.bio || "")
        .split(/[\s,.;:/]+/)
        .map(normalize)
        .filter((word) => word.length > 2 && !stopWords.has(word)),
    ]),
  ];
  return companies
    .map((company) => {
      const matches = (company.interests || []).filter((interest) =>
        terms.some((term) => interest === term),
      );
      const score = terms.length
        ? Math.min(96, 46 + matches.length * 16 + (profile.education ? 2 : 0))
        : 0;
      const reasons = matches.length
        ? matches.map(
            (interest) =>
              `Your ${interest} experience connects with their ${company.sector.toLowerCase()} work.`,
          )
        : [
            `Your background could bring a fresh perspective to ${company.sector.toLowerCase()}.`,
          ];
      return { ...company, score, matches, reasons };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

export function makeDraft(profile, company) {
  const name = profile.name?.trim() || "[Your name]";
  const intro = profile.bio?.trim()
    ? `${profile.bio.trim().replace(/[.!?]+$/, "")}.`
    : `I came across ${company.name} while exploring ${company.sector.toLowerCase()} teams.`;
  const match = company.matches?.length
    ? `My experience with ${company.matches.join(" and ")} is one reason your team stood out to me.`
    : `I am exploring ${company.sector.toLowerCase()} teams where I can contribute and learn.`;
  return `Hi ${company.founder.split(" ")[0]},\n\nI’m ${name}. ${intro} ${match}\n\nI’d value the chance to learn what problems your team is focused on and whether there might be a place where I could help. Would you be open to a brief conversation?\n\nBest,\n${profile.name?.trim() || "[Your name]"}`;
}
