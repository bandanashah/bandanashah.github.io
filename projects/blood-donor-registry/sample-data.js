/* Sample donors, loaded only the first time the registry is opened (when nothing is saved yet).
   All names and phone numbers are made up. To remove this, delete this file and its <script> tags. */

function sampleDonors() {
  // [name, blood group, location, phone, days since last donation (null = never donated)]
  const rows = [
    ["Aarati Shrestha",     "O+",  "Kathmandu",   "9801234501", 210],
    ["Bishal Tamang",       "B+",  "Kathmandu",   "9801234502", 45],
    ["Sabina Maharjan",     "A+",  "Lalitpur",    "9801234503", 130],
    ["Prakash Adhikari",    "O+",  "Bhaktapur",   "9801234504", null],
    ["Sunita Gurung",       "B+",  "Pokhara",     "9801234505", 95],
    ["Nabin Thapa Magar",   "AB+", "Pokhara",     "9801234506", 300],
    ["Rojina KC",           "A-",  "Kathmandu",   "9801234507", 160],
    ["Sujan Rai",           "O-",  "Dharan",      "9801234508", 400],
    ["Kabita Limbu",        "B+",  "Ilam",        "9801234509", 20],
    ["Dipendra Yadav",      "O+",  "Janakpur",    "9801234510", 112],
    ["Manisha Chaudhary",   "B-",  "Dhangadhi",   "9801234511", null],
    ["Ramesh Bhattarai",    "A+",  "Chitwan",     "9801234512", 98],
    ["Anjali Poudel",       "O+",  "Butwal",      "9801234513", 75],
    ["Suresh Karki",        "B+",  "Biratnagar",  "9801234514", 185],
    ["Pooja Basnet",        "AB-", "Kathmandu",   "9801234515", 260],
    ["Hari Bahadur Khadka", "A+",  "Nepalgunj",   "9801234516", 140],
    ["Srijana Pandey",      "O+",  "Lalitpur",    "9801234517", 10],
    ["Bikram Shahi",        "B+",  "Surkhet",     "9801234518", null],
    ["Laxmi Dahal",         "A+",  "Hetauda",     "9801234519", 230],
    ["Rajan Sherpa",        "O-",  "Solukhumbu",  "9801234520", 60],
    ["Gita Bhandari",       "AB+", "Birgunj",     "9801234521", 120],
    ["Kiran Lama",          "B-",  "Kathmandu",   "9801234522", 190],
    ["Asmita Ghimire",      "O+",  "Pokhara",     "9801234523", 365],
    ["Dinesh Mahato",       "A-",  "Sarlahi",     "9801234524", 101],
    ["Nisha Joshi",         "B+",  "Bhaktapur",   "9801234525", 150],
    ["Santosh Neupane",     "O+",  "Kathmandu",   "9801234526", 92],
    ["Bimala Sapkota",      "A+",  "Kathmandu",   "9801234527", 35],
    ["Roshan Shah",         "AB+", "Janakpur",    "9801234528", null],
    ["Sarita Thapa",        "O+",  "Itahari",     "9801234529", 175],
    ["Mohan Bista",         "B+",  "Kanchanpur",  "9801234530", 220]
  ];

  const now = today();
  return rows.map(([name, blood, location, phone, days]) => ({
    id: makeId(),
    name,
    blood,
    location,
    phone,
    // Dates are relative to today so the 90-day status always looks realistic.
    donationDate: days === null
      ? ""
      : toInputDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days))
  }));
}
