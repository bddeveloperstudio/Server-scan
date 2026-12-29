import { db, ref, onValue } from "./firebase-config.js";

window.switchLegalTab = function(tab) {
  const isPrivacy = tab !== "terms";
  document.getElementById("btn-privacy").classList.toggle("active", isPrivacy);
  document.getElementById("btn-terms").classList.toggle("active", !isPrivacy);
  document.getElementById("panel-privacy").classList.toggle("active", isPrivacy);
  document.getElementById("panel-terms").classList.toggle("active", !isPrivacy);
};

const params = new URLSearchParams(window.location.search);
window.switchLegalTab(params.get("tab") === "terms" ? "terms" : "privacy");

onValue(ref(db, "serverDoctor/settings"), (snap) => {
  if (!snap.exists()) return;
  const s = snap.val();
  if (s.siteName) document.getElementById("site-name").textContent = s.siteName;
  if (s.logoUrl) {
    const logo = document.getElementById("site-logo");
    logo.src = s.logoUrl;
    logo.style.display = "block";
  }
  if (s.contactEmail) {
    for (const id of ["legal-email-privacy", "legal-email-terms", "footer-email"]) {
      const el = document.getElementById(id);
      if (el) { el.textContent = s.contactEmail; el.href = `mailto:${s.contactEmail}`; }
    }
  }
});