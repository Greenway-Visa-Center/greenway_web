// Site-wide content. Values in [BRACKETS] are placeholders to replace with real copy.

import { isDemo } from "@/lib/demo";

/**
 * Public site address — used for canonical URLs, sitemap and structured data.
 * The demo (DEMO_MODE=1) uses its own address from APP_URL instead; the real site always uses the domain.
 */
export const SITE_URL = (
  (isDemo() && process.env.APP_URL) ||
  "https://greenwayvisacenter.lk"
).replace(/\/$/, "");

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Services", mega: "services" },
  { label: "Destinations", mega: "destinations" },
  { label: "IELTS", href: "/#ielts" },
  { label: "About", href: "/about" },
  { label: "Our Group", href: "/group" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const serviceGroups = [
  {
    title: "Study Abroad",
    href: "/services#study",
    items: [
      {
        title: "Student Visa",
        desc: "Universities & colleges",
        href: "/services/student-visa",
      },
      // desc is replaced with the live batch status (ieltsMenuLabel) where IELTS data is available
      {
        title: "IELTS Preparation",
        desc: "Classes & mock tests",
        href: "/services/ielts-preparation",
      },
      {
        title: "Study destinations",
        desc: "Japan, Korea, UK & more",
        // The top of the Destinations page; its "Study" / "Tourist" buttons jump to each list
        href: "/destinations",
      },
    ],
  },
  {
    title: "Travel & Visit",
    href: "/services#travel",
    items: [
      {
        title: "Tourist Visa",
        desc: "Holidays in 11 countries",
        href: "/services/tourist-visa",
      },
      {
        title: "Visitor Visa",
        desc: "See family overseas",
        href: "/services/visitor-visa",
      },
      {
        title: "Tourist destinations",
        desc: "Dubai, Thailand & more",
        href: "/destinations",
      },
    ],
  },
  {
    title: "Support Services",
    href: "/services#support",
    items: [
      {
        title: "Admission assistance",
        desc: "Course & offer letters",
        href: "/services/support-services#admission-assistance",
      },
      {
        title: "Scholarship guidance",
        desc: "Funding options",
        href: "/services/support-services#scholarship-guidance",
      },
      {
        title: "Interview preparation",
        desc: "Mock interviews",
        href: "/services/support-services#interview-preparation",
      },
      {
        title: "Pre-departure & arrival",
        desc: "Briefing and settling in",
        href: "/services/support-services#pre-departure-and-arrival",
      },
    ],
  },
] as const;

import type { StaticImageData } from "next/image";
import japanImage from "@/public/images/destinations/japan-mt-fuji.jpg";
import ukImage from "@/public/images/destinations/uk-london-campus.jpg";
import swedenImage from "@/public/images/destinations/sweden-stockholm.jpg";
import canadaImage from "@/public/images/destinations/canada-toronto-university.jpg";
import irelandImage from "@/public/images/destinations/ireland-trinity-college.jpg";
import australiaImage from "@/public/images/destinations/Australia-Vienna.jpg";
import chinaImage from "@/public/images/destinations/China-Great-Wall.jpg";
import dubaiImage from "@/public/images/destinations/Dubai-Skyline.jpg";
import EgyptImage from "@/public/images/destinations/Egypt-Pyramids.jpg";
import indiaImage from "@/public/images/destinations/India-Taj-Mahal.jpg";
import malaysiaImage from "@/public/images/destinations/Malaysia-Kuala-Lumpur.jpg";
import phillippineImage from "@/public/images/destinations/Phillippines-Islands.jpg";
import southKoreaImage from "@/public/images/destinations/Seoul-South-Korea.jpg";
import thailandImage from "@/public/images/destinations/Thailand-Bangkok-Temple.jpg";
import turkeyImage from "@/public/images/destinations/Turkey-Istanbul-Mosque.jpg";
import vietnamImage from "@/public/images/destinations/Vietnam-Ha-Long.jpg";

/** "student" = we handle student visas there; "tourist" = tourist visas. */
export type VisaKind = "student" | "tourist";

export type Destination = {
  /** URL segment: /destinations/[slug] */
  slug: string;
  name: string;
  code: string;
  short: string;
  long: string;
  /** Photo description — shown on the placeholder until `image` is set. */
  photo: string;
  visas: VisaKind[];
  /** `position` is the CSS object-position that keeps the landmark in the 16:10 crop. */
  image?: { src: StaticImageData; position: string };
};

// Study destinations first, then tourist-only ones. Japan and South Korea offer both.
export const destinations: Destination[] = [
  {
    slug: "japan",
    name: "Japan",
    code: "JP",
    short: "Study · Travel",
    long: "Universities, language schools & holidays",
    photo: "Tokyo skyline with Mt Fuji",
    visas: ["student", "tourist"],
    image: { src: japanImage, position: "center 38%" },
  },
  {
    slug: "south-korea",
    name: "South Korea",
    code: "KR",
    short: "Study · Travel",
    long: "Universities, Korean language & holidays",
    photo: "Seoul palace and city skyline",
    visas: ["student", "tourist"],
    image: { src: southKoreaImage, position: "center 50%" },
  },
  {
    slug: "united-kingdom",
    name: "United Kingdom",
    code: "UK",
    short: "1-year master’s",
    long: "1-year master’s options",
    photo: "London campus quad",
    visas: ["student"],
    image: { src: ukImage, position: "center 38%" },
  },
  {
    slug: "ireland",
    name: "Ireland",
    code: "IE",
    short: "Tech hub",
    long: "Tech & pharma hub",
    photo: "Dublin Trinity College",
    visas: ["student"],
    image: { src: irelandImage, position: "center" },
  },
  {
    slug: "austria",
    name: "Austria",
    code: "AT",
    short: "Study in Europe",
    long: "Study in the heart of Europe",
    photo: "Vienna old town",
    visas: ["student"],
    image: { src: australiaImage, position: "center" },
  },
  {
    slug: "canada",
    name: "Canada",
    code: "CA",
    short: "Colleges & universities",
    long: "Colleges, universities & co-op",
    photo: "Toronto university",
    visas: ["student"],
    image: { src: canadaImage, position: "center 42%" },
  },
  {
    slug: "sweden",
    name: "Sweden",
    code: "SE",
    short: "Innovation",
    long: "Innovation-led programmes",
    photo: "Stockholm old town",
    visas: ["student"],
    image: { src: swedenImage, position: "center 30%" },
  },
  {
    slug: "dubai",
    name: "Dubai (UAE)",
    code: "AE",
    short: "Tourist visa",
    long: "Shopping, desert & city breaks",
    photo: "Dubai skyline at dusk",
    visas: ["tourist"],
    image: { src: dubaiImage, position: "center 45%" },
  },
  {
    slug: "malaysia",
    name: "Malaysia",
    code: "MY",
    short: "Tourist visa",
    long: "Kuala Lumpur, islands & food",
    photo: "Kuala Lumpur towers",
    visas: ["tourist"],
    image: { src: malaysiaImage, position: "center 60%" },
  },
  {
    slug: "india",
    name: "India",
    code: "IN",
    short: "Tourist visa",
    long: "Pilgrimage, heritage & family trips",
    photo: "Taj Mahal at sunrise",
    visas: ["tourist"],
    image: { src: indiaImage, position: "center 20%" },
  },
  {
    slug: "vietnam",
    name: "Vietnam",
    code: "VN",
    short: "Tourist visa",
    long: "Ha Long Bay, cities & cuisine",
    photo: "Ha Long Bay",
    visas: ["tourist"],
    image: { src: vietnamImage, position: "center 40%" },
  },
  {
    slug: "china",
    name: "China",
    code: "CN",
    short: "Tourist visa",
    long: "Great Wall, cities & trade fairs",
    photo: "Great Wall of China",
    visas: ["tourist"],
    image: { src: chinaImage, position: "center 20%" },
  },
  {
    slug: "thailand",
    name: "Thailand",
    code: "TH",
    short: "Tourist visa",
    long: "Beaches, temples & Bangkok",
    photo: "Bangkok temple by the river",
    visas: ["tourist"],
    image: { src: thailandImage, position: "center 40%" },
  },
  {
    slug: "turkey",
    name: "Turkey",
    code: "TR",
    short: "Tourist visa",
    long: "Istanbul & Cappadocia",
    photo: "Istanbul mosques at sunset",
    visas: ["tourist"],
    image: { src: turkeyImage, position: "center 50%" },
  },
  {
    slug: "egypt",
    name: "Egypt",
    code: "EG",
    short: "Tourist visa",
    long: "Pyramids & Nile cruises",
    photo: "Pyramids of Giza",
    visas: ["tourist"],
    image: { src: EgyptImage, position: "center 20%" },
  },
  {
    slug: "philippines",
    name: "Philippines",
    code: "PH",
    short: "Tourist visa",
    long: "Islands & beaches",
    photo: "Palawan island beach",
    visas: ["tourist"],
    image: { src: phillippineImage, position: "center 35%" },
  },
];

export const studyDestinations = destinations.filter((d) =>
  d.visas.includes("student"),
);
export const touristDestinations = destinations.filter((d) =>
  d.visas.includes("tourist"),
);

/**
 * View-transition name shared by a destination's card photo and its page's header photo, so the browser
 * morphs one into the other on navigation (React <ViewTransition>). A name may appear only once per page,
 * so a destination listed twice on one page (Japan, South Korea on /destinations) is named only once.
 */
export const destinationPhotoName = (slug: string) => `dest-photo-${slug}`;

export const quickPaths = [
  {
    n: "01",
    title: "Study abroad",
    sub: "Student visa",
    href: "/eligibility?goal=study",
  },
  {
    n: "02",
    title: "Go on holiday",
    sub: "Tourist visa",
    href: "/eligibility?goal=travel",
  },
  {
    n: "03",
    title: "Visit family",
    sub: "Visitor visa",
    href: "/eligibility?goal=visit",
  },
  {
    n: "04",
    title: "Explore destinations",
    sub: "Study & travel",
    href: "/destinations",
  },
  // sub is replaced with the live batch status on the home page (ieltsMenuLabel)
  {
    n: "05",
    title: "Prepare for IELTS",
    sub: "Classes & mock tests",
    href: "/services/ielts-preparation",
  },
] as const;

export const visaCategories = [
  {
    title: "Student Visa",
    desc: "From university choice to visa grant, step by step.",
    icon: "graduation",
    href: "/services/student-visa",
  },
  {
    title: "Tourist Visa",
    desc: "Holidays in Dubai, Thailand, Japan and many more countries.",
    icon: "plane",
    href: "/services/tourist-visa",
  },
  {
    title: "Visitor Visa",
    desc: "Visit family or friends overseas, with documents done right.",
    icon: "family",
    href: "/services/visitor-visa",
  },
  {
    title: "IELTS Preparation",
    desc: "Small classes, mock exams and expert trainers.",
    icon: "book",
    href: "/services/ielts-preparation",
  },
  {
    title: "Support Services",
    desc: "Admissions, scholarships, interviews and arrival help.",
    icon: "compass",
    href: "/services/support-services",
  },
] as const;

export const steps = [
  { title: "Free consultation", desc: "Tell us your goals. We listen first." },
  {
    title: "Eligibility & planning",
    desc: "Courses, countries and a realistic plan.",
  },
  {
    title: "Documents & application",
    desc: "We prepare and review every document.",
  },
  {
    title: "Visa appointment & interview prep",
    desc: "Booking help and mock interviews.",
  },
  {
    title: "Pre-departure & arrival",
    desc: "Briefing before you fly, support when you land.",
  },
] as const;

/** Journey shown on tourist-visa pages. */
export const travelSteps = [
  {
    title: "Free consultation",
    desc: "Tell us where and when you want to travel.",
  },
  {
    title: "Your document checklist",
    desc: "A clear list for your country and situation.",
  },
  {
    title: "Application review",
    desc: "We check every form and document before you submit.",
  },
  {
    title: "Appointments & submission",
    desc: "Help with visa centre or online submission.",
  },
  { title: "Ready to fly", desc: "Travel tips and what to carry on the day." },
] as const;

export const whyUs = [
  // "{years}" is replaced with the figure from Admin → Site settings → Key figures
  {
    title: "{years}+ years of Greenway Group heritage",
    desc: "The newest company in a group families have trusted for generations.",
  },
  {
    title: "Transparent process",
    desc: "Clear steps, clear fees, and honest advice about your chances.",
  },
  {
    title: "End-to-end support",
    desc: "From the first chat to settling in after you arrive.",
  },
  {
    title: "Scholarship guidance",
    desc: "We help you find funding and write strong applications.",
  },
  {
    title: "Interview preparation",
    desc: "Practice sessions so you walk in confident.",
  },
] as const;

export const ieltsModules = [
  { title: "Listening", desc: "Accent practice & timed tasks" },
  { title: "Reading", desc: "Skimming, scanning, question types" },
  { title: "Writing", desc: "Task 1 & 2 with marked feedback" },
  { title: "Speaking", desc: "One-to-one mock interviews" },
] as const;

export const faqs = [
  {
    q: "Are consultations really free?",
    a: "Yes. Every consultation in our Kurunegala office or online is free and carries no obligation, not just the first one.",
  },
  {
    q: "Which countries can you help me study in?",
    a: "Japan, South Korea, the United Kingdom, Ireland, Austria, Canada and Sweden.",
  },
  {
    q: "Which countries do you handle tourist visas for?",
    a: "Dubai (UAE), Malaysia, India, Vietnam, China, Japan, Thailand, Turkey, Egypt, South Korea and the Philippines.",
  },
  {
    q: "Do I need IELTS to apply for a student visa?",
    a: "Most destinations ask for an English test core. Requirements differ by country and course; we will tell you exactly what applies to you.",
  },
  {
    q: "How long does a visa application take?",
    a: "It depends on the visa and the country. We give you a realistic timeline at your consultation.",
  },
  {
    q: "Can you help my parents visit me while I study abroad?",
    a: "Yes. We prepare visitor visa applications for parents and relatives, including invitation and financial documents.",
  },
  {
    q: "Can you help with scholarships?",
    a: "Yes. We help you find scholarships that match your profile and prepare strong applications.",
  },
  {
    q: "Do you offer online consultations?",
    a: "Yes. Book an online session and talk to a consultant from home.",
  },
] as const;

export const enquiryServices = [
  "Student Visa",
  "Tourist Visa",
  "Visitor Visa",
  "IELTS Preparation",
] as const;

export const contactMethods = ["WhatsApp", "Phone call", "Email"] as const;
