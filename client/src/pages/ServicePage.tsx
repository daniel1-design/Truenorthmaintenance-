import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, Phone } from "lucide-react";
import { useEffect } from "react";
import { Link } from "wouter";

type ServicePageData = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  intro: string;
  image: string;
  alt: string;
  eyebrow: string;
  benefits: string[];
  goodFor: string;
  process: string[];
  guide: string;
};

export const servicePages: ServicePageData[] = [
  {
    slug: "window-cleaning-calgary",
    title: "Window Cleaning in Calgary",
    shortTitle: "Window Cleaning",
    description: "Professional interior and exterior window cleaning for Calgary homes, with clear pricing and careful service.",
    intro: "Bring more light into your home with streak-free window cleaning from a local True North team. We clean the glass, frames, sills, and tracks so the whole window looks cared for.",
    image: "/assets/home/windows.jpg",
    alt: "Professional window cleaning at a Calgary home",
    eyebrow: "Crystal clear, inside and out",
    benefits: ["Interior and exterior glass", "Frames, sills, and tracks", "Residential and commercial service", "A clear estimate before work begins"],
    goodFor: "Calgary homeowners preparing for spring, listing a home, finishing renovations, or keeping up with seasonal maintenance.",
    process: ["Tell us about the property and approximate window count.", "True North reviews the scope and confirms the estimate.", "We arrive prepared and leave the glass bright and streak-free."],
    guide: "Clean glass changes the whole room. More light comes through, the haze is gone, and the view feels new again.",
  },
  {
    slug: "gutter-cleaning-calgary",
    title: "Gutter Cleaning in Calgary",
    shortTitle: "Gutter Cleaning",
    description: "Dependable gutter cleaning in Calgary to clear leaves, dirt, and debris and help water move away from your home.",
    intro: "Blocked gutters can send water toward the roof, siding, and foundation. True North clears the debris, checks the flow, and gives you a straightforward estimate before the work starts.",
    image: "/assets/home/gutters.jpg",
    alt: "Gutter cleaning service at a Calgary home",
    eyebrow: "Protection from the top down",
    benefits: ["Full gutter debris removal", "Downspout flow check", "Seasonal maintenance", "Level-based estimate options"],
    goodFor: "Calgary homes with mature trees, visible gutter buildup, slow drainage, or a seasonal cleaning schedule.",
    process: ["We review the home, access, and approximate levels.", "You receive a clear estimate and service scope.", "We remove debris and check that water can move through the system."],
    guide: "When rain arrives, water has somewhere to go. Clean gutters help move it away from your roof, siding, and foundation.",
  },
  {
    slug: "gutter-repair-calgary",
    title: "Gutter Repairs in Calgary",
    shortTitle: "Gutter Repairs",
    description: "Calgary gutter repairs for loose sections, leaking joints, sagging gutters, damaged seals, and downspout issues.",
    intro: "A small gutter problem can become a bigger water problem. True North helps identify the weak point and provides a repair-focused recommendation before work begins.",
    image: "/assets/home/gutters.jpg",
    alt: "Gutter system on a Calgary home needing repair attention",
    eyebrow: "Keep water flowing properly",
    benefits: ["Loose gutter and bracket repairs", "Leaking joint resealing", "Downspout adjustments", "Custom quote after review"],
    goodFor: "Calgary homeowners noticing drips, sagging sections, separated joints, overflowing corners, or downspouts that are not directing water well.",
    process: ["Send us the address and a description of the issue.", "We review the repair scope and confirm what needs attention.", "You receive a custom quote before approving the repair."],
    guide: "A loose section may be quiet today, but the next storm knows where it leaks. We address the weak point before it spreads.",
  },
  {
    slug: "screen-cleaning-repair-calgary",
    title: "Screen Cleaning & Repair in Calgary",
    shortTitle: "Screen Cleaning & Repair",
    description: "Window screen cleaning and repair in Calgary for dusty mesh, tears, holes, and common frame issues.",
    intro: "Fresh air should come through a clean, intact screen. True North deep-cleans dusty screens and helps repair common mesh and frame problems so your windows look sharp and work properly.",
    image: "/assets/home/screens.jpg",
    alt: "Window screen cleaning and repair in Calgary",
    eyebrow: "Fresh air, better screens",
    benefits: ["Screen washing", "Mesh repair and replacement", "Common frame issue review", "$15 per screen estimate"],
    goodFor: "Calgary homes with dusty screens, small tears, bent frames, or screens that have been stored through the winter.",
    process: ["Tell us approximately how many screens need attention.", "We confirm the screen cleaning or repair scope.", "We clean, repair, or recommend replacement where needed."],
    guide: "Open the window and let fresh air in—not dust, torn mesh, or the bugs that turn a calm evening into a battle.",
  },
  {
    slug: "siding-cleaning-calgary",
    title: "Siding Cleaning in Calgary",
    shortTitle: "Siding Cleaning",
    description: "Careful siding cleaning in Calgary to remove grime, pollen, and buildup and refresh your home's exterior.",
    intro: "Your siding sets the tone for the whole property. True North uses a careful exterior clean to lift away buildup and improve curb appeal without treating the home harshly.",
    image: "/assets/home/siding.jpg",
    alt: "Exterior siding cleaning at a Calgary home",
    eyebrow: "A better first impression",
    benefits: ["Gentle exterior washing", "Dirt and pollen removal", "Safe approach for common siding", "Level-based estimate options"],
    goodFor: "Calgary homes with visible dust, pollen, grime, or seasonal buildup on siding, trim, and exterior surfaces.",
    process: ["We review the siding type and exterior access.", "You receive a clear estimate and service plan.", "We refresh the exterior with a careful, even clean."],
    guide: "You pull into the driveway and notice the home again. The buildup is gone, and the outside looks cared for.",
  },
  {
    slug: "snow-removal-calgary",
    title: "Snow Removal in Calgary",
    shortTitle: "The Grinder Snow Removal",
    description: "Calgary snow removal through The Grinder, with snow-day email offers and monthly service requests for walkways, steps, driveways, and sidewalks.",
    intro: "Sign up your Calgary home once and receive an email when a snow-day run is available. Choose whether you want service that day, or ask True North about a monthly snow-clearing arrangement.",
    image: "/assets/home/grinder.jpg",
    alt: "Snow removal service clearing a Calgary driveway",
    eyebrow: "A safer path after the snow",
    benefits: ["Email offer after a snow-day run is available", "Monthly service request option", "Walkways, steps, driveways, and sidewalks", "Clear confirmation before service or payment"],
    goodFor: "Calgary homeowners who want a simple choice after each snowfall or want to ask about recurring monthly snow clearing.",
    process: ["Choose snow-day email offers or request a monthly arrangement.", "Tell us the address and areas that need attention.", "True North confirms availability, scope, price, and the next step before service."],
    guide: "The snow stops, you wake up, and the walkway is already safe to use. That is the relief The Grinder is here to deliver.",
  },
];

