// ─────────────────────────────────────────────────────────────
//  Everything personal lives here. The whole site reads from
//  this one file.
// ─────────────────────────────────────────────────────────────
import type { CarId, CastId } from "./cars";

// The live address, used for link previews, canonical links and the sitemap.
// On Vercel it is picked up by itself. Anywhere else, set NEXT_PUBLIC_SITE_URL (no slash at the end) before building.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");

export const profile = {
  name: "Pavan Kalyan R",
  firstName: "Pavan",
  lastName: "Kalyan",
  role: "MCA graduate · Software, Python, QA & security",
  location: "Bangalore, India",
  email: "pavanr0519@gmail.com",
  phone: "+91 91087 83931",
  phoneHref: "tel:+919108783931",
  photo: "/profile.webp",
  resumePdf: "/resume/pavan-kalyan-r-resume.pdf",
  availability: "Immediate",
  languages: ["English", "Kannada", "Hindi", "Telugu", "Tamil"],
  summary: [
    "I'm an MCA graduate with a strong foundation in Python, Java, web development, MySQL and software testing, and internship experience in QA and in AI and machine learning.",
    "I've built responsive web applications and applied programming and machine-learning concepts to real projects. I'm most interested in software development, Python, cybersecurity and testing, and I'm looking for a technology role where I can contribute and grow.",
  ],
  collectorIntro:
    "Away from the keyboard I build tiny worlds: hand-made showrooms lit with LEDs, a Hot Wheels garage, a 1:64 parking lot full of little people, and a wall of cuttings growing roots in glass.",
  strengths: ["Quick learner", "Team collaboration", "Problem solving", "Communication", "Adaptability", "Willingness to learn new technologies"],
};

export const skills = [
  { group: "Programming", items: ["Python", "Java", "HTML", "CSS", "JavaScript"] },
  { group: "Web development", items: ["Front-end development", "Responsive web design"] },
  { group: "Database", items: ["MySQL"] },
  { group: "Testing", items: ["Software testing", "Test cases", "TestComplete"] },
  { group: "Tools", items: ["Git", "Vercel", "Visual Studio", "Antigravity"] },
  { group: "Areas of interest", items: ["Software development", "Python development", "Cybersecurity", "Software testing"] },
];

export const internships = [
  {
    role: "AI & Machine Learning Intern",
    org: "PAT Technologies",
    when: "March–April 2026",
    points: [
      "Gained practical exposure to artificial intelligence and machine learning, including basic concepts, model development and data analysis.",
      "Worked with ML techniques and explored how AI/ML can be applied to solve real-world business problems.",
    ],
  },
  {
    role: "QA / Software Testing Intern",
    org: "Siksha Lokam",
    when: "2024",
    points: [
      "Worked with the QA/testing team in a corporate environment, gaining practical experience in software testing and test-case execution.",
      "Executed test cases using TestComplete and gained exposure to software quality-assurance processes.",
    ],
  },
];

export const education = [
  { degree: "Master of Computer Applications", short: "MCA", school: "Atria Institute of Technology, Bengaluru", when: "2024–2026", cgpa: "8.18" },
  { degree: "Bachelor of Computer Applications", short: "BCA", school: "Surana College, Bengaluru", when: "2021–2024", cgpa: "7.84" },
];

export const leadership = [
  { role: "Sergeant-at-Arms", org: "Rotaract Club of Bangalore Udyog, District 3192", when: "RY 2026–2027" },
  { role: "Club Secretary", org: "Rotaract Club of Bangalore Udyog, District 3192", when: "RY 2025–2026" },
  { role: "Cultural Secretary", org: "Surana College, Bengaluru", when: "2023–2024" },
];

export type Project = {
  slug: string;
  name: string;
  kind: string;
  line: string;
  color: string; // billboard and card colour
  ink: string;
  shots: [string, string]; // illustrations in /public/projects. Replace the files with real screenshots any time.
  tech: string[];
  points: { title: string; text: string }[];
  why: string;
  flow: { title: string; text: string }[];
  uses: { name: string; for: string }[];
  demo: "dispatch" | "links" | "responsive" | "shelf";
};

const shots = (slug: string): [string, string] => [`/projects/${slug}-1.webp`, `/projects/${slug}-2.webp`];

