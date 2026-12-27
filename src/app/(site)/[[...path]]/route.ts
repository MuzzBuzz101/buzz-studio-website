import { siteConfig } from "@/data/site";
import site from "@/generated/pages.json";

/**
 * The public website. Every page is written in advance by web/build.mjs, so
 * visitors and Google get finished pages; public/s/site.js then adds the films,
 * the movement and the page changes. The admin (/admin) is separate React.
 */
export const dynamic = "force-static";

interface SitePage {
  title: string;
  description: string;
  image: string;
  film: string;
  body: string;
}

const pages = site.pages as Record<string, SitePage>;

export function generateStaticParams() {
  return Object.keys(pages)
    .filter((path) => path.startsWith("/"))
    .map((path) => ({ path: path.split("/").filter(Boolean) }));
}

const esc = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Tells Google what the business is and how to reach it. */
const business = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.fullName,
  description: siteConfig.description,
  url: siteConfig.url,
  image: `${siteConfig.url}/images/share.jpg`,
  email: siteConfig.email,
  telephone: [siteConfig.phoneE164, siteConfig.phone2E164],
  founder: { "@type": "Person", name: siteConfig.ownerName },
  areaServed: "Worldwide",
  sameAs: siteConfig.socials.map((social) => social.href),
};

const FONT =
  "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap";

const CHAT_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-4.500 4v-4H4z"/><path d="M8 9.300h8M8 12.300h5"/></svg>';

function render(path: string, page: SitePage, found: boolean) {
  const address = siteConfig.url + (path === "/" ? "" : path);
  const films = page.film
    ? `<link rel="preload" as="image" href="/s/full/${page.film}.jpg" media="(min-aspect-ratio: 1/1)" fetchpriority="high"><link rel="preload" as="image" href="/s/full/${page.film}-t.jpg" media="(max-aspect-ratio: 1/1)" fetchpriority="high">`
    : "";

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(page.title)}</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0e101b">${
    found
      ? `<meta name="description" content="${esc(page.description)}"><meta name="robots" content="index, follow"><link rel="canonical" href="${address}"><meta property="og:type" content="website"><meta property="og:site_name" content="${siteConfig.fullName}"><meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:url" content="${address}"><meta property="og:image" content="${siteConfig.url}${page.image}"><meta name="twitter:card" content="summary_large_image">`
      : `<meta name="robots" content="noindex">`
  }<link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${FONT}">${films}<link rel="stylesheet" href="/s/site.css?v=${site.v}"><noscript><style>.end .fc,.end .still{opacity:1!important}</style></noscript>${
    path === "/"
      ? `<script type="application/ld+json">${JSON.stringify(business).replace(/</g, "\\u003c")}</script>`
      : ""
  }<script src="/s/site.js?v=${site.v}" defer></script></head><body><header id="top"><a class="logo" href="/" aria-label="Buzz Studio, home">BUZZ</a><nav id="nav" aria-label="Main">${site.nav}</nav><button id="ask-ai" aria-label="Chat with the studio" aria-expanded="false">${CHAT_ICON}</button><button id="menu" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></header><main id="app">${page.body}</main><div id="box" hidden></div></body></html>`;
}

export function GET(
  _request: Request,
  { params }: { params: { path?: string[] } }
) {
  const path = `/${(params.path ?? []).join("/")}`;
  const page = pages[path];
  const found = path.startsWith("/") && Boolean(page);

  return new Response(render(path, page ?? pages.lost, found), {
    status: found ? 200 : 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
