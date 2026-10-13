import type { Chapter, Topic } from "@plusmcq/contracts";

/** Chapter lists follow NCTB textbook order. Topic lists are the content team's breakdown of each chapter. */
type ChapterSeed = [bn: string, en: string, topics: [string, string][]];

function build(subjectId: string, seeds: ChapterSeed[]): { chapters: Chapter[]; topics: Topic[] } {
  const chapters: Chapter[] = [];
  const topics: Topic[] = [];
  seeds.forEach(([bn, en, ts], i) => {
    const chapterId = `${subjectId}-ch${i + 1}`;
    chapters.push({ id: chapterId, subjectId, number: i + 1, name: { bn, en } });
    ts.forEach(([tbn, ten], j) => topics.push({ id: `${chapterId}-t${j + 1}`, chapterId, name: { bn: tbn, en: ten }, conceptCardId: `cc-${chapterId}-t${j + 1}` }));
  });
  return { chapters, topics };
}

const physics = build("c910-physics", [
  ["ভৌত রাশি ও পরিমাপ", "Physical quantities and measurement", [["মৌলিক ও লব্ধ রাশি", "Fundamental and derived quantities"], ["পরিমাপের একক", "Units of measurement"], ["স্লাইড ক্যালিপার্স ও স্ক্রু গজ", "Slide callipers and screw gauge"]]],
  ["গতি", "Motion", [["স্থিতি ও গতি", "Rest and motion"], ["দ্রুতি ও বেগ", "Speed and velocity"], ["ত্বরণ", "Acceleration"], ["গতির সমীকরণ", "Equations of motion"], ["পড়ন্ত বস্তু", "Falling bodies"]]],
  ["বল", "Force", [["নিউটনের গতির সূত্র", "Newton's laws of motion"], ["ভরবেগ", "Momentum"], ["ঘর্ষণ", "Friction"]]],
  ["কাজ, ক্ষমতা ও শক্তি", "Work, power and energy", [["কাজ", "Work"], ["গতিশক্তি ও বিভব শক্তি", "Kinetic and potential energy"], ["ক্ষমতা ও কর্মদক্ষতা", "Power and efficiency"]]],
  ["পদার্থের অবস্থা ও চাপ", "States of matter and pressure", [["ঘনত্ব", "Density"], ["চাপ", "Pressure"], ["প্লবতা ও আর্কিমিডিসের নীতি", "Buoyancy and Archimedes' principle"]]],
  ["বস্তুর উপর তাপের প্রভাব", "Effect of heat on matter", [["তাপমাত্রা ও তাপমাত্রিক স্কেল", "Temperature and scales"], ["তাপীয় প্রসারণ", "Thermal expansion"], ["আপেক্ষিক তাপ", "Specific heat"]]],
  ["তরঙ্গ ও শব্দ", "Waves and sound", [["তরঙ্গের বৈশিষ্ট্য", "Properties of waves"], ["শব্দের বেগ", "Speed of sound"], ["শ্রাব্যতার সীমা", "Range of hearing"]]],
  ["আলোর প্রতিফলন", "Reflection of light", [["প্রতিফলনের সূত্র", "Laws of reflection"], ["সমতল দর্পণ", "Plane mirrors"], ["গোলীয় দর্পণ", "Spherical mirrors"]]],
  ["আলোর প্রতিসরণ", "Refraction of light", [["প্রতিসরণের সূত্র", "Laws of refraction"], ["পূর্ণ অভ্যন্তরীণ প্রতিফলন", "Total internal reflection"], ["লেন্স", "Lenses"]]],
  ["স্থির বিদ্যুৎ", "Static electricity", [["আধান", "Charge"], ["তড়িৎ আবেশ", "Electrostatic induction"]]],
  ["চল বিদ্যুৎ", "Current electricity", [["ওহমের সূত্র", "Ohm's law"], ["রোধের সন্নিবেশ", "Combination of resistors"], ["বিদ্যুৎ শক্তি ও ব্যয়", "Electrical energy and cost"]]],
  ["বিদ্যুতের চৌম্বক ক্রিয়া", "Magnetic effect of current", [["তড়িৎচুম্বক", "Electromagnets"], ["ট্রান্সফরমার", "Transformers"]]],
  ["আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স", "Modern physics and electronics", [["তেজস্ক্রিয়তা", "Radioactivity"], ["ইলেকট্রনিক্স", "Electronics"]]],
  ["জীবন বাঁচাতে পদার্থবিজ্ঞান", "Physics to save lives", [["চিকিৎসায় পদার্থবিজ্ঞান", "Physics in medicine"]]],
]);

