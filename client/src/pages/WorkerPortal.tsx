import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { MapView } from "@/components/Map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Check, CircleAlert, Clock3, Home, MapPin, Navigation, Phone, Plus, Save, Search, Users, X } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { WorkerAccessCard } from "./WorkerAccess";

const CALGARY = { lat: 51.0447, lng: -114.0719 };

type Outcome = "no_answer" | "not_interested" | "sold";
type Visit = {
  id: number;
  address: string;
  city: string;
  postalCode: string | null;
  latitude: number;
  longitude: number;
  outcome: Outcome;
  customerName: string | null;
  phone: string | null;
  service: string | null;
  notes: string | null;
  scheduledAt: Date | string | number | null;
  createdAt: Date | string | number;
};

const OFFLINE_VISITS_KEY = "true-north-offline-visits";

function readOfflineVisits(): Visit[] {
  try {
    const raw = localStorage.getItem(OFFLINE_VISITS_KEY);
    return raw ? (JSON.parse(raw) as Visit[]) : [];
  } catch {
    return [];
  }
}

function writeOfflineVisits(visits: Visit[]) {
  try {
    localStorage.setItem(OFFLINE_VISITS_KEY, JSON.stringify(visits));
  } catch {
    // Local storage may be unavailable in private browsing; the online path still works.
  }
}

const outcomeMeta: Record<Outcome, { label: string; short: string; color: string; icon: typeof Check }> = {
  no_answer: { label: "No answer", short: "No answer", color: "#c28b36", icon: Clock3 },
  not_interested: { label: "Not interested", short: "Not interested", color: "#7b8792", icon: X },
  sold: { label: "Sale acquired", short: "Sold", color: "#1f7a62", icon: Check },
};

