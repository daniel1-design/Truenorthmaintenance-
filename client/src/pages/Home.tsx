import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { calculateQuote } from "@/lib/quote";
import { servicePages } from "@/pages/ServicePage";
import { trpc } from "@/lib/trpc";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  House,
  Mail,
  MapPin,
  Menu,
  Phone,
  Snowflake,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  X,
} from "lucide-react";
import { type FormEvent, type PointerEvent, useEffect, useState } from "react";

const services = [
  {
    title: "Window Cleaning",
    eyebrow: "Crystal clear, inside and out",
    description:
      "Streak-free interior and exterior window cleaning that brings more light into your home and gives your property a polished finish.",
    benefits: ["Interior & exterior glass", "Frames, sills & tracks", "Residential & commercial"],
    icon: Sparkles,
    image: "/assets/home/windows.jpg",
    tone: "bg-[#edf3f5]",
  },
  {
    title: "Gutter Cleaning",
    eyebrow: "Protection from the top down",
    description:
      "Keep water moving where it should. We clear leaves, dirt, and debris so your gutters can protect your roof, siding, and foundation.",
    benefits: ["Full gutter debris removal", "Downspout flow check", "Seasonal maintenance"],
    icon: Droplets,
    image: "/assets/home/gutters.jpg",
    tone: "bg-[#f2eee6]",
  },
  {
    title: "Gutter Repairs",
    eyebrow: "Keep water flowing properly",
    description:
      "Address loose sections, damaged seals, sagging gutters, and downspout issues before they lead to bigger problems around your roof and foundation.",
    benefits: ["Loose gutter & bracket repairs", "Leaking joint resealing", "Downspout adjustments"],
    icon: Wrench,
    image: "/assets/home/gutters.jpg",
    tone: "bg-[#e9eef0]",
  },
  {
    title: "Screen Cleaning & Repair",
    eyebrow: "Fresh air, better screens",
    description:
      "We deep-clean dusty screens and repair common tears, holes, and frame issues to keep your windows looking sharp and your home protected.",
    benefits: ["Screen washing", "Mesh repair & replacement", "Pest protection"],
    icon: Wrench,
    image: "/assets/home/screens.jpg",
    tone: "bg-[#e9f0f2]",
  },
  {
    title: "Siding Cleaning",
    eyebrow: "A better first impression",
    description:
      "Lift away grime, pollen, and buildup from your siding with a careful clean that refreshes your home's curb appeal without the harsh treatment.",
    benefits: ["Gentle exterior washing", "Dirt & pollen removal", "Safe for common siding"],
    icon: House,
    image: "/assets/home/siding.jpg",
    tone: "bg-[#f1eee9]",
  },
  {
    title: "The Grinder Snow Removal",
    eyebrow: "Snow-day help when you need it",
    description:
      "Sign up your Calgary home for snow-day email offers or ask True North about a monthly snow-clearing arrangement for walkways, steps, driveways, and sidewalks.",
    benefits: ["Snow-day email offers", "Monthly service requests", "Walkways, steps & driveways", "Clear confirmation before service"],
    icon: Snowflake,
    image: "/assets/home/grinder.jpg",
    tone: "bg-[#e8ecea]",
  },
];

const testimonials = [
  {
    quote: "The windows looked brand new, and the team was respectful of our home from start to finish.",
    author: "Sarah M.",
    detail: "Calgary homeowner",
  },
  {
    quote: "Student-owned, but absolutely professional. Great communication, fair pricing, and excellent work.",
    author: "James T.",
    detail: "Calgary homeowner",
  },
  {
    quote: "They cleaned our gutters and siding in one visit. The difference was immediate — highly recommend.",
    author: "Maria L.",
    detail: "Calgary homeowner",
  },
];

const quoteServices = ["Window cleaning", "Gutter cleaning", "Gutter repairs", "Screen cleaning & repair", "Siding cleaning"];
const serviceSlugByTitle = Object.fromEntries(servicePages.map((service) => [service.shortTitle, service.slug]));

const serviceGuideCopy: Record<string, string> = {
  "Window Cleaning": "It’s a bright morning. You open the blinds and the whole room feels lighter — no streaks, no haze, just the view you forgot you had.",
  "Gutter Cleaning": "Rain arrives, and it has somewhere to go. Water moves cleanly through the gutters instead of pooling beside the roof, siding, and foundation.",
  "Gutter Repairs": "A loose section is quiet today, but the next storm knows exactly where it leaks. We tighten the weak point now so your home stays dry when it matters.",
  "Screen Cleaning & Repair": "You crack the window open and fresh air comes in — not dust, not a torn mesh, and not the little bugs that turn a calm evening into a battle.",
  "Siding Cleaning": "You pull into the driveway and notice the home again. The pollen and buildup are gone, and the outside looks cared for without looking over-treated.",
  "The Grinder": "The snow stops, you wake up, and the walkway is already safe to use. That is the relief The Grinder is here to deliver.",
};