export const projects: Project[] = [
  {
    slug: "rescuewave",
    name: "RescueWave",
    kind: "Smart emergency ambulance management system",
    line: "SOS alerts, ambulance booking and live GPS tracking, with the nearest ambulance sent first.",
    color: "#d92a25",
    ink: "#ffffff",
    shots: shots("rescuewave"),
    tech: ["React.js", "Python (FastAPI)", "MySQL", "REST APIs", "Google Maps API", "WebSockets", "GPS / Geolocation", "JWT authentication", "Git / GitHub"],
    points: [
      { title: "Emergency response", text: "A smart emergency response platform with SOS alerts, ambulance booking, real-time ambulance tracking and GPS-based location sharing to improve emergency response." },
      { title: "Routing and allocation", text: "Route optimization and nearest-ambulance allocation using geolocation and mapping APIs, enabling faster ambulance dispatch and navigation." },
      { title: "Admin dashboard", text: "Real-time monitoring, ambulance and driver management, emergency request tracking and analytics for operational insights." },
    ],
    why: "In an emergency, minutes go missing between the call, finding a free ambulance and explaining where you are. RescueWave puts the patient, the driver and the control room on the same live map.",
    flow: [
      { title: "Someone presses SOS", text: "The browser shares its GPS position along with the request, so nobody has to describe an address." },
      { title: "The nearest ambulance is picked", text: "The server compares the positions of the ambulances and allocates the closest one." },
      { title: "The driver gets a route", text: "Mapping APIs work out the way there, and the driver follows it." },
      { title: "Everyone watches it arrive", text: "Live positions are pushed to the patient and to the admin dashboard as the ambulance moves." },
    ],
    uses: [
      { name: "React.js", for: "the patient, driver and admin screens" },
      { name: "Python (FastAPI)", for: "the REST APIs behind booking and dispatch" },
      { name: "MySQL", for: "requests, ambulances and drivers" },
      { name: "WebSockets", for: "live ambulance positions" },
      { name: "Google Maps API and GPS", for: "location sharing and routes" },
      { name: "JWT authentication", for: "signing users in securely" },
    ],
    demo: "dispatch",
  },
  {
    slug: "fake-web-link-detection",
    name: "Fake Web Link Detection",
    kind: "Machine learning for safer browsing",
    line: "A Python model that reads a URL's features and flags links that look malicious.",
    color: "#0b7a4d",
    ink: "#ffffff",
    shots: shots("fake-web-link-detection"),
    tech: ["Python", "Machine learning"],
    points: [
      { title: "URL features", text: "A Python-based machine learning project that identifies potentially malicious and fake web links using URL-related features." },
      { title: "Classification", text: "Machine learning and programming concepts applied to classify links and detect suspicious patterns." },
    ],
    why: "A fake link is built to look right at a glance. The address itself usually gives it away, if something reads it more carefully than a person in a hurry does.",
    flow: [
      { title: "Take the link as text", text: "The URL is only read. The page behind it never has to be opened." },
      { title: "Turn it into features", text: "The address is described by URL-related features that a model can learn from." },
      { title: "Classify it", text: "A machine learning model in Python looks for the patterns that suspicious links share." },
      { title: "Flag it", text: "Links that look malicious or fake are marked before anyone clicks." },
    ],
    uses: [
      { name: "Python", for: "reading links and preparing the data" },
      { name: "Machine learning", for: "classifying links as safe or suspicious" },
    ],
    demo: "links",
  },
  {
    slug: "rotaract-club-website",
    name: "Rotaract Club Website",
    kind: "Rotaract Club of Bangalore Udyog",
    line: "A responsive home for the club's projects, achievements and members.",
    color: "#b3123a",
    ink: "#ffffff",
    shots: shots("rotaract-club-website"),
    tech: ["HTML", "CSS", "JavaScript"],
    points: [
      { title: "One home for the club", text: "A responsive website for the Rotaract Club of Bangalore Udyog, featuring club information, achievements, projects, members and contact details." },
      { title: "Made for every screen", text: "A modern, user-friendly interface with a responsive design." },
    ],
    why: "I have served this club as Secretary and now as Sergeant-at-Arms. It does real work in Bengaluru, and that work deserves one clear place where people can find it.",
    flow: [
      { title: "Meet the club", text: "Visitors start with who the club is and what it stands for." },
      { title: "See the work", text: "Projects and achievements each have their own section." },
      { title: "Know the people", text: "The members have a page, so faces go with the names." },
      { title: "Get in touch", text: "Contact details are easy to reach on a phone as well as a laptop." },
    ],
    uses: [
      { name: "HTML", for: "the structure of every page" },
      { name: "CSS", for: "the responsive layout" },
      { name: "JavaScript", for: "the interactive parts" },
    ],
    demo: "responsive",
  },
  {
    slug: "quills-and-swords",
    name: "Quills and Swords",
    kind: "Books & stationery web application",
    line: "Product and category pages for books and stationery, backed by MySQL.",
    color: "#20304a",
    ink: "#ffffff",
    shots: shots("quills-and-swords"),
    tech: ["HTML", "CSS", "JavaScript", "MySQL"],
    points: [
      { title: "Storefront", text: "A web application for books and stationery with product and category pages and a user-friendly interface." },
      { title: "Data layer", text: "Database functionality implemented with MySQL to manage application data." },
    ],
    why: "Books and the things you write with belong in the same shop. As someone with a drawer full of Parkers, I wanted to build that shop myself, from the page down to the database.",
    flow: [
      { title: "Choose a category", text: "Books on one side, stationery on the other." },
      { title: "The page asks the database", text: "The application's data is managed in MySQL." },
      { title: "Browse the products", text: "Products are listed on their category page." },
      { title: "Open a product", text: "Each product page shows the details in one place." },
    ],
    uses: [
      { name: "HTML and CSS", for: "the product and category pages" },
      { name: "JavaScript", for: "the interface" },
      { name: "MySQL", for: "storing and managing the application's data" },
    ],
    demo: "shelf",
  },
];