const chemistry = build("c910-chemistry", [
  ["রসায়নের ধারণা", "Concepts of chemistry", [["রসায়নের পরিধি", "Scope of chemistry"], ["গবেষণাগারের নিরাপত্তা", "Laboratory safety"]]],
  ["পদার্থের অবস্থা", "States of matter", [["কণার গতিতত্ত্ব", "Kinetic particle theory"], ["ব্যাপন ও নিঃসরণ", "Diffusion and effusion"]]],
  ["পদার্থের গঠন", "Structure of matter", [["পরমাণুর গঠন", "Atomic structure"], ["ইলেকট্রন বিন্যাস", "Electron configuration"], ["আইসোটোপ", "Isotopes"]]],
  ["পর্যায় সারণি", "Periodic table", [["গ্রুপ ও পর্যায়", "Groups and periods"], ["নিষ্ক্রিয় গ্যাস", "Noble gases"]]],
  ["রাসায়নিক বন্ধন", "Chemical bonding", [["আয়নিক বন্ধন", "Ionic bonds"], ["সমযোজী বন্ধন", "Covalent bonds"]]],
  ["মোলের ধারণা ও রাসায়নিক গণনা", "Mole concept and stoichiometry", [["মোল ও অ্যাভোগেড্রো সংখ্যা", "Mole and Avogadro's number"], ["মোলার ভর", "Molar mass"]]],
  ["রাসায়নিক বিক্রিয়া", "Chemical reactions", [["জারণ-বিজারণ", "Redox reactions"], ["বিক্রিয়ার হার", "Rate of reaction"]]],
  ["রসায়ন ও শক্তি", "Chemistry and energy", [["তাপ উৎপাদী ও তাপহারী বিক্রিয়া", "Exothermic and endothermic reactions"]]],
  ["এসিড-ক্ষারক সমতা", "Acid–base balance", [["pH স্কেল", "The pH scale"], ["প্রশমন", "Neutralisation"]]],
  ["খনিজ সম্পদ: ধাতু-অধাতু", "Mineral resources: metals and non-metals", [["ধাতু নিষ্কাশন", "Extraction of metals"], ["মরিচা", "Rusting"]]],
  ["খনিজ সম্পদ: জীবাশ্ম", "Mineral resources: fossils", [["হাইড্রোকার্বন", "Hydrocarbons"]]],
  ["আমাদের জীবনে রসায়ন", "Chemistry in our lives", [["খাদ্য ও রসায়ন", "Food and chemistry"]]],
]);

const biology = build("c910-biology", [
  ["জীবন পাঠ", "Lessons on life", [["জীবের শ্রেণিবিন্যাস", "Classification of living things"]]],
  ["জীবকোষ ও টিস্যু", "Cells and tissues", [["কোষের অঙ্গাণু", "Cell organelles"], ["টিস্যু", "Tissues"]]],
  ["কোষ বিভাজন", "Cell division", [["মাইটোসিস", "Mitosis"], ["মিয়োসিস", "Meiosis"]]],
  ["জীবনীশক্তি", "Bioenergetics", [["সালোকসংশ্লেষণ", "Photosynthesis"], ["শ্বসন", "Respiration"]]],
  ["খাদ্য, পুষ্টি এবং পরিপাক", "Food, nutrition and digestion", [["ভিটামিন", "Vitamins"], ["পরিপাক তন্ত্র", "Digestive system"]]],
  ["জীবে পরিবহন", "Transport in organisms", [["রক্ত", "Blood"], ["হৃৎপিণ্ড", "The heart"]]],
  ["গ্যাসীয় বিনিময়", "Gas exchange", [["শ্বসনতন্ত্র", "Respiratory system"]]],
  ["রেচন প্রক্রিয়া", "Excretion", [["বৃক্ক", "Kidneys"]]],
  ["দৃঢ়তা প্রদান ও চলন", "Support and movement", [["কঙ্কালতন্ত্র", "Skeletal system"]]],
  ["সমন্বয়", "Coordination", [["স্নায়ুতন্ত্র", "Nervous system"], ["হরমোন", "Hormones"]]],
  ["জীবের প্রজনন", "Reproduction", [["উদ্ভিদের প্রজনন", "Reproduction in plants"]]],
  ["জীবের বংশগতি ও বিবর্তন", "Heredity and evolution", [["ক্রোমোসোম ও DNA", "Chromosomes and DNA"]]],
  ["জীবের পরিবেশ", "Environment", [["খাদ্যশৃঙ্খল", "Food chains"]]],
  ["জীবপ্রযুক্তি", "Biotechnology", [["জিন প্রকৌশল", "Genetic engineering"]]],
]);

