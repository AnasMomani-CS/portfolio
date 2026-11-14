/* =====================================================================
   config.js: the files and facts you are most likely to change.
   Words in English and Arabic live in i18n.js.
   ===================================================================== */

/* ── 1) Your CV PDF ────────────────────────────────────────────────
   Put the PDF at public/assets/cv/My-CV.pdf (it is there now).
   `npm run build` copies it next to index.html, so this relative
   path works on a root domain and on a sub-folder (GitHub Pages). */
export const CV_PDF_URL = "assets/cv/My-CV.pdf";
export const CV_FILE_NAME = "Anas-Almomani-CV.pdf";
/* The claude.ai preview can't serve a PDF file, so there the button saves
   this stored copy instead. A normal host never uses it. */
export const CV_PREVIEW_ASSET = "/_blob/597ba5e007daf03111baeadbbaa3a37b";

/* ── 2) App screenshots (1170 × 2532 recommended, WebP or PNG) ───── */
export const PROJECT_SCREENS = {
  priceCatch: {
    signup: "screens/price-catch/signup.webp",
    home: "screens/price-catch/home.webp",
    search: "screens/price-catch/search.webp",
    catches: "screens/price-catch/catches.webp",
    explore: "screens/price-catch/explore.webp",
    dashboard: "screens/price-catch/dashboard.webp",
    products: "screens/price-catch/products.webp",
    status: "screens/price-catch/status.webp",
    architecture: null, // drawn in code
  },
  commerce: {
    welcome: "screens/commerce/welcome.webp",
    home: "screens/commerce/home.webp",
    details: "screens/commerce/details.webp",
    favorites: "screens/commerce/favorites.webp",
    cart: "screens/commerce/cart.webp",
    checkout: "screens/commerce/checkout.webp",
    confirmed: "screens/commerce/confirmed.webp",
    orders: "screens/commerce/orders.webp",
    architecture: null, // drawn in code
  },
};

/* Price Catch screenshots carry the phone's own Android status bar (some are
   dimmed or blurred). A clean bar in each screen's colour is painted over it:
   [background, text "light" | "dark"]. Commerce screenshots keep their own
   bar and camera cut-out, so they are not listed. */
export const STATUS_BARS = {
  priceCatch: {
    signup: ["linear-gradient(90deg, #E85700, #F87701)", "light"],
    home: ["#FF8A00", "light"],
    search: ["#FF8A00", "light"],
    catches: ["#FFFFFF", "dark"],
    explore: ["#FFFFFF", "dark"],
    dashboard: ["#212121", "light"],
    products: ["#F5F7FB", "dark"],
    status: ["#F5F7FB", "dark"],
  },
};

/* ── 3) Profile ─────────────────────────────────────────────────── */
export const PROFILE = {
  email: "Anas.almomani885@gmail.com",
  github: { url: "https://github.com/AnasMomani-CS", handle: "AnasMomani-CS" },
  linkedin: { url: "https://www.linkedin.com/in/anas-almomani-7095701b7/", handle: "anas-almomani" },
  timeZone: "Asia/Amman",
};

/* ── 4) Colour: each app keeps its own brand colour ──────────────── */
export const ACCENT = { orange: "#FF8A00", green: "#4CAF50", indigo: "#6366F1", emerald: "#10B981", cyan: "#22D3EE", violet: "#B47CFF" };

/* Aurora blobs behind the page shift with the selected app. */
export const AURORA = {
  priceCatch: [ACCENT.orange, ACCENT.violet, ACCENT.indigo, ACCENT.cyan],
  commerce: [ACCENT.green, ACCENT.emerald, ACCENT.cyan, ACCENT.indigo],
};

/* ── 5) Projects: facts that do not change with the language ─────── */
export const PROJECTS = [
  {
    id: "priceCatch",
    accent: ACCENT.orange,
    accentInk: "#C2410C", // the accent as text on light backgrounds
    rgb: "255 138 0",
    icon: "screens/price-catch/icon.webp",
    repo: "https://github.com/AnasMomani-CS/Price-Catch-Application",
    screens: ["signup", "home", "search", "catches", "explore", "dashboard", "products", "status", "architecture"],
    hud: {
      screens: 15, // screen files in lib/ui/screens
      pattern: "Provider · 7 providers · services layer",
      integrations: ["Firebase Auth", "Cloud Firestore", "Geolocator", "Google Sign-In", "Cloudinary", "Local notifications", "Google Maps"],
    },
  },
  {
    id: "commerce",
    accent: ACCENT.green,
    accentInk: "#2E7D32",
    rgb: "76 175 80",
    repo: "https://github.com/AnasMomani-CS/ecommerce_app",
    caseStudy: "https://anasmomani-cs.github.io/ecommerce_brochure/",
    screens: ["welcome", "home", "details", "favorites", "cart", "checkout", "confirmed", "orders", "architecture"],
    hud: {
      screens: 13, // screen classes in lib/features
      pattern: "Feature-first Flutter · layered .NET Core API",
      integrations: [".NET Core REST API", "JWT sign-in", "SQL Server · EF Core", "Google Maps", "Geolocator", "Cloudinary"],
    },
  },
];

