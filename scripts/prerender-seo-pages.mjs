import fs from "node:fs";
import path from "node:path";

const outputRoot = path.resolve("dist/public");
const baseHtml = fs.readFileSync(path.join(outputRoot, "index.html"), "utf8");

const pages = [
  { slug: "window-cleaning-calgary", title: "Window Cleaning in Calgary | True North", description: "Professional interior and exterior window cleaning for Calgary homes, with clear pricing and careful service.", image: "/assets/home/windows.jpg", alt: "Professional window cleaning at a Calgary home", body: "True North provides interior and exterior window cleaning in Calgary, including glass, frames, sills, and tracks. Request a clear estimate for careful residential or commercial service." },
  { slug: "gutter-cleaning-calgary", title: "Gutter Cleaning in Calgary | True North", description: "Dependable gutter cleaning in Calgary to clear leaves, dirt, and debris and help water move away from your home.", image: "/assets/home/gutters.jpg", alt: "Gutter cleaning service at a Calgary home", body: "True North provides gutter cleaning in Calgary, including debris removal and a downspout flow check. Request a clear estimate for seasonal home maintenance." },
  { slug: "gutter-repair-calgary", title: "Gutter Repairs in Calgary | True North", description: "Calgary gutter repairs for loose sections, leaking joints, sagging gutters, damaged seals, and downspout issues.", image: "/assets/home/gutters.jpg", alt: "Gutter system on a Calgary home needing repair attention", body: "True North provides gutter repairs in Calgary for loose sections, leaking joints, sagging gutters, damaged seals, and downspout issues. Request a custom quote after review." },
  { slug: "screen-cleaning-repair-calgary", title: "Screen Cleaning & Repair in Calgary | True North", description: "Window screen cleaning and repair in Calgary for dusty mesh, tears, holes, and common frame issues.", image: "/assets/home/screens.jpg", alt: "Window screen cleaning and repair in Calgary", body: "True North provides window screen cleaning and repair in Calgary for dusty mesh, tears, holes, and common frame issues. Request an estimate based on your screen count." },
  { slug: "siding-cleaning-calgary", title: "Siding Cleaning in Calgary | True North", description: "Careful siding cleaning in Calgary to remove grime, pollen, and buildup and refresh your home's exterior.", image: "/assets/home/siding.jpg", alt: "Exterior siding cleaning at a Calgary home", body: "True North provides careful siding cleaning in Calgary to remove dirt, pollen, and exterior buildup. Request a clear estimate for your home." },
  { slug: "snow-removal-calgary", title: "Snow Removal in Calgary | True North", description: "Calgary snow removal through The Grinder, with snow-day email offers and monthly service requests for walkways, steps, driveways, and sidewalks.", image: "/assets/home/grinder.jpg", alt: "Snow removal service clearing a Calgary driveway", body: "The Grinder helps Calgary homeowners request snow removal for walkways, steps, driveways, and sidewalks. Sign up once for snow-day email offers or ask about a monthly arrangement." },
];

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${key}["'][^>]*>`, "i");
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
  return html.replace(pattern, tag);
}

for (const page of pages) {
  const canonical = `https://www.truenorthmaintenance.ca/${page.slug}/`;
  const absoluteImage = `https://www.truenorthmaintenance.ca${page.image}`;
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonical}#service`,
    name: page.title.replace(" | True North", ""),
    description: page.description,
    url: canonical,
    image: absoluteImage,
    areaServed: { "@type": "City", name: "Calgary", containedInPlace: { "@type": "AdministrativeArea", name: "Alberta" } },
    provider: { "@type": "HomeAndConstructionBusiness", name: "True North Home Maintenance Services", url: "https://www.truenorthmaintenance.ca/" },
  });
  let html = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  html = replaceMeta(html, "name", "description", page.description);
  html = replaceMeta(html, "name", "keywords", `${page.title.replace(" | True North", "")}, Calgary home maintenance, True North`);
  html = replaceMeta(html, "property", "og:title", page.title);
  html = replaceMeta(html, "property", "og:description", page.description);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "property", "og:image", absoluteImage);
  html = replaceMeta(html, "property", "og:image:alt", page.alt);
  html = replaceMeta(html, "name", "twitter:title", page.title);
  html = replaceMeta(html, "name", "twitter:description", page.description);
  html = replaceMeta(html, "name", "twitter:image", absoluteImage);
  html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${canonical}" />`);
  html = html.replace(/<script type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i, `<script type="application/ld+json">${schema}</script>`);
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, `<noscript><main><h1>${escapeHtml(page.title.replace(" | True North", ""))}</h1><p>${escapeHtml(page.body)}</p><p><a href="/">Back to True North Home Maintenance Services</a> · <a href="tel:5879668739">587-966-8739</a></p></main></noscript>`);
  const directory = path.join(outputRoot, page.slug);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, "index.html"), html);
}

console.log(`Prerendered ${pages.length} Calgary service SEO pages.`);