/** One car on a shelf: model, paint (full models only) and the name on its card. */
export type ShelfCar = { m: CarId | CastId; c?: string; n: string };
export type Brand = {
  name: string;
  color: string; // label text color
  bg: string; // panel background
  accent: string; // LED / highlight
  italic?: boolean;
  stripes?: string[];
  note: string;
  cars: ShelfCar[]; // six per showroom
};

const of = (m: CarId, n: string, paints: string[]): ShelfCar[] => paints.map((c) => ({ m, n, c }));

export const brands: Brand[] = [
  { name: "PORSCHE", color: "#ffffff", bg: "#15161c", accent: "#ffffff", note: "911s through the years, up to the GT3 RS and back to the classic 930 Turbo.", cars: [...of("gt3rs", "911 GT3 RS", ["#eceef1"]), ...of("p930", "930 Turbo", ["#7a0d18"]), ...of("911", "911 Carrera 4S", ["#4aa6c9"]), { m: "p964", n: "964 wide body" }, ...of("gt3rs", "911 GT3 RS", ["#f2b705"]), ...of("p930", "930 Turbo", ["#15161a"])] },
  { name: "McLaren", color: "#ff8000", bg: "#17181c", accent: "#ff8000", note: "Papaya orange headline over the Senna and the P1.", cars: [...of("senna", "Senna", ["#f2f3f5"]), ...of("p1", "P1", ["#ff7a00"]), ...of("senna", "Senna", ["#ff5a00"]), ...of("p1", "P1", ["#f2c300"]), ...of("senna", "Senna", ["#0f4bd0"]), ...of("p1", "P1", ["#14151a"])] },
  { name: "Lamborghini", color: "#f3c623", bg: "#141410", accent: "#f3c623", italic: true, note: "Gold script and raging-bull energy: six Aventadors, six paints.", cars: of("aventador", "Aventador SVJ", ["#e0e3e6", "#d94a00", "#3f9b1f", "#f0b800", "#16171b", "#6a1fb0"]) },
  { name: "Ferrari", color: "#ff3a2a", bg: "#2a0707", accent: "#ff3a2a", note: "LaFerraris in the classic colours beside a 488 GT3 in full race livery.", cars: [...of("laferrari", "LaFerrari", ["#b8060d"]), { m: "f488", n: "488 GT3" }, ...of("laferrari", "LaFerrari", ["#f2bd00", "#f1f2f4"]), { m: "f488", n: "488 GT3" }, ...of("laferrari", "LaFerrari", ["#15161a"])] },
  { name: "Mercedes-Benz", color: "#e6ebf2", bg: "#1a2028", accent: "#c7d0db", note: "The S-Class in silver arrow order, with a concept coupe at the end.", cars: [...of("s500", "S500", ["#c9ced5", "#14161b", "#1d2f52", "#f0f1f3", "#4a1019"]), ...of("concept", "Concept coupe", ["#aab2bd"])] },
  { name: "mazda", color: "#f0f0f0", bg: "#1a1a22", accent: "#9fb3ff", note: "Pop-up headlights forever: a row of MX-5s with two rally friends.", cars: [...of("miata", "MX-5 Miata", ["#b30d12", "#1a4fae", "#f1f2f4"]), { m: "rally_coupe_chispa", n: "Rally coupe" }, ...of("miata", "MX-5 Miata", ["#14532d"]), { m: "rally_convertible_pirilampo", n: "Rally convertible" }] },
  { name: "MUSTANG", color: "#ffffff", bg: "#10131f", accent: "#3a7bff", stripes: ["#ffffff", "#3a7bff"], note: "Pony-car row: 1969, 2005, 2017 and two Shelby GT500s.", cars: [...of("gt500", "Shelby GT500", ["#0a3cc0"]), ...of("mustang69", "1969 Mustang", ["#c98a10"]), ...of("mustang17", "Mustang GT 2017", ["#a3060c"]), ...of("mustang05", "Mustang GT 2005", ["#f0f1f3"]), ...of("gt500", "Shelby GT500", ["#5b1fa0"]), ...of("mustang69", "1969 Mustang", ["#14161b"])] },
  { name: "BMW M", color: "#ffffff", bg: "#12141c", accent: "#5aa0ff", stripes: ["#57a7e0", "#1c3f94", "#e22718"], note: "Tri-colour stripe heroes: M2, M4 and M5.", cars: [...of("m2", "M2", ["#1f6fd6"]), ...of("m4", "M4", ["#3fae3f"]), ...of("m5", "M5", ["#0b3fb5"]), ...of("m2", "M2", ["#eceef1"]), ...of("m4", "M4", ["#f0c400"]), ...of("m5", "M5", ["#8c0d16"])] },
  { name: "AUDI", color: "#ff3a3a", bg: "#161616", accent: "#ffffff", note: "Estates and hot hatches. These are rally castings standing in for the real die-casts.", cars: [...of("concept", "Concept coupe", ["#e9ebee"]), { m: "rally_wagon_jaspe", n: "Rally estate" }, { m: "rally_hatchback_ventania", n: "Rally hatchback" }, { m: "rally_wagon_forja", n: "Rally estate" }, { m: "rally_hatchback_vendaval", n: "Rally hatchback" }, { m: "rally_sedan_granito", n: "Rally saloon" }] },
  { name: "DEFENDER", color: "#f2f2f2", bg: "#16231b", accent: "#7fd18b", note: "The off-road crew, with roof racks and snorkels. Rally castings stand in here.", cars: [{ m: "rally_suv_boqueirao", n: "Trail wagon" }, { m: "rally_suv_caatinga", n: "Desert wagon" }, { m: "rally_wagon_chapada", n: "Plateau estate" }, { m: "rally_pickup_tabuleiro", n: "Trail pickup" }, { m: "rally_pickup_jararaca", n: "Desert pickup" }, { m: "rally_convertible_fornalha", n: "Open-top trail car" }] },
  { name: "TOYOTA", color: "#ff3b3b", bg: "#1d1416", accent: "#ff5a5a", note: "A drift Chaser leads a line of Japanese-style rally coupes.", cars: [{ m: "chaser", n: "Chaser Tourer V" }, { m: "rally_coupe_brasa", n: "Rally coupe" }, { m: "rally_coupe_braseiro", n: "Rally coupe" }, { m: "chaser", n: "Chaser Tourer V" }, { m: "rally_coupe_lampiao", n: "Rally coupe" }, { m: "rally_sedan_minuano", n: "Rally saloon" }] },
  { name: "NISSAN", color: "#ffffff", bg: "#8d0e18", accent: "#ff5a5a", note: "Big wings and bigger decals. Rally castings stand in for the GT-Rs here.", cars: [{ m: "rally_coupe_temporal", n: "Rally coupe" }, { m: "rally_coupe_redemoinho", n: "Rally coupe" }, { m: "rally_sedan_relampago", n: "Rally saloon" }, { m: "rally_coupe_basalto", n: "Rally coupe" }, { m: "rally_sedan_trovao", n: "Rally saloon" }, { m: "rally_coupe_fogareiro", n: "Rally coupe" }] },
];