/* ── 6) The CV as shown in the preview (mirrors the PDF) ─────────── */
export const CV = {
  name: "Anas Almomani",
  title: "Mobile Application Developer | Flutter & Dart",
  location: "Amman, Jordan",
  sections: [
    {
      id: "summary", title: "Summary",
      paragraphs: ["Mobile Application Developer focused on Flutter and Dart, with practical experience building location-based systems and real-time applications. Recently expanded into backend engineering using .NET Core and C# to design and consume RESTful APIs. Dedicated to clean code, efficient state management, and delivering end-to-end functional solutions without over-engineering."],
    },
    {
      id: "education", title: "Education",
      items: [{ head: "Al-Balqa Applied University", sub: "Bachelor of Computer Science", meta: "2021 – 2025" }],
    },
    {
      id: "skills", title: "Skills",
      rows: [
        ["Languages & Frameworks", "Flutter, Dart, C#, .NET Core, Java, Python."],
        ["Backend & Data", ".NET Core, Firebase (Auth, Firestore), REST APIs, JSON Parsing, SQLite, SQL Server, Provider (State Management)."],
        ["Tools", "Git, GitHub, VS Code, Android Studio, Xcode, Postman, Figma."],
        ["Core Skills", "REST API Integration & Debugging, Dependency Injection, Logging, Exception Handling, Validation, JWT Authentication, UI/UX Prototyping, Search & Sorting Algorithms."],
      ],
    },
    {
      id: "training", title: "Training",
      items: [
        {
          head: "Mobile Application Development | Flutter & Dart", sub: "Cayan Solutions", meta: "June 2026 – September 2026",
          bullets: [
            ["Mobile Frontend Development:", "Designed application prototypes and developed the interactive frontend of an e-commerce mobile application using Flutter and Dart."],
            ["Backend API Development:", "Developed RESTful APIs for the mobile application using C# and .NET Core, applying the Controller-Service pattern, DTOs, and Dependency Injection."],
            ["Frontend–Backend Integration:", "Connected the Flutter frontend to the .NET Core APIs, implementing JSON data parsing, AutoMapper, and structured logging with Serilog."],
          ],
        },
        {
          head: "Mobile Application Development (Flutter & Dart)", sub: "U.S. Embassy Program – Digital Opportunity Trust (DOT) Jordan", meta: "December 2025 – April 2026",
          bullets: [
            ["Cross-Platform App Development:", "Built responsive Flutter applications, integrating REST APIs and Firebase (Auth, Firestore) for real-time data handling."],
            ["Hardware Integration:", "Implemented third-party packages to utilize device features such as Geolocation and Camera in real-world application scenarios."],
          ],
        },
      ],
    },
    {
      id: "projects", title: "Projects",
      items: [
        {
          head: "Price Catch App", sub: "Flutter, Dart, Firebase, Geolocation",
          bullets: [
            ["Geolocation & Custom Algorithms:", "Engineered a proximity-based sorting system to dynamically display the closest and cheapest stores."],
            ["Real-Time Analytics & State Management:", "Built a seller dashboard tracking live conversion rates, utilizing Firebase and efficient state-driven synchronization for store updates."],
          ],
        },
      ],
    },
    {
      id: "certifications", title: "Certifications",
      items: [
        { head: "Python Course – IEEE (IEEE RAS BAU Center)", meta: "07/2025 – 08/2025" },
        { head: "Flutter Course – Hope International Edu", meta: "06/2022 – 07/2022" },
      ],
    },
    {
      id: "languages", title: "Languages",
      rows: [["Arabic", "Native speaker."], ["English", "Intermediate to Upper-Intermediate (spoken & written)."]],
    },
  ],
};