function FloatingServiceGuide({ serviceTitle, message, progress }: { serviceTitle: string; message: string; progress: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <aside className={`floating-service-guide ${isOpen ? "is-open" : ""}`} aria-live="polite" aria-label={`True North service guide for ${serviceTitle}`}>
      {isOpen && <div className="floating-guide-panel"><div className="floating-guide-topline"><span>True North guide</span><span>{Math.round(progress * 100)}% through</span></div><div className="floating-guide-bubble"><span className="floating-guide-kicker">You’re at a service stop</span><strong>{serviceTitle}</strong><p>{message}</p></div><div className="floating-guide-footer"><span className="floating-guide-dot" /> Tap the logo to close</div></div>}
      <button type="button" className="floating-guide-logo-button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} aria-label={isOpen ? `Close ${serviceTitle} explanation` : `Explain ${serviceTitle}`}>
        <span className="floating-guide-orbit floating-guide-orbit-one" /><span className="floating-guide-orbit floating-guide-orbit-two" /><span className="floating-guide-logo"><img src="/assets/logo.webp" alt="True North compass logo" /></span>
      </button>
    </aside>
  );
}

function QuoteForm() {
  const [submitted, setSubmitted] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [windowCount, setWindowCount] = useState(0);
  const [screenCount, setScreenCount] = useState(0);
  const [levels, setLevels] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const hasWindowCleaning = selectedServices.includes("Window cleaning");
  const hasScreenCleaning = selectedServices.includes("Screen cleaning & repair");
  const hasGutterCleaning = selectedServices.includes("Gutter cleaning");
  const hasSidingCleaning = selectedServices.includes("Siding cleaning");
  const quote = calculateQuote({
    windowCount,
    screenCount,
    levels,
    windowCleaning: hasWindowCleaning,
    screenCleaning: hasScreenCleaning,
    gutterCleaning: hasGutterCleaning,
    sidingCleaning: hasSidingCleaning,
  });
  const hasPricedService = hasWindowCleaning || hasScreenCleaning || hasGutterCleaning || hasSidingCleaning;
  const hasAllQuantities = (!hasWindowCleaning || windowCount > 0) && (!hasScreenCleaning || screenCount > 0);
  const quoteStep = selectedServices.length === 0 ? 1 : hasAllQuantities ? 3 : 2;

  function toggleService(service: string) {
    setSelectedServices((current) => current.includes(service) ? current.filter((item) => item !== service) : [...current, service]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const requestedServices = selectedServices.join(", ") || "Not specified";
    const subject = `Quote request from ${form.get("name") || "Calgary homeowner"}`;
    const body = [
      `Name: ${form.get("name") || ""}`,
      `Phone: ${form.get("phone") || ""}`,
      `Email: ${form.get("email") || ""}`,
      `Address: ${form.get("address") || ""}`,
      `Property type: ${form.get("propertyType") || ""}`,
      `Services needed: ${requestedServices}`,
      `Approximate windows: ${windowCount || "Not provided"}`,
      `Screens: ${screenCount || "Not provided"}`,
      `Levels: ${levels || "Not provided"}`,
      `Self-quote estimate: ${hasPricedService ? `$${quote.total}` : "Custom quote needed"}`,
      `Notes: ${form.get("notes") || ""}`,
    ].join("\n");
    window.location.href = `mailto:info.truenorthmaintenance.ca@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  }

  return (
    <div className="rounded-sm border border-white/15 bg-[#f2f3ef] p-6 text-foreground shadow-2xl md:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Request a Quote</p><h3 className="mt-2 text-2xl text-primary">Tell us about your project.</h3></div>
        <span className="hidden rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:inline-flex">No obligation</span>
      </div>
      <div className="mb-6 grid grid-cols-3 gap-2" aria-label="Quote progress">
        {["Your details", "Choose services", "Review estimate"].map((step, index) => {
          const number = index + 1;
          const isActive = number === quoteStep;
          const isComplete = number < quoteStep;
          return <div key={step} className={`rounded-full px-2 py-2 text-center text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${isActive ? "bg-primary text-white" : isComplete ? "bg-[#d8ebe4] text-[#1f7a62]" : "bg-[#e7ecea] text-foreground/45"}`}><span className="mr-1">{isComplete ? "✓" : number}</span>{step}</div>;
        })}
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-primary">Name<input required name="name" type="text" placeholder="Your name" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary" /></label>
          <label className="text-sm font-medium text-primary">Phone<input required name="phone" type="tel" placeholder="587-555-0123" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary" /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-primary">Email<input required name="email" type="email" placeholder="you@example.com" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary" /></label>
          <label className="text-sm font-medium text-primary">Property type<select name="propertyType" defaultValue="House" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"><option>House</option><option>Townhouse</option><option>Condo</option><option>Commercial property</option></select></label>
        </div>
        <label className="block text-sm font-medium text-primary">Service address<input required name="address" type="text" placeholder="Street address, Calgary" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary" /></label>
        <fieldset><legend className="text-sm font-medium text-primary">Choose your services</legend><p className="mt-1 text-xs text-foreground/55">Prices appear as you select services. Enter quantities below for an exact estimate; True North confirms the final quote after reviewing the home.</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{quoteServices.map((service) => <label key={service} className={`flex items-center gap-2 rounded-lg border px-3 py-3 text-sm transition-all ${selectedServices.includes(service) ? "border-primary bg-primary/5 text-primary shadow-sm" : "border-[#d5dcda] bg-white text-foreground/75 hover:border-primary/40"}`}><input type="checkbox" name="services" value={service} checked={selectedServices.includes(service)} onChange={() => toggleService(service)} className="h-4 w-4 accent-[#1e3a5f]" />{service}{service === "Window cleaning" && <span className="ml-auto text-xs text-foreground/45">from $100</span>}{service === "Gutter cleaning" && <span className="ml-auto text-xs text-foreground/45">from $150</span>}{service === "Siding cleaning" && <span className="ml-auto text-xs text-foreground/45">from $200</span>}{service === "Screen cleaning & repair" && <span className="ml-auto text-xs text-foreground/45">$15/screen</span>}{service === "Gutter repairs" && <span className="ml-auto text-xs text-foreground/45">custom quote</span>}</label>)}</div></fieldset>
        {selectedServices.length > 0 && <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#e8f0ed] px-3 py-2.5 text-xs text-[#1f7a62]"><Sparkles className="h-4 w-4" /><span><strong>{selectedServices.length} service{selectedServices.length === 1 ? "" : "s"} selected.</strong> Keep going to see your estimate update live.</span></div>}
        {(hasPricedService || selectedServices.includes("Gutter repairs")) && <div className="grid gap-4 border-y border-[#d5dcda] py-4 sm:grid-cols-2">
          {hasWindowCleaning && <label className="text-sm font-medium text-primary">Approx. windows<input required name="windowCount" min="0" type="number" value={windowCount || ""} onChange={(event) => setWindowCount(Number(event.target.value) || 0)} placeholder="Example: 18" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /><span className="mt-1 block text-xs font-normal text-foreground/50">0–10: $100 · 11–20: $150 · 21–30: $200 · 31+: $350</span></label>}
          {hasScreenCleaning && <label className="text-sm font-medium text-primary">Window screens to clean<input required name="screenCount" min="0" type="number" value={screenCount || ""} onChange={(event) => setScreenCount(Number(event.target.value) || 0)} placeholder="Example: 12" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /><span className="mt-1 block text-xs font-normal text-foreground/50">$15 per screen</span></label>}
          {(hasWindowCleaning || hasGutterCleaning || hasSidingCleaning) && <label className="text-sm font-medium text-primary">Levels above the main level<input name="levels" min="0" type="number" value={levels || ""} onChange={(event) => setLevels(Number(event.target.value) || 0)} placeholder="Example: 1" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /><span className="mt-1 block text-xs font-normal text-foreground/50">+$50 per level for windows, gutters, or siding</span></label>}
        </div>}
        {selectedServices.length > 1 && <p className="text-xs text-primary">Combined services: -$50 discount for each additional priced service.</p>}
        <div className="border border-[#d5dcda] bg-white px-4 py-4">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-primary">Your estimated price</span><span className="font-display text-2xl font-bold text-primary">{hasPricedService && hasAllQuantities ? `$${quote.total}` : hasPricedService ? "Enter quantities" : selectedServices.includes("Gutter repairs") ? "Custom quote" : "—"}</span></div>
          {hasPricedService && <div className="mt-3 space-y-1 border-t border-[#edf0ef] pt-3 text-xs text-foreground/65">
            {hasWindowCleaning && <div className="flex justify-between"><span>Window cleaning</span><span>{windowCount > 0 ? `$${quote.windowPrice}` : "from $100"}</span></div>}
            {hasScreenCleaning && <div className="flex justify-between"><span>Screen cleaning ({screenCount || 0} × $15)</span><span>{screenCount > 0 ? `$${quote.screenPrice}` : "$15/screen"}</span></div>}
            {hasGutterCleaning && <div className="flex justify-between"><span>Gutter cleaning</span><span>${quote.gutterPrice}</span></div>}
            {hasSidingCleaning && <div className="flex justify-between"><span>Siding cleaning</span><span>${quote.sidingPrice}</span></div>}
            {quote.levelSurcharge > 0 && <div className="flex justify-between"><span>Level surcharge</span><span>+${quote.levelSurcharge}</span></div>}
            {quote.combinedServiceDiscount > 0 && <div className="flex justify-between font-semibold text-[#1f7a62]"><span>Combined-service discount</span><span>-${quote.combinedServiceDiscount}</span></div>}
          </div>}
          {selectedServices.includes("Gutter repairs") && <p className="mt-3 text-xs text-foreground/55">Gutter repairs are custom quoted after reviewing the repair.</p>}
        </div>
        <p className="text-xs text-foreground/55">This is an estimate. True North confirms the final quote after reviewing your home. Payment is requested only after the final price and service details are confirmed. Stripe will securely process card payments; True North does not store your full card number.</p>
        <div className="border border-[#d5dcda] bg-[#eef3f1] p-4 text-xs leading-relaxed text-foreground/65"><p className="font-semibold text-primary">How payment works</p><p className="mt-1">1. Choose your services and review the estimate. 2. True North confirms the scope, availability, and final price. 3. You approve payment through Stripe or use the available e-transfer instructions. No charge is authorized from this estimate form by itself.</p></div>
        <label className="flex items-start gap-2 border border-[#d5dcda] bg-[#f7f8f6] p-3 text-xs leading-relaxed text-foreground/65"><input required type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#1e3a5f]" />I understand this is an estimate, that the final price and availability must be confirmed by True North, and that any payment or cancellation/refund terms will be shown before I approve a charge.</label>
        <label className="block text-sm font-medium text-primary">Anything else we should know?<textarea name="notes" rows={3} placeholder="Timing, access notes, or other details" className="mt-1.5 w-full resize-none border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary" /></label>
        <Button type="submit" disabled={!acceptedTerms} className="w-full bg-primary text-primary-foreground shadow-lg shadow-primary/15 transition-transform hover:-translate-y-0.5 hover:bg-primary/90">Send My Quote Request <ArrowRight className="ml-2 h-4 w-4" /></Button>
        {submitted && <p className="text-center text-xs text-primary">Your email app should open with your request ready to send. We’ll get back to you shortly.</p>}
      </form>
    </div>
  );
}

function GrinderSignupForm() {
  const [submitted, setSubmitted] = useState(false);
  const signup = trpc.grinder.submitSignup.useMutation({
    onSuccess: () => setSubmitted(true),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    signup.mutate({
      name: String(form.get("name") || ""),
      address: String(form.get("address") || ""),
      postalCode: String(form.get("postalCode") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      preferredContact: String(form.get("preferredContact") || "phone") as "phone" | "email" | "text",
      servicePlan: String(form.get("servicePlan") || "per_snowfall") as "per_snowfall" | "monthly",
      snowAreas: form.getAll("snowAreas") as Array<"walkway" | "steps" | "driveway" | "sidewalk">,
      notes: String(form.get("notes") || "") || undefined,
    });
  }

  if (submitted) return <div className="flex min-h-[420px] flex-col items-center justify-center rounded-sm border border-[#c5dcd4] bg-[#eef7f3] p-8 text-center"><CheckCircle2 className="h-12 w-12 text-[#1f7a62]" /><p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#1f7a62]">House sign-up received</p><h3 className="mt-2 text-3xl text-primary">Thanks — we’ll be in touch.</h3><p className="mt-3 max-w-md text-sm leading-relaxed text-foreground/65">Your house has been submitted for The Grinder. True North will contact you to confirm the details and next steps.</p><Button type="button" variant="outline" className="mt-6 border-primary bg-transparent text-primary" onClick={() => setSubmitted(false)}>Submit another house</Button></div>;

  return <div className="rounded-sm border border-white/15 bg-[#f2f3ef] p-6 text-foreground shadow-2xl md:p-8"><div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">The Grinder snow removal</p><h3 className="mt-2 text-2xl text-primary">Get an email whenever snow-day help is available.</h3><p className="mt-2 text-sm leading-relaxed text-foreground/65">Sign up your Calgary home once. When a snow-day run is available, we’ll email you so you can say yes or no. You can also request a monthly arrangement.</p></div><form onSubmit={handleSubmit} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-primary">Your name<input required name="name" type="text" placeholder="Full name" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /></label><label className="text-sm font-medium text-primary">Phone number<input required name="phone" type="tel" placeholder="587-555-0123" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /></label></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-primary">Email address<input required name="email" type="email" placeholder="you@example.com" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /></label><label className="text-sm font-medium text-primary">Postal code<input required name="postalCode" type="text" placeholder="T2N 1N4" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /></label></div><label className="block text-sm font-medium text-primary">House address<input required name="address" type="text" placeholder="Street address, Calgary" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /></label><fieldset><legend className="text-sm font-medium text-primary">How would you like to use The Grinder?</legend><div className="mt-2 grid gap-2 sm:grid-cols-2"><label className="flex items-start gap-2 rounded-lg border border-[#d5dcda] bg-white px-3 py-3 text-sm text-foreground/75"><input required type="radio" name="servicePlan" value="per_snowfall" defaultChecked className="mt-0.5 h-4 w-4 accent-[#1e3a5f]" /><span><strong className="block text-primary">Snow-day email offers</strong><span className="text-xs text-foreground/55">Get an email when a snow-day run is available and choose whether you want service.</span></span></label><label className="flex items-start gap-2 rounded-lg border border-[#d5dcda] bg-white px-3 py-3 text-sm text-foreground/75"><input required type="radio" name="servicePlan" value="monthly" className="mt-0.5 h-4 w-4 accent-[#1e3a5f]" /><span><strong className="block text-primary">Monthly service request</strong><span className="text-xs text-foreground/55">Ask True North about recurring monthly snow clearing and we’ll confirm the details.</span></span></label></div></fieldset><fieldset><legend className="text-sm font-medium text-primary">What needs shovelling?</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{[["walkway","Front walkway"],["steps","Steps / entrance"],["driveway","Driveway"],["sidewalk","Sidewalk" ]].map(([value,label]) => <label key={value} className="flex items-center gap-2 text-sm text-foreground/75"><input required={value === "walkway"} type="checkbox" name="snowAreas" value={value} className="h-4 w-4 accent-[#1e3a5f]" />{label}</label>)}</div></fieldset><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-primary">Preferred contact<select name="preferredContact" defaultValue="phone" className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"><option value="phone">Phone call</option><option value="text">Text message</option><option value="email">Email</option></select></label><label className="text-sm font-medium text-primary">Extra details<input name="notes" type="text" placeholder="Gate, corner lot, etc." className="mt-1.5 w-full border border-[#cbd3d1] bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" /></label></div><Button type="submit" disabled={signup.isPending} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">{signup.isPending ? "Sending sign-up…" : "Sign Up My House"}<ArrowRight className="ml-2 h-4 w-4" /></Button>{signup.error && <p className="text-center text-xs text-red-700">{signup.error.message || "We could not send the sign-up. Please try again."}</p>}<p className="text-center text-[11px] text-foreground/55">Your details are used only to follow up about The Grinder. No automatic charge is created by signing up.</p></form></div>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedService, setExpandedService] = useState(services[0].title);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeGuideTitle, setActiveGuideTitle] = useState(services[0].title);
  const [heroPointer, setHeroPointer] = useState({ x: 0, y: 0 });
  const [hoveredService, setHoveredService] = useState<(typeof services)[number] | null>(null);
  const [servicePreviewPosition, setServicePreviewPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0);

      const guideStops = Array.from(document.querySelectorAll<HTMLElement>("[data-guide-service]"));
      const viewportCenter = window.innerHeight * 0.46;
      const activeStop = guideStops.reduce<{ title: string; distance: number } | null>((closest, stop) => {
        const distance = Math.abs(stop.getBoundingClientRect().top + stop.getBoundingClientRect().height / 2 - viewportCenter);
        const title = stop.dataset.guideService;
        if (!title || (closest && closest.distance <= distance)) return closest;
        return { title, distance };
      }, null);
      if (activeStop) setActiveGuideTitle(activeStop.title);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  function handleHeroPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setHeroPointer({ x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2, y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 2 });
  }

  function handleServicePointerMove(event: PointerEvent<HTMLElement>) {
    if (!hoveredService || event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setServicePreviewPosition({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
  }

  const closeMenu = () => setMenuOpen(false);
  const activeGuideMessage = serviceGuideCopy[activeGuideTitle] ?? serviceGuideCopy[services[0].title];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-[#d9dfe2] bg-[#fbfaf7]/95 backdrop-blur-md">
        <div className="absolute inset-x-0 top-0 h-0.5 origin-left bg-[#d9b36c] transition-transform duration-150" style={{ transform: `scaleX(${scrollProgress})` }} />
        <div className="container flex h-[76px] items-center justify-between">
          <a href="#top" className="flex items-center gap-3" onClick={closeMenu}>
            <img src="/assets/logo.webp" alt="True North compass logo" className="h-10 w-10" />
            <div>
              <div className="font-display text-xl font-bold leading-none text-primary">True North</div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/55">Home Maintenance Services</div>
            </div>
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            <a href="#services" className="text-sm font-medium text-foreground/75 transition-colors hover:text-primary">Services</a>
            <a href="#why-us" className="text-sm font-medium text-foreground/75 transition-colors hover:text-primary">Why True North</a>
            <a href="#testimonials" className="text-sm font-medium text-foreground/75 transition-colors hover:text-primary">Reviews</a>
            <a href="#grinder-signup" className="text-sm font-medium text-foreground/75 transition-colors hover:text-primary">The Grinder</a>
            <a href="#contact" className="text-sm font-medium text-foreground/75 transition-colors hover:text-primary">Contact</a>
            <a href="/worker-access" className="text-sm font-medium text-foreground/55 transition-colors hover:text-primary">Worker access</a>
          </nav>

          <div className="hidden md:block">
            <Button asChild className="bg-primary px-5 text-primary-foreground shadow-sm hover:bg-primary/90">
              <a href="#contact">Request a Quote <ArrowRight className="ml-2 h-4 w-4" /></a>
            </Button>
          </div>

          <button
            type="button"
            className="rounded-md p-2 text-primary md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {menuOpen && (
          <nav className="border-t border-[#d9dfe2] bg-[#fbfaf7] px-6 py-5 md:hidden" aria-label="Mobile navigation">
            <div className="flex flex-col gap-4 text-sm font-medium">
              <a href="#services" onClick={closeMenu}>Services</a>
              <a href="#why-us" onClick={closeMenu}>Why True North</a>
              <a href="#testimonials" onClick={closeMenu}>Reviews</a>
              <a href="#grinder-signup" onClick={closeMenu}>The Grinder</a>
              <a href="#contact" onClick={closeMenu}>Contact</a>
              <a href="/worker-access" onClick={closeMenu}>Worker access</a>
              <Button asChild className="mt-2 w-full bg-primary text-primary-foreground"><a href="#contact" onClick={closeMenu}>Request a Quote</a></Button>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="relative isolate overflow-hidden bg-primary" onPointerMove={handleHeroPointerMove} onPointerLeave={() => setHeroPointer({ x: 0, y: 0 })}>
          <img src="/assets/home/hero.jpg" alt="Rocky Mountain landscape near Calgary" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 ease-out" style={{ transform: `scale(1.06) translate(${heroPointer.x * -0.8}%, ${heroPointer.y * -0.8}%)` }} />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(12,37,63,.93)_0%,rgba(16,50,78,.78)_48%,rgba(16,50,78,.22)_100%)]" />
          <div className="pointer-events-none absolute -right-24 top-16 -z-10 h-96 w-96 rounded-full border border-white/10 transition-transform duration-700 ease-out" style={{ transform: `translate(${heroPointer.x * 16}px, ${heroPointer.y * 16}px) rotate(${heroPointer.x * 4}deg)` }} />
          <div className="pointer-events-none absolute -right-8 top-32 -z-10 h-64 w-64 rounded-full border border-[#d9b36c]/30 transition-transform duration-700 ease-out" style={{ transform: `translate(${heroPointer.x * -24}px, ${heroPointer.y * -24}px)` }} />
          <div className="container grid min-h-[650px] items-center py-20 md:min-h-[700px] md:grid-cols-[1.1fr_.9fr] md:py-24">
            <div className="max-w-2xl text-white">
              <div className="mb-6 inline-flex items-center gap-2 border-l-2 border-[#d9b36c] pl-3 text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
                Calgary home maintenance, made easy
              </div>
              <h1 className="max-w-2xl text-5xl font-bold leading-[1.02] tracking-[-0.05em] text-white md:text-8xl">
                Your home, clearly cared for.
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/82 md:text-xl">
                Reliable care for the details that make your home feel like home.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="bg-[#d9b36c] px-6 text-[#142f4a] hover:bg-[#e6c17f]">
                  <a href="#contact">Request a Quote <ArrowRight className="ml-2 h-4 w-4" /></a>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/60 bg-transparent px-6 text-white hover:bg-white/10">
                  <a href="tel:5879668739"><Phone className="mr-2 h-4 w-4" /> 587-966-8739</a>
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#d9b36c]" /> Free estimates</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#d9b36c]" /> Reliable scheduling</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#d9b36c]" /> Calgary-based</span>
              </div>
              <a href="#services" className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/65 transition-colors hover:text-white">Explore our services <ArrowRight className="h-4 w-4" /></a>
            </div>
            <div className="hidden justify-end md:flex" style={{ transform: `translate(${heroPointer.x * 10}px, ${heroPointer.y * 10}px)` }}>
              <div className="max-w-xs border border-white/20 bg-white/10 p-7 text-white shadow-2xl backdrop-blur-sm transition-transform duration-500 ease-out" style={{ transform: `rotateY(${heroPointer.x * 5}deg) rotateX(${heroPointer.y * -5}deg)` }}>
                <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-full border border-[#d9b36c] text-[#d9b36c]"><ShieldCheck className="h-6 w-6" /></div>
                <p className="font-display text-2xl font-bold leading-tight">Professional care. Clearly better.</p>
                <p className="mt-4 text-sm leading-relaxed text-white/70">A careful team and one less thing on your to-do list.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="bg-[#fbfaf7] py-20 md:py-28">
          <div className="container">
            <div className="mb-14 max-w-2xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">What we do</p>
              <h2 className="text-4xl leading-tight text-primary md:text-5xl">One trusted team for the outside of your home.</h2>
              <p className="mt-5 text-lg text-foreground/65">From glass to gutters, we make the details that define your home look their best.</p>
            </div>
            <div className="relative grid gap-6 md:grid-cols-2" onPointerMove={handleServicePointerMove} onPointerLeave={() => setHoveredService(null)}>
              <div className={`pointer-events-none absolute z-20 hidden w-64 overflow-hidden rounded-2xl border-4 border-white/80 bg-white shadow-2xl transition-[opacity,transform] duration-200 md:block ${hoveredService ? "opacity-100" : "opacity-0"}`} style={{ left: servicePreviewPosition.x, top: servicePreviewPosition.y, transform: `translate(-50%, -50%) rotate(${servicePreviewPosition.x % 2 === 0 ? "-3deg" : "3deg"})` }}>
                {hoveredService && <><img src={hoveredService.image} alt="" className="h-40 w-full object-cover" /><div className="bg-primary px-4 py-3 text-sm font-bold text-white">{hoveredService.title}<span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-white/60">Explore service</span></div></>}
              </div>
              {services.map((service) => {
                const Icon = service.icon;
                const isExpanded = expandedService === service.title;
                return (
                  <Card key={service.title} data-guide-service={service.title} onPointerEnter={() => setHoveredService(service)} className={`group overflow-hidden rounded-2xl border-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${service.tone}`}>
                    <div className="grid min-h-[290px] md:grid-cols-[.9fr_1.1fr]">
                      <div className="relative min-h-[220px] overflow-hidden">
                        <img src={service.image} alt={service.title} className="h-full w-full object-cover grayscale-[15%] transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-primary/15" />
                      </div>
                      <div className="flex flex-col justify-center p-7 md:p-8">
                        <div className="mb-4 flex items-center gap-3 text-primary"><Icon className="h-5 w-5" /><span className="text-[11px] font-bold uppercase tracking-[0.2em]">{service.eyebrow}</span></div>
                        <button type="button" className="flex items-center justify-between gap-4 text-left" onClick={() => setExpandedService(isExpanded ? "" : service.title)} aria-expanded={isExpanded}>
                          <h3 className="text-2xl text-primary">{service.title}</h3>
                          <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </button>
                        <div className={`grid transition-[grid-template-rows,opacity] duration-300 ${isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-70"}`}><div className="overflow-hidden"><p className="mt-3 text-[15px] leading-relaxed text-foreground/70">{service.description}</p>
                        <ul className="mt-5 space-y-2 text-sm text-foreground/75">{service.benefits.map((benefit) => <li key={benefit} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /> {benefit}</li>)}</ul></div></div>
                        <div className="mt-6 flex flex-wrap items-center gap-4"><a href={`/${serviceSlugByTitle[service.title]}`} className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary transition-colors hover:text-[#b17e2e]">Learn about this service <ArrowRight className="h-4 w-4" /></a><a href={service.title === "The Grinder Snow Removal" ? "#grinder-signup" : "#contact"} className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary/60 transition-colors hover:text-primary">{service.title === "The Grinder Snow Removal" ? "Sign up your house" : "Get a quote"}</a></div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section id="grinder-signup" className="scroll-mt-20 bg-[#e8ecea] py-20 md:py-28">
          <div className="container grid gap-10 lg:grid-cols-[.72fr_1.28fr] lg:items-start">
            <div className="lg:sticky lg:top-28" data-guide-service="The Grinder">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">The Grinder</p>
              <h2 className="text-4xl leading-tight text-primary md:text-5xl">Put a high schooler on the job.</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-foreground/65">The Grinder connects Calgary homeowners with hardworking high school students who want to earn extra money by shovelling snow this winter.</p>
              <img src="/assets/home/grinder.jpg" alt="Snow removal crew clearing a Calgary driveway" className="mt-8 w-full max-w-sm rounded-2xl border border-[#ccd5d3] bg-white shadow-xl" />
            </div>
            <GrinderSignupForm />
          </div>
        </section>

        <section id="why-us" className="border-y border-white/10 bg-primary py-20 text-white md:py-24">
          <div className="container grid gap-12 md:grid-cols-[.8fr_1.2fr] md:items-center">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#d9b36c]">The True North difference</p>
              <h2 className="text-4xl leading-tight text-white md:text-5xl">Small team.<br />High standards.</h2>
              <p className="mt-5 max-w-md text-white/70">We started True North to create a service experience that feels personal, dependable, and worth recommending.</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              {[
                ["01", "Student-owned", "Local work ethic, honest communication, and real pride in every job."],
                ["02", "Careful by default", "We treat your home, landscaping, and time with respect."],
                ["03", "Easy to book", "Clear quotes, simple scheduling, and no confusing sales pitch."],
                ["04", "Built to return", "Seasonal exterior care that keeps your property looking its best."],
              ].map(([number, title, text]) => (
                <div key={number} className="border-t border-white/20 pt-4">
                  <div className="mb-4 text-sm text-[#d9b36c]">{number}</div>
                  <h3 className="text-xl text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="testimonials" className="bg-[#dfe6e5] py-20 md:py-28">
          <div className="container">
            <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div><p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">Good words travel</p><h2 className="text-4xl text-primary md:text-5xl">Calgary homeowners,<br />clearly satisfied.</h2></div>
              <div className="flex items-center gap-2 text-sm font-semibold text-primary"><span className="flex gap-1">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-4 w-4 fill-[#d9b36c] text-[#d9b36c]" />)}</span> Trusted local service</div>
            </div>
            <div className="relative mx-auto max-w-3xl">
              <Card className="rounded-2xl border-[#cbd5d4] bg-[#f2f3ef] p-7 shadow-lg md:p-10"><div className="flex gap-1">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-4 w-4 fill-[#b99450] text-[#b99450]" />)}</div><p className="mt-6 text-xl italic leading-relaxed text-primary md:text-2xl">“{testimonials[testimonialIndex].quote}”</p><div className="mt-8 flex items-end justify-between gap-4 border-t border-[#cbd5d4] pt-4"><div><p className="font-semibold text-primary">{testimonials[testimonialIndex].author}</p><p className="mt-1 text-sm text-foreground/55">{testimonials[testimonialIndex].detail}</p></div><div className="flex gap-2"><button type="button" aria-label="Previous review" onClick={() => setTestimonialIndex((current) => (current - 1 + testimonials.length) % testimonials.length)} className="rounded-full border border-primary/20 p-2 text-primary transition-colors hover:bg-primary hover:text-white"><ChevronLeft className="h-4 w-4" /></button><button type="button" aria-label="Next review" onClick={() => setTestimonialIndex((current) => (current + 1) % testimonials.length)} className="rounded-full border border-primary/20 p-2 text-primary transition-colors hover:bg-primary hover:text-white"><ChevronRight className="h-4 w-4" /></button></div></div></Card>
              <div className="mt-4 flex justify-center gap-2">{testimonials.map((testimonial, index) => <button key={testimonial.author} type="button" aria-label={`Show review from ${testimonial.author}`} onClick={() => setTestimonialIndex(index)} className={`h-2 rounded-full transition-all ${index === testimonialIndex ? "w-8 bg-primary" : "w-2 bg-primary/25"}`} />)}</div>
            </div>
          </div>
        </section>

        <section id="contact" className="bg-[#17384f] py-20 text-white md:py-24">
          <div className="container grid gap-12 md:grid-cols-[.78fr_1.22fr] md:items-start">
            <div className="pt-4"><p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#d9b36c]">Calgary-based. Ready when you are.</p><h2 className="max-w-xl text-4xl leading-tight text-white md:text-5xl">Home maintenance, made simple.</h2><p className="mt-5 max-w-md text-lg text-white/70">Tell us a little about your property and we’ll follow up with a straightforward, no-obligation quote.</p><div className="mt-8 space-y-3 text-sm text-white/70"><a href="tel:5879668739" className="flex items-center gap-3 hover:text-white"><Phone className="h-4 w-4 text-[#d9b36c]" /> 587-966-8739</a><a href="mailto:info.truenorthmaintenance.ca@gmail.com" className="flex items-center gap-3 hover:text-white"><Mail className="h-4 w-4 text-[#d9b36c]" /> info.truenorthmaintenance.ca@gmail.com</a></div></div>
            <QuoteForm />
          </div>
        </section>
      </main>

      <FloatingServiceGuide serviceTitle={activeGuideTitle} message={activeGuideMessage} progress={scrollProgress} />

      <footer className="bg-[#102f4b] py-12 text-white">
        <div className="container grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div><div className="flex items-center gap-3"><img src="/assets/logo.webp" alt="True North compass logo" className="h-9 w-9" /><span className="font-display text-xl font-bold">True North</span></div><p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">Home maintenance services for Calgary homes and businesses, from windows to siding and everything in between.</p></div>
              <div><h3 className="text-base text-white">Services</h3><ul className="mt-4 space-y-2 text-sm text-white/60"><li>Window cleaning</li><li>Gutter cleaning</li><li>Gutter repairs</li><li>Screen cleaning & repair</li><li>Siding cleaning</li></ul></div>
          <div><h3 className="text-base text-white">Contact</h3><ul className="mt-4 space-y-3 text-sm text-white/60"><li className="flex items-center gap-2"><Phone className="h-4 w-4 text-[#d9b36c]" /><a href="tel:5879668739" className="hover:text-white">587-966-8739</a></li><li className="flex items-center gap-2"><Mail className="h-4 w-4 text-[#d9b36c]" /><a href="mailto:info.truenorthmaintenance.ca@gmail.com" className="hover:text-white">info.truenorthmaintenance.ca@gmail.com</a></li><li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#d9b36c]" /> Calgary, Alberta</li></ul></div>
        </div>
        <div className="container mt-10 border-t border-white/15 pt-6 text-xs text-white/45">© 2026 True North Exterior Care. Local. Reliable. Student-owned.</div>
      </footer>
      <div className="fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-2xl border border-white/20 bg-[#102f4b]/95 p-2 shadow-2xl backdrop-blur-md md:hidden"><Button asChild className="flex-1 bg-[#d9b36c] text-[#142f4a] hover:bg-[#e6c17f]"><a href="#contact">Get a quote <ArrowRight className="ml-1 h-4 w-4" /></a></Button><Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10"><a href="tel:5879668739" aria-label="Call True North"><Phone className="h-4 w-4" /></a></Button></div>
    </div>
  );
}