function displayDate(value: Visit["scheduledAt"]) {
  if (!value) return "Not scheduled";
  return new Date(value).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function outcomeBadge(outcome: Outcome) {
  const meta = outcomeMeta[outcome];
  return <Badge className="border-0 px-2.5 py-1 text-[11px] font-semibold" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>{meta.label}</Badge>;
}

function WorkerPortalContent() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<google.maps.LatLngLiteral | null>(null);
  const [selectedPointLabel, setSelectedPointLabel] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome>("no_answer");
  const [addressQuery, setAddressQuery] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [isOnline, setIsOnline] = useState(() => typeof navigator === "undefined" ? true : navigator.onLine);
  const [offlineVisits, setOfflineVisits] = useState<Visit[]>(readOfflineVisits);
  const [portalLocation] = useLocation();

  const visitsQuery = trpc.worker.listVisits.useQuery(undefined, { refetchOnWindowFocus: false });
  const utils = trpc.useUtils();
  const pendingAccessQuery = trpc.worker.listPendingAccess.useQuery(undefined, { enabled: user?.role === "admin", refetchOnWindowFocus: false });
  const decideAccess = trpc.worker.decideAccess.useMutation({
    onSuccess: async () => {
      await pendingAccessQuery.refetch();
      toast.success("Worker access updated");
    },
    onError: (error) => toast.error(error.message || "Could not update access"),
  });
  const createVisit = trpc.worker.createVisit.useMutation({
    onSuccess: async (visit) => {
      await utils.worker.listVisits.invalidate();
      setSelectedVisit(visit as Visit);
      formRef.current?.reset();
      setOutcome("no_answer");
      setAddressQuery("");
      setSelectedPoint(null);
      setSelectedPointLabel(null);
      toast.success("Visit saved to the Calgary map");
    },
    onError: (error) => toast.error(error.message || "Could not save this visit"),
  });

  const visits = useMemo(() => [...offlineVisits, ...((visitsQuery.data ?? []) as Visit[])], [offlineVisits, visitsQuery.data]);
  const soldJobs = useMemo(() => visits.filter((visit) => visit.outcome === "sold").sort((a, b) => Number(new Date(a.scheduledAt ?? 0)) - Number(new Date(b.scheduledAt ?? 0))), [visits]);
  const visibleVisits = useMemo(() => {
    const query = addressFilter.trim().toLowerCase();
    return query ? visits.filter((visit) => `${visit.address} ${visit.customerName ?? ""}`.toLowerCase().includes(query)) : visits;
  }, [addressFilter, visits]);

  useEffect(() => {
    if (portalLocation === "/team/jobs") {
      window.setTimeout(() => document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }, [portalLocation]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isOnline || offlineVisits.length === 0 || createVisit.isPending) return;
    let cancelled = false;
    const sync = async () => {
      const remaining = [...offlineVisits];
      for (const visit of offlineVisits) {
        try {
          await createVisit.mutateAsync({
            address: visit.address,
            city: visit.city,
            postalCode: visit.postalCode || undefined,
            latitude: visit.latitude,
            longitude: visit.longitude,
            outcome: visit.outcome,
            customerName: visit.customerName || undefined,
            phone: visit.phone || undefined,
            service: visit.service || undefined,
            notes: visit.notes || undefined,
            scheduledAt: visit.scheduledAt ? new Date(visit.scheduledAt).getTime() : null,
          });
          const index = remaining.findIndex((item) => item.id === visit.id);
          if (index >= 0) remaining.splice(index, 1);
          if (!cancelled) {
            setOfflineVisits([...remaining]);
            writeOfflineVisits(remaining);
          }
        } catch {
          break;
        }
      }
      if (!cancelled && remaining.length < offlineVisits.length) toast.success("Offline door visits synced");
    };
    void sync();
    return () => { cancelled = true; };
  }, [createVisit, isOnline, offlineVisits]);

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];
    visits.forEach((visit) => {
      const meta = outcomeMeta[visit.outcome];
      const marker = new google.maps.Marker({
        map: mapRef.current,
        position: { lat: visit.latitude, lng: visit.longitude },
        title: `${meta.label}: ${visit.address}`,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 9, fillColor: meta.color, fillOpacity: 1, strokeColor: "#ffffff", strokeWeight: 3 },
      });
      marker.addListener("click", () => {
        setSelectedVisit(visit);
        mapRef.current?.panTo({ lat: visit.latitude, lng: visit.longitude });
      });
      markersRef.current.push(marker);
    });
    return () => {
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
    };
  }, [mapReady, visits]);

  async function geocodeAddress(address: string) {
    if (!window.google || !mapRef.current) throw new Error("The map is still loading. Try again in a moment.");
    const geocoder = new google.maps.Geocoder();
    return new Promise<google.maps.LatLngLiteral>((resolve, reject) => {
      geocoder.geocode({ address: `${address}, Calgary, Alberta` }, (results, status) => {
        const location = results?.[0]?.geometry.location;
        if (status === "OK" && location) resolve({ lat: location.lat(), lng: location.lng() });
        else reject(new Error("We could not find that Calgary address. Check the street and try again."));
      });
    });
  }

  async function reverseGeocodePoint(point: google.maps.LatLngLiteral) {
    if (!window.google) return "Map pin selected";
    const geocoder = new google.maps.Geocoder();
    return new Promise<string>((resolve) => {
      geocoder.geocode({ location: point }, (results, status) => {
        if (status === "OK" && results?.[0]?.formatted_address) resolve(results[0].formatted_address.replace(/, Canada$/, ""));
        else resolve("Map pin selected");
      });
    });
  }

  async function handleMapTap(point: google.maps.LatLngLiteral) {
    setSelectedVisit(null);
    setSelectedPoint(point);
    const label = isOnline ? await reverseGeocodePoint(point) : "Map pin selected (offline)";
    setSelectedPointLabel(label);
    setAddressQuery(label);
  }

  function chooseDoorOutcome(nextOutcome: Outcome, visit?: Visit) {
    setOutcome(nextOutcome);
    if (visit) {
      setSelectedVisit(visit);
      setSelectedPoint({ lat: visit.latitude, lng: visit.longitude });
      setSelectedPointLabel(visit.address);
      setAddressQuery(visit.address);
    }
    window.setTimeout(() => document.getElementById("log-visit")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const address = String(form.get("address") || "").trim();
    if (!address) return;
    try {
      const point = selectedPoint ?? (isOnline ? await geocodeAddress(address) : CALGARY);
      const scheduledValue = outcome === "sold" ? String(form.get("scheduledAt") || "") : "";
      const visitInput = {
        address,
        city: "Calgary",
        postalCode: String(form.get("postalCode") || "") || undefined,
        latitude: point.lat,
        longitude: point.lng,
        outcome,
        customerName: String(form.get("customerName") || "") || undefined,
        phone: String(form.get("phone") || "") || undefined,
        service: String(form.get("service") || "") || undefined,
        notes: String(form.get("notes") || "") || undefined,
        scheduledAt: scheduledValue ? new Date(scheduledValue).getTime() : null,
      };
      if (!isOnline) {
        const localVisit: Visit = {
          ...visitInput,
          id: -Date.now(),
          postalCode: visitInput.postalCode || null,
          customerName: visitInput.customerName || null,
          phone: visitInput.phone || null,
          service: visitInput.service || null,
          notes: visitInput.notes || null,
          scheduledAt: visitInput.scheduledAt,
          createdAt: Date.now(),
        };
        const nextOffline = [localVisit, ...offlineVisits];
        setOfflineVisits(nextOffline);
        writeOfflineVisits(nextOffline);
        formRef.current?.reset();
        setOutcome("no_answer");
        setAddressQuery("");
        setSelectedVisit(localVisit);
        toast.success("Saved offline — it will sync when you reconnect");
      } else {
        createVisit.mutate(visitInput);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not find that address");
    }
  }

  function focusVisit(visit: Visit) {
    setSelectedVisit(visit);
    mapRef.current?.panTo({ lat: visit.latitude, lng: visit.longitude });
    mapRef.current?.setZoom(17);
  }

  const stats = [
    { label: "Doors logged", value: visits.length, icon: Navigation, tone: "text-primary" },
    { label: "Sales acquired", value: soldJobs.length, icon: Check, tone: "text-[#1f7a62]" },
    { label: "Upcoming jobs", value: soldJobs.filter((job) => job.scheduledAt && new Date(job.scheduledAt).getTime() >= Date.now()).length, icon: Clock3, tone: "text-[#b57824]" },
    { label: "Team members", value: "—", icon: Users, tone: "text-[#5f6d78]" },
  ];

  return (
    <div className="min-h-screen bg-[#f4f1ea] text-[#19364d]">
      <div className="border-b border-[#d8d5cc] bg-[#fbfaf7] px-5 py-7 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#b57824]">True North field desk</p>
              <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#17384f] md:text-5xl">Calgary territory.</h1>
              <p className="mt-3 max-w-2xl text-sm text-[#5f6d78]">Mark every door, keep your team aligned, and turn a yes into a scheduled job before you leave the street.</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="border-[#bfc8ca] bg-transparent text-[#17384f]" onClick={() => setLocation("/")}><Home className="mr-2 h-4 w-4" /> Public site</Button>
              <Button className="bg-[#17384f] text-white hover:bg-[#214f6c]" onClick={() => document.getElementById("log-visit")?.scrollIntoView({ behavior: "smooth" })}><Plus className="mr-2 h-4 w-4" /> Log a door</Button>
            </div>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, tone }) => <Card key={label} className="rounded-sm border-[#dedbd3] bg-[#fbfaf7] p-4 shadow-none"><div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7a858d]">{label}</span><Icon className={cn("h-4 w-4", tone)} /></div><p className="mt-3 font-display text-3xl font-bold text-[#17384f]">{value}</p></Card>)}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1500px] space-y-8 px-5 py-7 md:px-10">
        {(!isOnline || offlineVisits.length > 0) && <div className={cn("flex items-start gap-3 rounded-sm border p-4 text-sm", isOnline ? "border-[#c5dcd4] bg-[#eef7f3] text-[#1f7a62]" : "border-[#e3d7bd] bg-[#fbf6e8] text-[#6c5a37]")}><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /><p><strong>{isOnline ? "Back online." : "Offline mode."}</strong> {offlineVisits.length > 0 ? `${offlineVisits.length} door visit${offlineVisits.length === 1 ? " is" : "s are"} queued and will sync automatically.` : "New door outcomes will be saved on this device and uploaded when Wi-Fi or data returns."}</p></div>}
        {user?.role === "admin" && (pendingAccessQuery.data?.length ?? 0) > 0 && <Card className="rounded-sm border-[#e3d7bd] bg-[#fffaf0] p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">Owner approval</p><h2 className="mt-1 font-display text-2xl font-bold text-[#17384f]">Worker access requests</h2><p className="mt-1 text-sm text-[#71808b]">Approve only people you want to see customer addresses and job details.</p></div><Badge className="border-0 bg-[#fbf3df] text-[#a26e1e]">{pendingAccessQuery.data?.length} waiting</Badge></div><div className="mt-4 grid gap-3 lg:grid-cols-2">{pendingAccessQuery.data?.map(({ access, user: requestUser }) => <div key={access.id} className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#eadfca] bg-white p-4"><div><p className="font-semibold text-[#17384f]">{requestUser.name || "Unnamed worker"}</p><p className="mt-1 text-sm text-[#71808b]">{requestUser.email || "No email provided"}</p><p className="mt-2 text-xs text-[#9a8b6b]">Requested {new Date(access.requestedAt).toLocaleString()}</p></div><div className="flex gap-2"><Button size="sm" className="bg-[#1f7a62] text-white hover:bg-[#17634f]" disabled={decideAccess.isPending} onClick={() => decideAccess.mutate({ id: access.id, status: "approved" })}><Check className="mr-1.5 h-4 w-4" /> Approve</Button><Button size="sm" variant="outline" className="border-[#d8d5cc] bg-transparent text-[#71808b]" disabled={decideAccess.isPending} onClick={() => decideAccess.mutate({ id: access.id, status: "denied" })}>Deny</Button></div></div>)}</div></Card>}
        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_420px]">
          <Card className="overflow-hidden rounded-sm border-[#d8d5cc] bg-white p-0 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e1d9] px-5 py-4">
              <div><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#b57824]" /><h2 className="font-display text-2xl font-bold text-[#17384f]">Door coverage map</h2></div><p className="mt-1 text-sm text-[#71808b]">Tap a logged marker to review it, or tap any house area to start a new door log.</p></div>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#c28b36]" /> No answer</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#7b8792]" /> Not interested</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#1f7a62]" /> Sold</span></div>
            </div>
            <MapView className="h-[540px]" initialCenter={CALGARY} initialZoom={12} onMapClick={handleMapTap} onMapReady={(map) => { mapRef.current = map; setMapReady(true); }} />
            {(selectedVisit || selectedPointLabel) && <div className="border-t border-[#e4e1d9] bg-[#f7f5ef] px-5 py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8b959c]">{selectedVisit ? "Selected property" : "New house selected"}</p><h3 className="mt-1 text-lg font-semibold text-[#17384f]">{selectedVisit?.address || selectedPointLabel}</h3><p className="mt-1 text-sm text-[#71808b]">{selectedVisit ? `${selectedVisit.customerName || "No customer name recorded"}${selectedVisit.phone ? ` · ${selectedVisit.phone}` : ""}` : "Choose the door outcome below, then add client details."}</p></div><div className="flex items-center gap-2">{selectedVisit && outcomeBadge(selectedVisit.outcome)}<button aria-label="Close selected property" className="rounded-full p-1 text-[#71808b] hover:bg-white" onClick={() => { setSelectedVisit(null); setSelectedPoint(null); setSelectedPointLabel(null); }}><X className="h-4 w-4" /></button></div></div><div className="mt-4 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs font-bold uppercase tracking-[0.12em] text-[#71808b]">Log as</span>{(Object.keys(outcomeMeta) as Outcome[]).map((key) => { const MetaIcon = outcomeMeta[key].icon; return <Button key={key} type="button" size="sm" variant="outline" className="border-[#cfd5d3] bg-white text-[#17384f] hover:border-[#17384f]" onClick={() => chooseDoorOutcome(key, selectedVisit || undefined)}><MetaIcon className="mr-1.5 h-3.5 w-3.5" /> {outcomeMeta[key].short}</Button>; })}<Button type="button" size="sm" className="ml-auto bg-[#17384f] text-white hover:bg-[#214f6c]" onClick={() => chooseDoorOutcome(outcome, selectedVisit || undefined)}>Add details</Button></div>{selectedVisit && <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#53636e]"><span>{selectedVisit.service || "Service not specified"}</span>{selectedVisit.scheduledAt && <span className="flex items-center gap-1.5"><Clock3 className="h-4 w-4 text-[#b57824]" /> {displayDate(selectedVisit.scheduledAt)}</span>}{selectedVisit.notes && <span className="max-w-xl truncate">{selectedVisit.notes}</span>}</div>}</div>}
          </Card>

          <Card id="log-visit" className="rounded-sm border-[#d8d5cc] bg-[#fbfaf7] p-6 shadow-sm">
            <div className="mb-5"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">Field entry</p><h2 className="mt-2 font-display text-3xl font-bold text-[#17384f]">Log a door</h2><p className="mt-2 text-sm leading-relaxed text-[#71808b]">Save the outcome while you are standing there. Sold doors can be scheduled immediately.</p></div>
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
              <div><label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">Outcome</label><div className="grid grid-cols-3 gap-2">{(Object.keys(outcomeMeta) as Outcome[]).map((key) => { const MetaIcon = outcomeMeta[key].icon; return <button key={key} type="button" onClick={() => setOutcome(key)} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 rounded-sm border text-xs font-semibold transition-colors", outcome === key ? "border-[#17384f] bg-[#17384f] text-white" : "border-[#d8d5cc] bg-white text-[#53636e] hover:border-[#9eabb0]")}><MetaIcon className="h-4 w-4" />{outcomeMeta[key].short}</button>; })}</div></div>
              <div><label htmlFor="address" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">House address *</label><div className="relative"><MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#8b959c]" /><Input id="address" name="address" required placeholder="1234 5 Street SW" className="border-[#d0d5d4] bg-white pl-9" value={addressQuery} onChange={(event) => { setAddressQuery(event.target.value); setSelectedPoint(null); setSelectedPointLabel(null); }} /></div><p className="mt-1 text-[11px] text-[#8b959c]">We use the address to place the marker on Calgary’s map.</p></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><label htmlFor="customerName" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">Customer name</label><Input id="customerName" name="customerName" placeholder="Optional" className="border-[#d0d5d4] bg-white" /></div><div><label htmlFor="phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">Phone</label><Input id="phone" name="phone" type="tel" placeholder="587-555-0123" className="border-[#d0d5d4] bg-white" /></div></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><label htmlFor="service" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">Service</label><Select name="service"><SelectTrigger className="border-[#d0d5d4] bg-white"><SelectValue placeholder="Choose service" /></SelectTrigger><SelectContent><SelectItem value="Window cleaning">Window cleaning</SelectItem><SelectItem value="Gutter cleaning">Gutter cleaning</SelectItem><SelectItem value="Screen cleaning & repair">Screen cleaning & repair</SelectItem><SelectItem value="Siding cleaning">Siding cleaning</SelectItem><SelectItem value="Multiple services">Multiple services</SelectItem></SelectContent></Select></div><div><label htmlFor="postalCode" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">Postal code</label><Input id="postalCode" name="postalCode" placeholder="Optional" className="border-[#d0d5d4] bg-white" /></div></div>
              {outcome === "sold" && <div className="rounded-sm border border-[#c5dcd4] bg-[#eef7f3] p-3"><div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f7a62]"><Clock3 className="h-4 w-4" /> Schedule the work</div><input required name="scheduledAt" type="datetime-local" className="w-full border border-[#b9d4ca] bg-white px-3 py-2.5 text-sm text-[#17384f] outline-none focus:border-[#1f7a62]" /><p className="mt-1.5 text-[11px] text-[#5b7a6e]">Choose the customer’s preferred date and time.</p></div>}
              <div><label htmlFor="notes" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#53636e]">Notes</label><Textarea id="notes" name="notes" rows={3} placeholder="Access notes, estimate details, or follow-up reminders" className="resize-none border-[#d0d5d4] bg-white" /></div>
              <Button type="submit" disabled={createVisit.isPending} className="w-full bg-[#17384f] text-white hover:bg-[#214f6c]"><Save className="mr-2 h-4 w-4" />{createVisit.isPending ? "Saving visit…" : "Save to map"}</Button>
            </form>
          </Card>
        </section>

        <section id="jobs" className="grid scroll-mt-6 gap-6 lg:grid-cols-[1.15fr_.85fr]">
          <Card className="rounded-sm border-[#d8d5cc] bg-white p-6 shadow-sm"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">Work acquired</p><h2 className="mt-2 font-display text-3xl font-bold text-[#17384f]">Upcoming jobs</h2></div><Badge className="border-0 bg-[#eef7f3] text-[#1f7a62]">{soldJobs.length} sold</Badge></div><div className="mt-5 space-y-3">{soldJobs.length === 0 ? <div className="rounded-sm border border-dashed border-[#d8d5cc] bg-[#fbfaf7] p-8 text-center"><Check className="mx-auto h-7 w-7 text-[#b57824]" /><p className="mt-3 font-semibold text-[#17384f]">No acquired jobs yet</p><p className="mt-1 text-sm text-[#71808b]">When a homeowner says yes, save the door as Sold and pick a time.</p></div> : soldJobs.map((job) => <button key={job.id} type="button" onClick={() => focusVisit(job)} className="flex w-full items-start justify-between gap-4 rounded-sm border border-[#e3e0d8] bg-[#fbfaf7] p-4 text-left transition-colors hover:border-[#aebcc0]"><div className="flex min-w-0 gap-3"><div className="mt-0.5 rounded-full bg-[#eef7f3] p-2 text-[#1f7a62]"><Check className="h-4 w-4" /></div><div className="min-w-0"><p className="truncate font-semibold text-[#17384f]">{job.address}</p><p className="mt-1 text-sm text-[#71808b]">{job.customerName || "Customer name not added"}{job.phone ? ` · ${job.phone}` : ""}</p><p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#53636e]"><Clock3 className="h-3.5 w-3.5 text-[#b57824]" /> {displayDate(job.scheduledAt)}</p></div></div><span className="hidden shrink-0 text-xs font-semibold text-[#1f7a62] sm:block">Open map</span></button>)}</div></Card>

          <Card className="rounded-sm border-[#d8d5cc] bg-[#17384f] p-6 text-white shadow-sm"><div className="flex items-center justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#d9b36c]">Street history</p><h2 className="mt-2 font-display text-3xl font-bold text-white">Recent doors</h2></div><Search className="h-5 w-5 text-[#d9b36c]" /></div><div className="relative mt-5"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-white/45" /><Input value={addressFilter} onChange={(event) => setAddressFilter(event.target.value)} placeholder="Search address or name" className="border-white/15 bg-white/10 pl-9 text-white placeholder:text-white/45" /></div><div className="mt-4 max-h-[360px] space-y-2 overflow-auto pr-1">{visibleVisits.length === 0 ? <div className="rounded-sm border border-white/10 p-5 text-sm text-white/60">No door visits match that search.</div> : visibleVisits.map((visit) => <button key={visit.id} type="button" onClick={() => focusVisit(visit)} className="flex w-full items-center justify-between gap-3 rounded-sm border border-white/10 bg-white/5 p-3 text-left hover:bg-white/10"><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{visit.address}</p><p className="mt-1 truncate text-xs text-white/55">{visit.customerName || "No name recorded"}</p></div>{outcomeBadge(visit.outcome)}</button>)}</div></Card>
        </section>

        <div className="flex items-start gap-3 rounded-sm border border-[#e3d7bd] bg-[#fbf6e8] p-4 text-sm text-[#6c5a37]"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#b57824]" /><p>Only logged-in team members can view this field desk. Keep customer contact details inside the portal and use the map to plan the next street.</p></div>
      </main>
    </div>
  );
}

export default function WorkerPortal() {
  return <DashboardLayout><WorkerPortalGate /></DashboardLayout>;
}

function WorkerPortalGate() {
  const { user, loading } = useAuth();
  const accessQuery = trpc.worker.accessStatus.useQuery(undefined, { enabled: Boolean(user), refetchOnWindowFocus: false });

  if (loading || (user && accessQuery.isLoading)) return <div className="min-h-screen bg-[#f4f1ea]" />;
  if (!user) return null;
  if (user.role !== "admin" && accessQuery.data?.status !== "approved") return <WorkerAccessCard compact />;
  return <WorkerPortalContent />;
}