const math = build("c910-math", [
  ["বাস্তব সংখ্যা", "Real numbers", [["মূলদ ও অমূলদ সংখ্যা", "Rational and irrational numbers"]]],
  ["সেট ও ফাংশন", "Sets and functions", [["সেট", "Sets"], ["শক্তি সেট", "Power sets"]]],
  ["বীজগাণিতিক রাশি", "Algebraic expressions", [["বীজগাণিতিক সূত্র", "Algebraic identities"], ["উৎপাদকে বিশ্লেষণ", "Factorisation"]]],
  ["সূচক ও লগারিদম", "Indices and logarithms", [["সূচকের নিয়ম", "Laws of indices"], ["লগারিদম", "Logarithms"]]],
  ["এক চলকবিশিষ্ট সমীকরণ", "Equations in one variable", [["সরল সমীকরণ", "Linear equations"]]],
  ["রেখা, কোণ ও ত্রিভুজ", "Lines, angles and triangles", [["ত্রিভুজের কোণ", "Angles of a triangle"]]],
  ["ব্যবহারিক জ্যামিতি", "Practical geometry", [["ত্রিভুজ অঙ্কন", "Constructing triangles"]]],
  ["বৃত্ত", "Circles", [["বৃত্তের পরিধি ও ক্ষেত্রফল", "Circumference and area"]]],
  ["ত্রিকোণমিতিক অনুপাত", "Trigonometric ratios", [["ত্রিকোণমিতিক অভেদ", "Trigonometric identities"]]],
  ["দূরত্ব ও উচ্চতা", "Heights and distances", [["উন্নতি ও অবনতি কোণ", "Angles of elevation and depression"]]],
  ["বীজগাণিতিক অনুপাত ও সমানুপাত", "Ratio and proportion", [["সমানুপাত", "Proportion"]]],
  ["দুই চলকবিশিষ্ট সরল সহসমীকরণ", "Simultaneous linear equations", [["সমাধানের পদ্ধতি", "Methods of solution"]]],
  ["সসীম ধারা", "Finite series", [["সমান্তর ধারা", "Arithmetic series"]]],
  ["অনুপাত, সদৃশতা ও প্রতিসমতা", "Ratio, similarity and symmetry", [["সদৃশ ত্রিভুজ", "Similar triangles"]]],
  ["ক্ষেত্রফল সম্পর্কিত উপপাদ্য ও সম্পাদ্য", "Theorems on area", [["পিথাগোরাসের উপপাদ্য", "Pythagoras' theorem"]]],
  ["পরিমিতি", "Mensuration", [["আয়তন", "Volume"]]],
  ["পরিসংখ্যান", "Statistics", [["গড়, মধ্যক ও প্রচুরক", "Mean, median and mode"]]],
]);

const higherMath = build("c910-higher-math", [
  ["সেট ও ফাংশন", "Sets and functions", [["ফাংশনের ডোমেন ও রেঞ্জ", "Domain and range"]]],
  ["বীজগাণিতিক রাশি", "Algebraic expressions", [["ভাগশেষ উপপাদ্য", "Remainder theorem"]]],
  ["জ্যামিতি", "Geometry", [["অ্যাপোলোনিয়াসের উপপাদ্য", "Apollonius' theorem"]]],
  ["জ্যামিতিক অঙ্কন", "Geometric construction", [["বৃত্ত অঙ্কন", "Constructing circles"]]],
  ["সমীকরণ", "Equations", [["দ্বিঘাত সমীকরণ", "Quadratic equations"]]],
  ["অসমতা", "Inequalities", [["এক চলকের অসমতা", "Inequalities in one variable"]]],
  ["অসীম ধারা", "Infinite series", [["গুণোত্তর ধারা", "Geometric series"]]],
  ["ত্রিকোণমিতি", "Trigonometry", [["রেডিয়ান পরিমাপ", "Radian measure"]]],
  ["সূচকীয় ও লগারিদমীয় ফাংশন", "Exponential and log functions", [["লগারিদমীয় ফাংশন", "Logarithmic functions"]]],
  ["দ্বিপদী বিস্তৃতি", "Binomial expansion", [["দ্বিপদী উপপাদ্য", "Binomial theorem"]]],
  ["স্থানাঙ্ক জ্যামিতি", "Coordinate geometry", [["দূরত্ব সূত্র", "Distance formula"]]],
  ["সমতলীয় ভেক্টর", "Vectors in a plane", [["ভেক্টরের মান", "Magnitude of a vector"]]],
  ["ঘন জ্যামিতি", "Solid geometry", [["ঘনবস্তুর আয়তন", "Volumes of solids"]]],
  ["সম্ভাবনা", "Probability", [["সম্ভাবনার মৌলিক ধারণা", "Basic probability"]]],
]);

