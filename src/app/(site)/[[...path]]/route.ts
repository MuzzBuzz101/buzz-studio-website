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
  "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap";

/** The Buzz logo: the B cut by a Z, with the name. Same drawing as web/src/mark.js. */
const LOGO =
  '<svg class="lk" viewBox="0 0 296.3 100" fill="currentColor" aria-hidden="true"><path d="M0 0H39C55 0 65 10 65 25C65 36 60 44.5 52 48.5C62.22 52.21 68.98 59.81 69.89 70.50H25.95L54.45 21.5H0ZM0 29.5H40.54L12.04 78.5H69.54C67.21 92.13 56.07 100.00 41.00 100.00H0ZM101.96 84.19V15.81H128.19Q135.58 15.81 140.49 18.12Q145.4 20.44 147.85 24.45Q150.3 28.46 150.3 33.54Q150.3 37.69 148.7 40.66Q147.1 43.63 144.4 45.47Q141.71 47.31 138.35 48.12V48.8Q142.01 48.96 145.35 50.99Q148.69 53.02 150.83 56.69Q152.96 60.36 152.96 65.54Q152.96 70.87 150.4 75.08Q147.84 79.3 142.67 81.75Q137.51 84.19 129.66 84.19ZM114.33 73.88H127.68Q134.41 73.88 137.4 71.26Q140.4 68.64 140.4 64.59Q140.4 61.52 138.9 59.09Q137.4 56.66 134.63 55.23Q131.86 53.81 128.06 53.81H114.33ZM114.33 44.92H126.63Q129.84 44.92 132.4 43.73Q134.96 42.53 136.44 40.34Q137.92 38.15 137.92 35.16Q137.92 31.21 135.14 28.63Q132.36 26.05 126.91 26.05H114.33ZM188.67 62.68V32.88H200.73V84.19H189.04V75.07H188.49Q186.73 79.36 182.79 82.12Q178.86 84.88 173.07 84.84Q168.03 84.84 164.18 82.6Q160.33 80.37 158.16 76.04Q155.99 71.72 155.99 65.54V32.88H168.05V63.72Q168.05 68.56 170.74 71.44Q173.42 74.33 177.77 74.28Q180.45 74.28 182.94 73Q185.43 71.72 187.05 69.13Q188.67 66.55 188.67 62.68ZM205.23 84.19V76.54L231.65 43.34V42.9H206.07V32.88H246.41V41.2L221.29 73.73V74.17H247.29V84.19ZM250.76 84.19V76.54L277.18 43.34V42.9H251.61V32.88H291.94V41.2L266.83 73.73V74.17H292.82V84.19Z"/></svg>';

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
