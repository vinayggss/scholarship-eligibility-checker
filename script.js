const form = document.querySelector("#profile");
const cards = document.querySelector("#cards");
const statusLine = document.querySelector("#status");
const count = document.querySelector("#count");
const confirmedCount = document.querySelector("#confirmed-count");
const confirmed = new Set();
let revision = 0;

function clearResults() {
  revision++;
  confirmed.clear();
  cards.replaceChildren();
  count.textContent = "0";
  confirmedCount.textContent = "0";
  statusLine.textContent = "Complete your profile to see matching schemes.";
}

function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function showScheme(scheme) {
  const card = add(cards, "article", "");
  add(card, "h3", scheme.name);
  add(card, "strong", "").className = "verification";
  add(card, "p", scheme.description);
  add(card, "h4", "Benefits");
  add(card, "p", scheme.benefits);
  add(card, "h4", "Eligibility requirements");
  const list = add(card, "ul", "");
  for (const [field, label] of [["states", "Domicile"], ["categories", "Category"], ["education", "Education"]]) {
    if (scheme[field].length) add(list, "li", label + " · " + scheme[field].join(", "));
  }
  if (scheme.min_age !== null) add(list, "li", "Minimum age " + scheme.min_age);
  if (scheme.max_age !== null) add(list, "li", "Maximum age " + scheme.max_age);
  if (scheme.max_income !== null) {
    const limit = scheme.income_exclusive ? "below" : "up to";
    add(list, "li", "Family income " + limit + " ₹" + scheme.max_income.toLocaleString("en-IN"));
  }
  if (scheme.min_marks !== null) add(list, "li", "Previous examination marks of at least " + scheme.min_marks + "%");
  const links = add(card, "p", "");
  add(links, "a", "Application portal").href = scheme.link;
  links.append(" · ");
  add(links, "a", "Official criteria").href = scheme.source;
  if (scheme.extra.length) add(card, "h4", "Confirm the statements that apply to you");
  for (const condition of scheme.extra) {
    const label = add(card, "label", "");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = confirmed.has(condition);
    box.value = condition;
    label.append(box, condition);
    box.addEventListener("change", () => {
      if (box.checked) confirmed.add(condition);
      else confirmed.delete(condition);
      updateVerification();
    });
  }
}

function updateVerification() {
  let total = 0;
  for (const card of cards.children) {
    // Keep identical statements in sync when they appear on several cards.
    for (const box of card.querySelectorAll("input")) box.checked = confirmed.has(box.value);
    const complete = !card.querySelector("input:not(:checked)");
    card.querySelector(".verification").textContent = complete
      ? "Confirmed eligible" : "Additional Verification Required";
    if (complete) total++;
  }
  confirmedCount.textContent = total;
}

async function check(event) {
  event.preventDefault();
  const profile = Object.fromEntries(new FormData(form));
  for (const field of ["age", "income", "marks"]) profile[field] = Number(profile[field]);
  profile.confirmed = [...confirmed];
  const current = ++revision;
  cards.replaceChildren();
  count.textContent = "0";
  confirmedCount.textContent = "0";
  statusLine.textContent = "Checking your details…";
  try {
    const response = await fetch("/api/eligibility", {
      method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(profile)
    });
    const result = await response.json();
    if (current !== revision) return;
    if (!response.ok) throw new Error(result.error || "Unable to check your profile.");
    const potential = [...result.matches, ...result.pending];
    count.textContent = potential.length;
    statusLine.textContent = potential.length
      ? "Review the conditions below. Your confirmed count updates as you check each statement."
      : "No schemes in this catalogue match your details.";
    for (const scheme of potential) showScheme(scheme);
    updateVerification();
  } catch (error) {
    if (current === revision) statusLine.textContent = error.message;
  }
}

form.addEventListener("submit", check);
form.addEventListener("input", clearResults);
form.addEventListener("reset", clearResults);
