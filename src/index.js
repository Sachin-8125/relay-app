import { companies } from "./data/companies.js";
import {
  createProfile,
  discoverCompanies,
  draftFor,
  saveOutreach,
} from "./application/use-cases.js";
import { store } from "./adapters/local-store.js";

let profile = store.getProfile();
let outreach = store.getOutreach();
let ranked = [];
let toastTimer;
const el = (id) => document.getElementById(id);
const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const companyById = (id) => companies.find((company) => company.id === id);

function renderProfile() {
  el("profile-name").textContent = profile.name || "Your profile";
  el("profile-education").textContent =
    profile.education || "Add your background";
  el("profile-initial").textContent = (profile.name || "A")
    .trim()
    .slice(0, 1)
    .toUpperCase();
  el("profile-tags").innerHTML = profile.skills.length
    ? profile.skills
        .map((skill) => `<span class="tag">${escapeHtml(skill)}</span>`)
        .join("")
    : '<span class="tag empty">Add a few skills</span>';
  el("welcome-line").textContent = profile.name
    ? `Good to have you here, ${profile.name.split(" ")[0]}.`
    : "A better first conversation starts here.";
  el("avatar").textContent = (profile.name || "A")
    .trim()
    .slice(0, 1)
    .toUpperCase();
}

function reasonText(item) {
  if (!item.matches.length)
    return `Explore ${item.sector.toLowerCase()} with a new perspective.`;
  return `Your <b>${escapeHtml(item.matches.slice(0, 2).join(" and "))}</b> background connects with this team's ${escapeHtml(item.sector.toLowerCase())}.`;
}

function renderCompanies() {
  ranked = discoverCompanies(profile, companies);
  const selected = el("sort-select").value;
  if (selected === "name")
    ranked = [...ranked].sort((a, b) => a.name.localeCompare(b.name));
  el("match-count").textContent = String(ranked.length).padStart(2, "0");
  el("results-caption").textContent = profile.skills.length || profile.bio
    ? "Ranked by shared experience and interests"
    : "Add skills to make these suggestions more personal";
  el("company-list").innerHTML = ranked
    .map(
      (item) => `
    <article class="company-card">
      <div class="company-top"><div class="company-logo ${escapeHtml(item.sectorKey)}">${escapeHtml(item.initials)}</div><div class="company-title"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.sector)} <span aria-hidden="true">·</span> India</p></div><div class="match-score">${item.score ? `<span class="score-track"><i style="width:${item.score}%"></i></span>${item.score}% fit` : "Profile needed"}</div></div>
      <div class="founder-line"><div class="founder-name"><strong>${escapeHtml(item.founder)}</strong><span>${escapeHtml(item.title)}</span></div></div>
      <p class="match-reason">${reasonText(item)}</p>
      <div class="card-actions"><button class="small-button" data-detail="${escapeHtml(item.id)}">View profile</button><button class="small-button primary" data-draft="${escapeHtml(item.id)}">Write a note</button></div>
    </article>`,
    )
    .join("");
}

function renderOutreach() {
  el("outreach-count").textContent = String(outreach.length).padStart(2, "0");
  if (!outreach.length) {
    el("outreach-list").innerHTML =
      '<div class="empty-state"><div class="empty-icon">↗</div><h2>Your conversations start with a draft.</h2><p>Save a note from a company profile. You can then edit it, copy it, and update its status here.</p><button class="outline-button" data-go="discover">Explore suggested teams</button></div>';
    return;
  }
  el("outreach-list").innerHTML = outreach
    .map(
      (item) =>
        `<article class="outreach-item"><div><h3>${escapeHtml(item.companyName)}</h3><p>${escapeHtml(item.founder)} <span aria-hidden="true">·</span> Updated ${escapeHtml(formatDate(item.updatedAt))}</p></div><select aria-label="Status for ${escapeHtml(item.companyName)}" data-status="${escapeHtml(item.companyId)}"><option ${item.status === "Draft" ? "selected" : ""}>Draft</option><option ${item.status === "Ready to send" ? "selected" : ""}>Ready to send</option><option ${item.status === "Contacted" ? "selected" : ""}>Contacted</option><option ${item.status === "Replied" ? "selected" : ""}>Replied</option><option ${item.status === "Closed" ? "selected" : ""}>Closed</option></select><div class="outreach-actions"><button class="small-button" data-edit="${escapeHtml(item.companyId)}">Edit draft</button><button class="small-button" data-copy="${escapeHtml(item.companyId)}">Copy draft</button></div></article>`,
    )
    .join("");
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "date unavailable" : date.toLocaleDateString();
}

