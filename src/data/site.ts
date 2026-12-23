import { InquiryType } from "@/types";

export const siteConfig = {
  name: "BUZZ",
  fullName: "Buzz Studio",
  ownerName: "Syed Muzammil Shah Kazmi",
  role: "Creative Producer | Multimedia Content Creator & Editor",
  heroTitle: "Cinematic video for restaurants and brands",
  heroSubtitle:
    "Food and drink, music videos, real estate, fashion and events. Filmed, edited and color graded by one studio.",
  tagline: "Video Production & Photography",
  description:
    "Buzz Studio is a video production and photography studio working with clients worldwide. Cinematic films, reels and photos for restaurants, cafés, real estate, fashion, music and events.",
  /** The live address. The non-www domain redirects here. */
  url: "https://www.buzzstudiosai.com",
  email: "shahkazim2016@gmail.com",
  phone: "+90 539 138 73 74",
  /** E.164 digits for tel/sms links (no spaces). */
  phoneE164: "+905391387374",
  /** Texts go to the second number; the first one is WhatsApp only. */
  sms: "sms:+923199423530",
  whatsapp: "https://wa.me/905391387374",
  /** Second number, also on WhatsApp. */
  phone2: "+92 319 9423530",
  phone2E164: "+923199423530",
  whatsapp2: "https://wa.me/923199423530",
  /** Shown where a place would go. The studio works internationally: no country. */
  location: "Working worldwide",
  socials: [
    { label: "Instagram", href: "https://instagram.com/buzz_studio101" },
    { label: "LinkedIn", href: "https://linkedin.com/in/syed-muzammil-shah-kazmi" },
  ],
};

/**
 * Silent hero loop, cut from the 4K masters. `wide` is 2560x1440 for landscape
 * screens, `tall` is 1080x1920 and framed shot by shot for phones.
 */
export const heroMedia = {
  wide: { video: "/videos/hero/wide.mp4", poster: "/images/hero/wide.jpg" },
  tall: { video: "/videos/hero/tall.mp4", poster: "/images/hero/tall.jpg" },
};

export const navLinks = [
  { label: "Work", href: "/#work" },
  { label: "Films & Photos", href: "/#motion-stills" },
  { label: "Pipeline", href: "/#pipeline" },
  { label: "About", href: "/#about" },
  { label: "Proposal", href: "/#proposal" },
  { label: "Retainer", href: "/#retainer" },
  { label: "Contact", href: "/#contact" },
];

export const inquiryTypes: InquiryType[] = [
  "Food & Beverage",
  "Music Video",
  "Real Estate",
  "Fashion",
  "Cinematic",
  "Events & Portraits",
  "Post-Production",
  "Photography",
  "Other",
];
