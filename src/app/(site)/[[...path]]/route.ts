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
  logo: `${siteConfig.url}/brand/icon-512.png`,
  image: `${siteConfig.url}/images/share.jpg`,
  email: siteConfig.email,
  telephone: [siteConfig.phoneE164, siteConfig.phone2E164],
  founder: { "@type": "Person", name: siteConfig.ownerName },
  areaServed: "Worldwide",
  sameAs: siteConfig.socials.map((social) => social.href),
};

const FONT =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400&family=Instrument+Serif:ital@1&family=Jost:wght@300;400;500&display=swap";

/** The Buzz logo: the B cut by a Z is the first letter of the name. Same drawing as web/src/mark.js. */
const LOGO =
  '<svg class="lk" viewBox="0 0 293.3 102.5" fill="currentColor" aria-hidden="true"><path d="M0 0H39C55 0 65 10 65 25C65 36 60 44.5 52 48.5C62.22 52.21 68.98 59.81 69.89 70.50H25.95L54.45 21.5H0ZM0 29.5H40.54L12.04 78.5H69.54C67.21 92.13 56.07 100.00 41.00 100.00H0ZM128.06 68.1V24.94H148.82V100H128.86V86.36H128.06Q125.53 92.91 119.67 96.96Q113.81 101.01 105.36 100.94Q97.83 100.94 92.11 97.56Q86.39 94.19 83.19 87.85Q79.99 81.52 79.99 72.77V24.94H100.75V69.12Q100.75 75.67 104.3 79.54Q107.86 83.42 113.8 83.35Q117.53 83.35 120.77 81.63Q124 79.91 126.03 76.51Q128.06 73.1 128.06 68.1ZM157.21 100V87.57L193.89 42.13V41.56H158.39V24.94H218.9V38.55L184.47 82.81V83.38H220.16V100ZM227.89 100V87.57L264.58 42.13V41.56H229.07V24.94H289.58V38.55L255.15 82.81V83.38H290.84V100Z"/></svg>';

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
  }<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/brand/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/brand/icon-180.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${FONT}">${films}<link rel="stylesheet" href="/s/site.css?v=${site.v}"><noscript><style>.end .fc,.end .still{opacity:1!important}</style></noscript>${
    path === "/"
      ? `<script type="application/ld+json">${JSON.stringify(business).replace(/</g, "\\u003c")}</script>`
      : ""
  }<script src="/s/site.js?v=${site.v}" defer></script></head><body><header id="top"><a class="logo" href="/" aria-label="Buzz Studio, home">${LOGO}</a><nav id="nav" aria-label="Main">${site.nav}</nav><button id="ask-ai" aria-label="Chat with the studio" aria-expanded="false">${CHAT_ICON}</button><button id="menu" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></header><main id="app">${page.body}</main><div id="box" hidden></div></body></html>`;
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
