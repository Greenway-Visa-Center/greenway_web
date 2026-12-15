import type { Metadata } from "next";
import { LegalPage } from "@/components/content/legal-page";
import { getContact } from "@/lib/settings";
import { getSystemSettings } from "@/lib/system";
import { LEGAL_UPDATED } from "@/lib/legal";
import type { ContactInfo } from "@/lib/settings/schema";
import type { Block } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Greenway Visa Center collects, uses and protects the personal information you share with us.",
  alternates: { canonical: "/privacy" },
};

// Review with a legal adviser (including against Sri Lanka’s Personal Data Protection Act No. 9 of 2022) before launch.
// The retention period comes from Admin → System, so the policy always matches what the daily clean-up does.
const buildBlocks = (contact: ContactInfo, retentionYears: number): Block[] => [
  { type: "h2", text: "Who we are" },
  {
    type: "p",
    text: `${contact.name} (“we”, “us”) is a visa and study-abroad consultancy at ${contact.address}, Sri Lanka, and part of Greenway Group. This policy explains how we handle personal information collected through this website and when you contact us.`,
  },
  { type: "h2", text: "Information we collect" },
  { type: "p", text: "We only collect information you choose to give us, for example when you:" },
  {
    type: "ul",
    items: [
      "Send an enquiry through our contact form: your name, phone or WhatsApp number, email address (optional), the service you are interested in, your preferred contact method and your message.",
      "Use the free eligibility check: your answers, which depend on your goal (for example the country you’re interested in; for study, your age range, education, English test and budget range; for travel or visiting family, who is travelling, when, and whether you have travelled before), and your contact details.",
      "Subscribe to visa updates: your email address.",
      "Call, message or visit us: the details you share during the conversation.",
    ],
  },
  { type: "p", text: "Please do not send passport scans, bank statements or other sensitive documents through the website forms. We will ask for these securely when they are needed." },
  { type: "h2", text: "How we use your information" },
  {
    type: "ul",
    items: [
      "To reply to your enquiry and give you advice about your options.",
      "To arrange consultations, IELTS classes and follow-up calls.",
      "To prepare and submit applications — only after you have asked us to act for you.",
      "To send visa updates by email, if you subscribed. You can unsubscribe at any time.",
      "To keep records required for our business and to improve our services.",
    ],
  },
  { type: "p", text: "We do not sell your personal information, and we do not use it for unrelated marketing." },
  { type: "h2", text: "Sharing your information" },
  {
    type: "p",
    text: "We only share your information when it is needed to provide the service you asked for — for example with universities, schools, IELTS test centres or visa authorities when we submit an application on your behalf — or when the law requires it. Our website and email providers process data for us under confidentiality obligations.",
  },
  { type: "h2", text: "How long we keep it" },
  {
    type: "ul",
    items: [
      `Enquiries: until we have finished helping you, then up to ${retentionYears} ${retentionYears === 1 ? "year" : "years"} after your enquiry is closed, after which they are deleted automatically. An enquiry that was never closed is deleted automatically after ${retentionYears * 2} years with no activity.`,
      "Spam protection: we briefly keep a one-way scrambled (hashed) version of your internet address to limit repeated form submissions. It cannot be turned back into your address and is deleted after one day.",
      "Newsletter: until you unsubscribe. Sign-ups that are never confirmed are deleted after 30 days, and unsubscribed addresses after 1 year.",
      "Where the law requires us to keep records for longer (for example for accounting), we keep only what is required.",
    ],
  },
  { type: "h2", text: "Where your information is stored" },
  {
    type: "p",
    text: "Our website and database are hosted by trusted service providers. Our database, which holds your enquiries, is stored in the United States. The providers that process information for us are: Netlify (website hosting: pages are delivered from its global network, and forms and the staff console are processed in the United States), Neon (database, United States), Google (our business email, Google Workspace, which sends and stores our emails, including email addresses and message content, on its servers outside Sri Lanka) and Cloudflare (protecting our forms from automated spam, on its global network). This means some information may be processed outside Sri Lanka. Each provider may only use your information to provide their service to us.",
  },
  { type: "h2", text: "Keeping your information safe" },
  { type: "p", text: "We use reasonable technical and organisational measures to protect your information, including secure (HTTPS) connections, staff accounts protected by two-factor authentication, and access limited to the staff who need it. No method of transmission over the internet is completely secure, so please contact us if you have any concerns." },
  { type: "h2", text: "Cookies and third-party services" },
  {
    type: "p",
    text: "This website does not use advertising or tracking cookies. Our forms use Cloudflare Turnstile, a privacy-friendly security check that helps us block spam. Some pages include a Google Maps map, and links to WhatsApp, Facebook, Instagram and TikTok; those services may set their own cookies under their own privacy policies when you use them.",
  },
  { type: "h2", text: "Your rights" },
  { type: "p", text: "You can ask us to:" },
  { type: "ul", items: ["Tell you what personal information we hold about you", "Correct information that is wrong or out of date", "Delete your information, where we are not required to keep it", "Stop sending you visa updates"] },
  { type: "p", text: `To make a request, email ${contact.email} or call ${contact.phoneDisplay}. We may need to confirm your identity first.` },
  { type: "h2", text: "Changes to this policy" },
  { type: "p", text: "We may update this policy from time to time. The “last updated” date at the top shows when it last changed." },
  { type: "h2", text: "Contact us" },
  { type: "p", text: `${contact.name}, ${contact.address}. Phone ${contact.phoneDisplay} · Email ${contact.email}. Office hours ${contact.hours}.` },
];

export default async function PrivacyPage() {
  const [contact, system] = await Promise.all([getContact(), getSystemSettings()]);
  const blocks = buildBlocks(contact, system.retentionYears);
  return (
    <LegalPage
      breadcrumb="Privacy Policy"
      title="Privacy Policy"
      lead="How we collect, use and protect the information you share with us."
      updated={LEGAL_UPDATED.privacy}
      blocks={blocks}
    />
  );
}
