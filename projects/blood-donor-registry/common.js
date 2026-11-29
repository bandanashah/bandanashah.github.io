/* Blood Donor Registry — shared data and helpers */

const STORAGE_KEY = "donors";
const ADMIN_KEY = "bdr.admin";
const ELIGIBLE_AFTER_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Red-cell compatibility: recipient group -> groups that can donate to it
const COMPATIBLE_DONORS = {
  "O-":  ["O-"],
  "O+":  ["O-", "O+"],
  "A-":  ["O-", "A-"],
  "A+":  ["O-", "O+", "A-", "A+"],
  "B-":  ["O-", "B-"],
  "B+":  ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": BLOOD_GROUPS
};

const PLACES = [
  // Major cities
  "Biratnagar", "Birgunj", "Bharatpur", "Butwal", "Dhangadhi", "Dharan", "Hetauda",
  "Itahari", "Janakpur", "Nepalgunj", "Pokhara",
  // Districts
  "Achham", "Arghakhanchi", "Baglung", "Baitadi", "Bajhang", "Bajura", "Banke", "Bara",
  "Bardiya", "Bhaktapur", "Bhojpur", "Chitwan", "Dadeldhura", "Dailekh", "Dang", "Darchula",
  "Dhading", "Dhankuta", "Dhanusha", "Dolakha", "Dolpa", "Doti", "Gorkha", "Gulmi", "Humla",
  "Ilam", "Jajarkot", "Jhapa", "Jumla", "Kailali", "Kalikot", "Kanchanpur", "Kapilvastu",
  "Kaski", "Kathmandu", "Kavrepalanchok", "Khotang", "Lalitpur", "Lamjung", "Mahottari",
  "Makwanpur", "Manang", "Morang", "Mugu", "Mustang", "Myagdi", "Nawalpur", "Nuwakot",
  "Okhaldhunga", "Palpa", "Panchthar", "Parasi", "Parbat", "Parsa", "Pyuthan", "Ramechhap",
  "Rasuwa", "Rautahat", "Rolpa", "Rukum East", "Rukum West", "Rupandehi", "Salyan",
  "Sankhuwasabha", "Saptari", "Sarlahi", "Sindhuli", "Sindhupalchok", "Siraha",
  "Solukhumbu", "Sunsari", "Surkhet", "Syangja", "Tanahun", "Taplejung", "Terhathum",
  "Udayapur"
];

/* ---------- Storage ---------- */

function loadDonors() {
  // First visit: nothing saved yet, so start with the sample list (if sample-data.js is included).
  if (localStorage.getItem(STORAGE_KEY) === null && typeof sampleDonors === "function") {
    saveDonors(sampleDonors());
  }

  let donors;
  try {
    donors = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    donors = [];
  }
  // Older records were stored without ids; give them one so edits/deletes are stable.
  let changed = false;
  donors.forEach(d => {
    if (!d.id) { d.id = makeId(); changed = true; }
  });
  if (changed) saveDonors(donors);
  return donors;
}

function saveDonors(donors) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(donors));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ---------- Dates & eligibility ---------- */

// Parse "YYYY-MM-DD" as a local date (new Date("YYYY-MM-DD") is UTC and can shift a day).
function parseDate(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function today() {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function toInputDate(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function daysSince(value) {
  const date = parseDate(value);
  if (!date) return Infinity; // never donated
  return Math.round((today() - date) / DAY_MS);
}

function isAvailable(donor) {
  return daysSince(donor.donationDate) >= ELIGIBLE_AFTER_DAYS;
}

function eligibleFrom(donor) {
  const date = parseDate(donor.donationDate);
  if (!date) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + ELIGIBLE_AFTER_DAYS);
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function formatDate(date) {
  return date ? dateFormat.format(date) : "";
}

function lastDonatedText(donor) {
  const days = daysSince(donor.donationDate);
  if (days === Infinity) return "No previous donation";
  if (days < 1) return "Donated today";
  if (days < 60) return `Donated ${days} days ago`;
  const months = Math.floor(days / 30.44);
  if (months < 24) return `Donated ${months} months ago`;
  return `Donated ${Math.floor(months / 12)} years ago`;
}

/* ---------- Misc ---------- */

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

// Typographic minus for display ("O−" instead of "O-"); stored value stays "O-".
function displayGroup(group) {
  return escapeHtml(group).replace("-", "−");
}

function fillPlaces(datalist) {
  datalist.innerHTML = PLACES.slice().sort().map(p => `<option value="${p}">`).join("");
}