function updateMeta(attribute: "name" | "property", key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

export default function ServicePage({ service }: { service: ServicePageData }) {
  useEffect(() => {
    const canonical = `https://www.truenorthmaintenance.ca/${service.slug}/`;
    document.title = `${service.title} | True North`;
    updateMeta("name", "description", service.description);
    updateMeta("name", "keywords", `${service.title}, Calgary home maintenance, True North`);
    updateMeta("property", "og:title", `${service.title} | True North`);
    updateMeta("property", "og:description", service.description);
    updateMeta("property", "og:url", canonical);
    updateMeta("property", "og:image", `https://www.truenorthmaintenance.ca${service.image}`);
    updateMeta("name", "twitter:title", `${service.title} | True North`);
    updateMeta("name", "twitter:description", service.description);
    updateMeta("name", "twitter:image", `https://www.truenorthmaintenance.ca${service.image}`);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;
    let schema = document.head.querySelector<HTMLScriptElement>('script[data-service-schema="true"]');
    if (!schema) {
      schema = document.createElement("script");
      schema.type = "application/ld+json";
      schema.dataset.serviceSchema = "true";
      document.head.appendChild(schema);
    }
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: service.title,
      description: service.description,
      url: canonical,
      image: `https://www.truenorthmaintenance.ca${service.image}`,
      areaServed: { "@type": "City", name: "Calgary", containedInPlace: { "@type": "AdministrativeArea", name: "Alberta" } },
      provider: { "@type": "HomeAndConstructionBusiness", name: "True North Home Maintenance Services", url: "https://www.truenorthmaintenance.ca/" },
    });

    return () => {
      document.title = "Calgary Window & Gutter Cleaning | True North";
      document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", "https://www.truenorthmaintenance.ca/");
      document.head.querySelector('script[data-service-schema="true"]')?.remove();
    };
  }, [service]);

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-foreground">
      <header className="sticky top-0 z-50 border-b border-[#d9dfe2] bg-[#fbfaf7]/95 backdrop-blur-md">
        <div className="container flex h-[76px] items-center justify-between">
          <Link href="/" className="flex items-center gap-3"><img src="/assets/logo.webp" alt="True North compass logo" className="h-10 w-10" /><div><div className="font-display text-xl font-bold leading-none text-primary">True North</div><div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/55">Home Maintenance Services</div></div></Link>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90"><a href="/#contact">Request a Quote <ArrowRight className="ml-2 h-4 w-4" /></a></Button>
        </div>
      </header>

      <main>
        <section className="bg-primary py-16 text-white md:py-24">
          <div className="container grid gap-10 md:grid-cols-[1fr_.9fr] md:items-center">
            <div><Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/65 hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to True North</Link><p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-[#d9b36c]">{service.eyebrow}</p><h1 className="max-w-2xl text-5xl leading-[1.03] text-white md:text-7xl">{service.title}</h1><p className="mt-6 max-w-xl text-lg leading-relaxed text-white/78 md:text-xl">{service.intro}</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><Button asChild size="lg" className="bg-[#d9b36c] text-[#142f4a] hover:bg-[#e6c17f]"><a href="/#contact">Request a quote <ArrowRight className="ml-2 h-4 w-4" /></a></Button><Button asChild size="lg" variant="outline" className="border-white/45 bg-transparent text-white hover:bg-white/10"><a href="tel:5879668739"><Phone className="mr-2 h-4 w-4" /> 587-966-8739</a></Button></div></div>
            <img src={service.image} alt={service.alt} className="h-full min-h-[280px] w-full rounded-2xl object-cover shadow-2xl" />
          </div>
        </section>

        <section className="py-16 md:py-24"><div className="container grid gap-12 md:grid-cols-[1.15fr_.85fr] md:items-start"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">What you can expect</p><h2 className="text-4xl leading-tight text-primary md:text-5xl">Clear service for Calgary homes.</h2><p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/70">{service.description}</p><ul className="mt-8 grid gap-4 sm:grid-cols-2">{service.benefits.map((benefit) => <li key={benefit} className="flex items-start gap-3 rounded-xl border border-[#d9dfe2] bg-white p-4 text-sm leading-relaxed text-foreground/75"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{benefit}</li>)}</ul></div><div className="rounded-2xl bg-[#e8ecea] p-7 md:p-8"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">A good fit for</p><p className="mt-4 text-lg leading-relaxed text-foreground/75">{service.goodFor}</p><div className="mt-7 border-t border-primary/15 pt-6"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">True North guide</p><p className="mt-3 font-display text-2xl leading-tight text-primary">{service.guide}</p></div></div></div></section>

        <section className="border-y border-[#d9dfe2] bg-white py-16 md:py-20"><div className="container"><div className="mb-10 max-w-2xl"><p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">How it works</p><h2 className="text-4xl text-primary md:text-5xl">A straightforward process.</h2></div><div className="grid gap-6 md:grid-cols-3">{service.process.map((step, index) => <div key={step} className="border-t-2 border-[#d9b36c] pt-4"><div className="text-sm font-bold text-[#b17e2e]">0{index + 1}</div><p className="mt-3 text-lg leading-relaxed text-foreground/75">{step}</p></div>)}</div></div></section>

        <section className="bg-[#17384f] py-16 text-white md:py-20"><div className="container flex flex-col justify-between gap-8 md:flex-row md:items-center"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#d9b36c]">Ready when you are</p><h2 className="text-4xl text-white md:text-5xl">Get a clear {service.shortTitle.toLowerCase()} estimate.</h2><p className="mt-4 max-w-xl text-white/70">Tell us about your Calgary property and we’ll follow up with the scope, availability, and next step.</p></div><div className="flex flex-col gap-3 sm:flex-row md:flex-col"><Button asChild size="lg" className="bg-[#d9b36c] text-[#142f4a] hover:bg-[#e6c17f]"><a href="/#contact">Request a quote <ArrowRight className="ml-2 h-4 w-4" /></a></Button><a href="mailto:info.truenorthmaintenance.ca@gmail.com" className="inline-flex items-center justify-center gap-2 text-sm text-white/75 hover:text-white"><Mail className="h-4 w-4 text-[#d9b36c]" /> Email True North</a></div></div></section>
      </main>

      <footer className="bg-[#102f4b] py-8 text-white"><div className="container flex flex-col justify-between gap-4 text-sm text-white/55 md:flex-row"><span>© 2026 True North Home Maintenance Services</span><a href="tel:5879668739" className="flex items-center gap-2 hover:text-white"><Phone className="h-4 w-4 text-[#d9b36c]" /> 587-966-8739</a></div></footer>
    </div>
  );
}