const ict = build("c910-ict", [
  ["তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ", "ICT and our Bangladesh", [["ডিজিটাল সেবা", "Digital services"]]],
  ["কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা", "Computer and user safety", [["হার্ডওয়্যার", "Hardware"], ["কম্পিউটার ভাইরাস", "Computer viruses"]]],
  ["আমার লেখালেখি ও হিসাব", "My writing and accounts", [["ওয়ার্ড প্রসেসর", "Word processors"], ["স্প্রেডশিট", "Spreadsheets"]]],
  ["মাল্টিমিডিয়া ও গ্রাফিক্স", "Multimedia and graphics", [["ছবি সম্পাদনা", "Image editing"]]],
  ["ডেটাবেজের ব্যবহার", "Using databases", [["ডেটাবেজের ধারণা", "Database concepts"]]],
]);

const bangla2 = build("c910-bangla-2", [
  ["ধ্বনি ও বর্ণ", "Sounds and letters", [["স্বরবর্ণ ও ব্যঞ্জনবর্ণ", "Vowels and consonants"]]],
  ["সন্ধি", "Sandhi", [["স্বরসন্ধি", "Vowel sandhi"]]],
  ["সমাস", "Compounds (samas)", [["কর্মধারয় সমাস", "Karmadharaya"]]],
  ["কারক ও বিভক্তি", "Case and inflection", [["কারকের প্রকারভেদ", "Kinds of case"]]],
  ["প্রকৃতি ও প্রত্যয়", "Roots and suffixes", [["কৃৎ প্রত্যয়", "Krit suffixes"]]],
]);

const english2 = build("c910-english-2", [
  ["Articles", "Articles", [["Use of articles", "Use of articles"]]],
  ["Prepositions", "Prepositions", [["Prepositions of time", "Prepositions of time"]]],
  ["Right form of verbs", "Right form of verbs", [["Subject–verb agreement", "Subject–verb agreement"], ["Present perfect continuous", "Present perfect continuous"]]],
  ["Voice", "Voice", [["Active and passive", "Active and passive"]]],
  ["Vocabulary", "Vocabulary", [["Synonyms", "Synonyms"]]],
]);

const bgs = build("c910-bgs", [
  ["বাংলাদেশের মুক্তিযুদ্ধ ও স্বাধীনতা", "Liberation war and independence", [["স্বাধীনতা ঘোষণা", "Declaration of independence"]]],
  ["বাংলাদেশের প্রাকৃতিক পরিবেশ", "Natural environment of Bangladesh", [["বনভূমি", "Forests"]]],
  ["আন্তর্জাতিক সংস্থা", "International organisations", [["জাতিসংঘ", "The United Nations"]]],
]);

