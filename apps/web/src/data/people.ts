import type { District, Guardian, School, Student } from "@plusmcq/contracts";
import { daysAgo } from "@/lib/time";

/** Real schools. Logos and photos come from Wikipedia / Wikimedia Commons (see /credits). */
export const SCHOOLS: School[] = [
  { id: "viqarunnisa", name: { bn: "ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ", en: "Viqarunnisa Noon School and College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/viqarunnisa-noon-school-and-college.webp" },
  { id: "notre-dame", name: { bn: "নটর ডেম কলেজ", en: "Notre Dame College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/notre-dame-college-dhaka.webp" },
  { id: "drmc", name: { bn: "ঢাকা রেসিডেনসিয়াল মডেল কলেজ", en: "Dhaka Residential Model College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/dhaka-residential-model-college.webp" },
  { id: "govt-lab", name: { bn: "গভর্নমেন্ট ল্যাবরেটরি হাই স্কুল", en: "Government Laboratory High School" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/government-laboratory-high-school.webp" },
  { id: "st-joseph", name: { bn: "সেন্ট যোসেফ উচ্চ মাধ্যমিক বিদ্যালয়", en: "St. Joseph Higher Secondary School" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/st-joseph-higher-secondary-school.webp" },
  { id: "rajuk", name: { bn: "রাজউক উত্তরা মডেল কলেজ", en: "RAJUK Uttara Model College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/rajuk-uttara-model-college.webp" },
  { id: "st-gregory", name: { bn: "সেন্ট গ্রেগরী হাই স্কুল অ্যান্ড কলেজ", en: "St. Gregory's High School and College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/st-gregory-s-high-school-and-college.webp" },
  { id: "dhaka-collegiate", name: { bn: "ঢাকা কলেজিয়েট স্কুল", en: "Dhaka Collegiate School" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/dhaka-collegiate-school.webp" },
  { id: "baf-shaheen", name: { bn: "বিএএফ শাহীন কলেজ ঢাকা", en: "BAF Shaheen College Dhaka" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/baf-shaheen-college-dhaka.webp" },
  { id: "holy-cross", name: { bn: "হলি ক্রস কলেজ", en: "Holy Cross College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/holy-cross-college-dhaka.webp" },
  { id: "adamjee", name: { bn: "আদমজী ক্যান্টনমেন্ট কলেজ", en: "Adamjee Cantonment College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/adamjee-cantonment-college.webp" },
  { id: "dhaka-college", name: { bn: "ঢাকা কলেজ", en: "Dhaka College" }, district: { bn: "ঢাকা", en: "Dhaka" }, logo: "/schools/dhaka-college.webp" },
  { id: "ctg-collegiate", name: { bn: "চট্টগ্রাম কলেজিয়েট স্কুল", en: "Chattogram Collegiate School" }, district: { bn: "চট্টগ্রাম", en: "Chattogram" }, photo: "/schools/chattogram-collegiate-school.webp" },
  { id: "rajshahi-collegiate", name: { bn: "রাজশাহী কলেজিয়েট স্কুল", en: "Rajshahi Collegiate School" }, district: { bn: "রাজশাহী", en: "Rajshahi" }, logo: "/schools/rajshahi-collegiate-school.webp" },
  { id: "khulna-zilla", name: { bn: "খুলনা জিলা স্কুল", en: "Khulna Zilla School" }, district: { bn: "খুলনা", en: "Khulna" }, logo: "/schools/khulna-zilla-school.webp" },
  { id: "comilla-zilla", name: { bn: "কুমিল্লা জিলা স্কুল", en: "Comilla Zilla School" }, district: { bn: "কুমিল্লা", en: "Cumilla" }, logo: "/schools/comilla-zilla-school.webp" },
];
export const schoolById = new Map(SCHOOLS.map((s) => [s.id, s]));

export const DISTRICTS: District[] = [
  { id: "dhaka", name: { bn: "ঢাকা", en: "Dhaka" }, division: { bn: "ঢাকা", en: "Dhaka" } },
  { id: "chattogram", name: { bn: "চট্টগ্রাম", en: "Chattogram" }, division: { bn: "চট্টগ্রাম", en: "Chattogram" } },
  { id: "rajshahi", name: { bn: "রাজশাহী", en: "Rajshahi" }, division: { bn: "রাজশাহী", en: "Rajshahi" } },
  { id: "khulna", name: { bn: "খুলনা", en: "Khulna" }, division: { bn: "খুলনা", en: "Khulna" } },
  { id: "cumilla", name: { bn: "কুমিল্লা", en: "Cumilla" }, division: { bn: "চট্টগ্রাম", en: "Chattogram" } },
  { id: "sylhet", name: { bn: "সিলেট", en: "Sylhet" }, division: { bn: "সিলেট", en: "Sylhet" } },
  { id: "mymensingh", name: { bn: "ময়মনসিংহ", en: "Mymensingh" }, division: { bn: "ময়মনসিংহ", en: "Mymensingh" } },
  { id: "barishal", name: { bn: "বরিশাল", en: "Barishal" }, division: { bn: "বরিশাল", en: "Barishal" } },
  { id: "rangpur", name: { bn: "রংপুর", en: "Rangpur" }, division: { bn: "রংপুর", en: "Rangpur" } },
  { id: "bogura", name: { bn: "বগুড়া", en: "Bogura" }, division: { bn: "রাজশাহী", en: "Rajshahi" } },
];
export const districtById = new Map(DISTRICTS.map((d) => [d.id, d]));

/** The demo student the prototype signs in as. */
export const ME: Student = {
  id: "stu-nusrat",
  displayName: "Nusrat",
  fullName: "Nusrat Jahan",
  avatarSeed: "Nusrat-Jahan-9",
  phone: "01711-23 45 67",
  classLevel: 9,
  group: "science",
  version: "bn",
  goal: "ssc",
  examDate: "2028-02-15",
  schoolId: "viqarunnisa",
  districtId: "dhaka",
  guardianIds: ["gdn-shahana"],
  joinedAt: daysAgo(62),
  privacy: { publicProfile: true, showOnLeaderboards: true, showSchool: true, friendRequests: "classmates" },
  isMinor: true,
};

export const SIBLING: Student = {
  id: "stu-rafid",
  displayName: "Rafid",
  fullName: "Rafid Hasan",
  avatarSeed: "Rafid-Hasan-6",
  classLevel: 6,
  group: "general",
  version: "bn",
  goal: "term",
  schoolId: "govt-lab",
  districtId: "dhaka",
  guardianIds: ["gdn-shahana"],
  joinedAt: daysAgo(30),
  privacy: { publicProfile: false, showOnLeaderboards: false, showSchool: false, friendRequests: "nobody" },
  isMinor: true,
};

export const GUARDIAN: Guardian = {
  id: "gdn-shahana",
  name: "Shahana Begum",
  avatarSeed: "Shahana-Begum-guardian",
  phone: "01819-87 65 43",
  relation: "mother",
  childIds: [ME.id, SIBLING.id],
  consentAt: daysAgo(62),
  reportChannel: "whatsapp",
  locale: "bn",
};

/** Display names other students chose. First names only, as the child-safe defaults require. */
export const PEERS: { name: string; seed: string; school: string; district: string }[] = [
  { name: "Tahsin", seed: "Tahsin-2", school: "drmc", district: "dhaka" },
  { name: "Arpita", seed: "Arpita-7", school: "holy-cross", district: "dhaka" },
  { name: "Fahim", seed: "Fahim-3", school: "st-joseph", district: "dhaka" },
  { name: "Sadia", seed: "Sadia-11", school: "viqarunnisa", district: "dhaka" },
  { name: "Raihan", seed: "Raihan-5", school: "rajshahi-collegiate", district: "rajshahi" },
  { name: "Anika", seed: "Anika-8", school: "rajuk", district: "dhaka" },
  { name: "Zarif", seed: "Zarif-1", school: "ctg-collegiate", district: "chattogram" },
  { name: "Labiba", seed: "Labiba-6", school: "viqarunnisa", district: "dhaka" },
  { name: "Ahnaf", seed: "Ahnaf-4", school: "dhaka-collegiate", district: "dhaka" },
  { name: "Priyanka", seed: "Priyanka-9", school: "khulna-zilla", district: "khulna" },
  { name: "Mahin", seed: "Mahin-12", school: "govt-lab", district: "dhaka" },
  { name: "Nafisa", seed: "Nafisa-2", school: "baf-shaheen", district: "dhaka" },
  { name: "Sourav", seed: "Sourav-3", school: "comilla-zilla", district: "cumilla" },
  { name: "Samiha", seed: "Samiha-5", school: "adamjee", district: "dhaka" },
  { name: "Tanvir", seed: "Tanvir-8", school: "st-gregory", district: "dhaka" },
  { name: "Orpa", seed: "Orpa-4", school: "viqarunnisa", district: "dhaka" },
  { name: "Rifat", seed: "Rifat-6", school: "rajshahi-collegiate", district: "rajshahi" },
  { name: "Ishrat", seed: "Ishrat-1", school: "holy-cross", district: "dhaka" },
  { name: "Shafin", seed: "Shafin-9", school: "ctg-collegiate", district: "chattogram" },
  { name: "Mehjabin", seed: "Mehjabin-3", school: "rajuk", district: "dhaka" },
  { name: "Durjoy", seed: "Durjoy-7", school: "khulna-zilla", district: "khulna" },
  { name: "Bristi", seed: "Bristi-2", school: "comilla-zilla", district: "cumilla" },
  { name: "Prottoy", seed: "Prottoy-5", school: "drmc", district: "dhaka" },
  { name: "Ayon", seed: "Ayon-11", school: "dhaka-collegiate", district: "dhaka" },
  { name: "Rubaiya", seed: "Rubaiya-4", school: "baf-shaheen", district: "dhaka" },
  { name: "Sakib", seed: "Sakib-7", school: "govt-lab", district: "dhaka" },
  { name: "Tasnim", seed: "Tasnim-6", school: "viqarunnisa", district: "dhaka" },
  { name: "Joy", seed: "Joy-3", school: "st-joseph", district: "dhaka" },
  { name: "Habiba", seed: "Habiba-9", school: "adamjee", district: "dhaka" },
];

export const FRIENDS = ["Sadia", "Labiba", "Orpa", "Tasnim", "Anika"];