function showToast(message) {
  const toast = el("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function showDetail(companyId) {
  const company = companyById(companyId);
  if (!company) return;
  const item = ranked.find((candidate) => candidate.id === companyId) || {
    ...company,
    matches: [],
    score: 0,
    reasons: [],
  };
  el("detail-content").innerHTML =
    `<div class="dialog-company"><div class="company-logo ${escapeHtml(item.sectorKey)}">${escapeHtml(item.initials)}</div><div><h2>${escapeHtml(item.name)}</h2><p>${escapeHtml(item.sector)} · India</p></div></div><div class="dialog-section"><h3>Why this could fit</h3><p>${reasonText(item)}</p></div><div class="dialog-section"><h3>Founder contact</h3><p>${escapeHtml(item.founder)}, ${escapeHtml(item.title)}<br>${escapeHtml(item.email)}</p><a class="email-source" href="${escapeHtml(item.source)}" target="_blank" rel="noreferrer">Contact listed in public exhibitor directory ↗</a><span class="email-source">Listing is not a deliverability check. Confirm before use.</span></div><div class="dialog-section"><h3>Start with a personal note</h3><textarea class="draft-box" id="draft-text" aria-label="Email draft">${escapeHtml(draftFor(profile, item))}</textarea><div class="dialog-actions"><div class="left-actions"><button class="small-button" data-copy-draft="${escapeHtml(item.id)}">Copy text</button><button class="small-button" data-save-draft="${escapeHtml(item.id)}">Save draft</button></div><a class="email-source" href="${escapeHtml(item.website)}" target="_blank" rel="noreferrer">Visit company site ↗</a></div></div>`;
  el("detail-dialog").showModal();
}

function showExistingDraft(companyId) {
  const saved = outreach.find((item) => item.companyId === companyId);
  if (!saved) return;
  showDetail(companyId);
  el("draft-text").value = saved.draft;
  const saveButton = document.querySelector("[data-save-draft]");
  saveButton.textContent = "Update draft";
}

function setView(view) {
  if (!["discover", "profile", "outreach"].includes(view)) return;
  document
    .querySelectorAll(".view")
    .forEach((node) =>
      node.classList.toggle("active", node.id === `view-${view}`),
    );
  document
    .querySelectorAll(".nav-item")
    .forEach((node) =>
      node.classList.toggle("active", node.dataset.view === view),
    );
  el("crumb-view").textContent = {
    discover: "Discover",
    profile: "Your background",
    outreach: "Outreach",
  }[view];
  if (view === "outreach") renderOutreach();
  if (view === "discover") renderCompanies();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function persistDraft(companyId) {
  const company = companyById(companyId);
  if (!company) return;
  outreach = saveOutreach(outreach, company, el("draft-text").value);
  store.saveOutreach(outreach);
  renderOutreach();
  showToast("Draft saved on this device");
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    showToast("Copied to clipboard");
  } catch {
    showToast("Clipboard access is unavailable in this browser");
  }
}

document
  .querySelectorAll(".nav-item")
  .forEach((button) =>
    button.addEventListener("click", () => setView(button.dataset.view)),
  );
document.body.addEventListener("click", (event) => {
  const go = event.target.closest("[data-go]");
  if (go) return setView(go.dataset.go);
  const detail = event.target.closest("[data-detail]");
  if (detail) return showDetail(detail.dataset.detail);
  const draft = event.target.closest("[data-draft]");
  if (draft) return showDetail(draft.dataset.draft);
  const edit = event.target.closest("[data-edit]");
  if (edit) return showExistingDraft(edit.dataset.edit);
  const copy = event.target.closest("[data-copy]");
  if (copy)
    return copyText(
      outreach.find((item) => item.companyId === copy.dataset.copy)?.draft ||
        "",
    );
  const copyDraft = event.target.closest("[data-copy-draft]");
  if (copyDraft) return copyText(el("draft-text").value);
  const save = event.target.closest("[data-save-draft]");
  if (save) return persistDraft(save.dataset.saveDraft);
});
el("sort-select").addEventListener("change", renderCompanies);
el("profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  profile = createProfile(
    Object.fromEntries(new FormData(event.currentTarget)),
  );
  store.saveProfile(profile);
  renderProfile();
  renderCompanies();
  el("save-note").textContent = "Saved on this device";
  showToast("Background saved");
});
el("profile-form").elements.name.value = profile.name || "";
el("profile-form").elements.education.value = profile.education || "";
el("profile-form").elements.bio.value = profile.bio || "";
el("profile-form").elements.skills.value = profile.skills.join(", ");
el("outreach-list").addEventListener("change", (event) => {
  if (!event.target.matches("[data-status]")) return;
  outreach = outreach.map((item) =>
    item.companyId === event.target.dataset.status
      ? {
          ...item,
          status: event.target.value,
          updatedAt: new Date().toISOString(),
        }
      : item,
  );
  store.saveOutreach(outreach);
  showToast("Status updated");
});
renderProfile();
renderCompanies();
renderOutreach();