const c8math = build("c8-math", [
  ["প্যাটার্ন", "Patterns", [["সংখ্যার প্যাটার্ন", "Number patterns"]]],
  ["ক্ষেত্রফল", "Area", [["আয়তক্ষেত্রের ক্ষেত্রফল", "Area of a rectangle"]]],
  ["বীজগাণিতিক সূত্রাবলি", "Algebraic formulae", [["বর্গের সূত্র", "Square identities"]]],
]);
const c8science = build("c8-science", [
  ["উদ্ভিদের খাদ্য তৈরি", "How plants make food", [["সালোকসংশ্লেষণ", "Photosynthesis"]]],
  ["অম্ল, ক্ষারক ও লবণ", "Acids, bases and salts", [["নির্দেশক", "Indicators"]]],
  ["আলো", "Light", [["আলোর প্রতিফলন", "Reflection of light"]]],
]);
const c6math = build("c6-math", [
  ["গুণনীয়ক ও গুণিতক", "Factors and multiples", [["গ.সা.গু ও ল.সা.গু", "HCF and LCM"]]],
  ["ভগ্নাংশ", "Fractions", [["ভগ্নাংশের যোগ-বিয়োগ", "Adding fractions"]]],
]);
const c6science = build("c6-science", [
  ["জীবজগৎ", "The living world", [["উদ্ভিদ ও প্রাণী", "Plants and animals"]]],
  ["পদার্থ ও এর বৈশিষ্ট্য", "Matter and its properties", [["পদার্থের অবস্থা", "States of matter"]]],
]);
const c5science = build("c5-science", [
  ["আমাদের পরিবেশ", "Our environment", [["পানি", "Water"]]],
  ["পদার্থ ও শক্তি", "Matter and energy", [["তাপ", "Heat"]]],
]);
const c5math = build("c5-math", [
  ["গুণ ও ভাগ", "Multiplication and division", [["ভাগ", "Division"]]],
  ["ভগ্নাংশ", "Fractions", [["সাধারণ ভগ্নাংশ", "Common fractions"]]],
]);
const c7english = build("c7-english", [
  ["Grammar", "Grammar", [["Number", "Number"]]],
]);
const hscPhysics = build("hsc-physics", [
  ["ভৌতজগৎ ও পরিমাপ", "Physical world and measurement", [["মাত্রা", "Dimensions"]]],
  ["ভেক্টর", "Vectors", [["ভেক্টরের যোগ", "Vector addition"]]],
  ["গতিবিদ্যা", "Kinematics", [["প্রক্ষেপক", "Projectiles"]]],
  ["নিউটনিয়ান বলবিদ্যা", "Newtonian mechanics", [["কৌণিক ভরবেগ", "Angular momentum"]]],
  ["কাজ, শক্তি ও ক্ষমতা", "Work, energy and power", [["সংরক্ষণশীল বল", "Conservative forces"]]],
  ["মহাকর্ষ ও অভিকর্ষ", "Gravitation", [["মুক্তিবেগ", "Escape velocity"]]],
  ["পদার্থের গাঠনিক ধর্ম", "Structural properties of matter", [["স্থিতিস্থাপকতা", "Elasticity"]]],
  ["পর্যাবৃত্ত গতি", "Periodic motion", [["সরল ছন্দিত গতি", "Simple harmonic motion"]]],
  ["তরঙ্গ", "Waves", [["অগ্রগামী তরঙ্গ", "Progressive waves"]]],
  ["আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব", "Ideal gas and kinetic theory", [["গ্যাসের সূত্র", "Gas laws"]]],
]);
const hscChemistry = build("hsc-chemistry", [
  ["ল্যাবরেটরির নিরাপদ ব্যবহার", "Safe use of the laboratory", [["নিরাপত্তা চিহ্ন", "Safety symbols"]]],
  ["গুণগত রসায়ন", "Qualitative chemistry", [["কোয়ান্টাম সংখ্যা", "Quantum numbers"]]],
  ["মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন", "Periodic properties and bonding", [["সংকরণ", "Hybridisation"]]],
]);
const hscIct = build("hsc-ict", [
  ["তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত", "ICT: world and Bangladesh", [["ভার্চুয়াল রিয়েলিটি", "Virtual reality"]]],
  ["কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং", "Communication systems and networking", [["নেটওয়ার্ক টপোলজি", "Network topology"]]],
  ["সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস", "Number systems and digital devices", [["বাইনারি সংখ্যা", "Binary numbers"]]],
]);

const ALL = [physics, chemistry, biology, math, higherMath, ict, bangla2, english2, bgs, c8math, c8science, c6math, c6science, c5science, c5math, c7english, hscPhysics, hscChemistry, hscIct];

export const CHAPTERS: Chapter[] = ALL.flatMap((x) => x.chapters);
export const TOPICS: Topic[] = ALL.flatMap((x) => x.topics);

export const chapterById = new Map(CHAPTERS.map((c) => [c.id, c]));
export const topicById = new Map(TOPICS.map((t) => [t.id, t]));

export function chaptersOf(subjectId: string): Chapter[] {
  return CHAPTERS.filter((c) => c.subjectId === subjectId);
}
export function topicsOf(chapterId: string): Topic[] {
  return TOPICS.filter((t) => t.chapterId === chapterId);
}
