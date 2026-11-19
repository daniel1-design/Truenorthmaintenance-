import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Check, Copy, Plus, Snowflake } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";

const statusLabels: Record<string, string> = { offered: "Waiting for customer", accepted: "Ready to take", declined: "Declined", assigned: "Taken by a worker", shoveled: "Shoveled", cancelled: "Cancelled" };

export default function GrinderOperations() {
  const { user, loading } = useAuth();
  const access = trpc.worker.accessStatus.useQuery(undefined, { enabled: Boolean(user), refetchOnWindowFocus: false });
  if (loading || (user && access.isLoading)) return <div className="min-h-screen bg-[#f4f1ea]" />;
  if (!user) return null;
  if (user.role !== "admin" && access.data?.status !== "approved") return <DashboardLayout><div className="rounded-sm border border-[#e3d7bd] bg-[#fffaf0] p-6 text-sm text-[#6c5a37]">Your worker access must be approved before you can view Grinder houses and jobs.</div></DashboardLayout>;
  return <DashboardLayout><GrinderOperationsContent /></DashboardLayout>;
}

function GrinderOperationsContent() {
  const { user } = useAuth();
  const houses = trpc.grinder.listHouses.useQuery(undefined, { refetchOnWindowFocus: false });
  const jobs = trpc.grinder.listJobs.useQuery(undefined, { refetchOnWindowFocus: false });
  const utils = trpc.useUtils();
  const [showHouseForm, setShowHouseForm] = useState(false);
  const [snowDate, setSnowDate] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const createHouse = trpc.grinder.createHouse.useMutation({ onSuccess: async () => { await utils.grinder.listHouses.invalidate(); setShowHouseForm(false); toast.success("House added to Grinder list"); }, onError: e => toast.error(e.message) });
  const createJobs = trpc.grinder.createSnowDayJobs.useMutation({ onSuccess: async () => { await utils.grinder.listJobs.invalidate(); setSelectedIds([]); toast.success("Snow-day jobs created"); }, onError: e => toast.error(e.message) });
  const updateJob = trpc.grinder.updateJob.useMutation({ onSuccess: () => utils.grinder.listJobs.invalidate(), onError: e => toast.error(e.message) });
  const activeHouses = useMemo(() => houses.data ?? [], [houses.data]);
  const jobRows = jobs.data ?? [];
  const availableJobs = jobRows.filter(({ job }) => job.status === "accepted" && !job.assignedTo);
  const myJobs = jobRows.filter(({ job }) => job.assignedTo === user?.id);

  function submitHouse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const areas = String(form.get("snowAreas") || "").split(",").map(v => v.trim()).filter(Boolean) as ("walkway" | "steps" | "driveway" | "sidewalk")[];
    createHouse.mutate({ name: String(form.get("name") || ""), address: String(form.get("address") || ""), postalCode: String(form.get("postalCode") || ""), email: String(form.get("email") || ""), phone: String(form.get("phone") || ""), preferredContact: String(form.get("preferredContact") || "phone") as "phone" | "email" | "text", snowAreas: areas, notes: String(form.get("notes") || "") || undefined });
  }

  function createSnowJobs() {
    if (!snowDate || selectedIds.length === 0) return toast.error("Choose a snow date and at least one house");
    createJobs.mutate({ houseIds: selectedIds, snowDate: new Date(snowDate).getTime() });
  }

  function JobCard({ row, workerAction }: { row: NonNullable<typeof jobs.data>[number]; workerAction?: "take" | "shovel" }) {
    const { job, house } = row;
    return <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#e3e0d8] bg-[#fbfaf7] p-4"><div><p className="font-semibold text-[#17384f]">{house.address}</p><p className="mt-1 text-sm text-[#71808b]">{house.name} · {house.phone}</p><p className="mt-1 text-xs text-[#8b959c]">Snow day: {new Date(job.snowDate).toLocaleString()}</p>{user?.role === "admin" && <button className="mt-2 inline-flex items-center gap-1 text-xs text-[#53636e] underline" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/grinder/respond/${job.responseToken}`); toast.success("Customer response link copied"); }}><Copy className="h-3 w-3" /> Copy response link</button>}</div><div className="flex flex-wrap items-center gap-2"><Badge className="border-0 bg-[#eef7f3] text-[#1f7a62]">{statusLabels[job.status]}</Badge>{workerAction === "take" && <Button size="sm" onClick={() => updateJob.mutate({ id: job.id, status: "assigned" })}>Take this job</Button>}{workerAction === "shovel" && <Button size="sm" className="bg-[#1f7a62] text-white hover:bg-[#17634f]" onClick={() => updateJob.mutate({ id: job.id, status: "shoveled" })}><Check className="mr-1 h-4 w-4" /> Mark shoveled</Button>}</div></div>;
  }

  return <div className="min-h-screen bg-[#f4f1ea] p-5 text-[#19364d] md:p-10"><div className="mx-auto max-w-6xl space-y-7"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#b57824]">The Grinder · worker dispatch</p><h1 className="mt-2 font-display text-4xl font-bold text-[#17384f]">Your snow jobs.</h1><p className="mt-2 max-w-2xl text-sm text-[#71808b]">Check available houses, take a job, then mark it shoveled when you finish.</p></div>{user?.role === "admin" && <Button onClick={() => setShowHouseForm(v => !v)} className="bg-[#17384f] text-white hover:bg-[#214f6c]"><Plus className="mr-2 h-4 w-4" /> Add house</Button>}</header>

    {user?.role !== "admin" && <Card className="rounded-sm border-[#c5dcd4] bg-[#eef7f3] p-5"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1f7a62]">Worker instructions</p><h2 className="mt-1 font-display text-2xl font-bold text-[#17384f]">Take a house when you’re ready.</h2><p className="mt-2 text-sm text-[#536d65]">Available jobs are open to the team. Once you tap <strong>Take this job</strong>, the house becomes yours and moves into My jobs.</p></Card>}

    {user?.role === "admin" && showHouseForm && <Card className="rounded-sm border-[#d8d5cc] bg-[#fbfaf7] p-6"><h2 className="font-display text-2xl font-bold text-[#17384f]">Add Grinder house</h2><form onSubmit={submitHouse} className="mt-4 grid gap-3 md:grid-cols-2"><Input name="name" required placeholder="Homeowner name" /><Input name="address" required placeholder="House address" /><Input name="postalCode" required placeholder="Postal code" /><Input name="email" required type="email" placeholder="Email" /><Input name="phone" required placeholder="Phone" /><select name="preferredContact" className="h-10 rounded-md border border-[#d0d5d4] bg-white px-3 text-sm"><option value="phone">Preferred: phone</option><option value="text">Preferred: text</option><option value="email">Preferred: email</option></select><Input name="snowAreas" required placeholder="Areas: driveway, walkway" /><Textarea name="notes" placeholder="Notes or access details" className="md:col-span-2" /><div className="flex gap-2 md:col-span-2"><Button type="submit" disabled={createHouse.isPending} className="bg-[#1f7a62] text-white">Save house</Button><Button type="button" variant="outline" onClick={() => setShowHouseForm(false)}>Cancel</Button></div></form></Card>}

    <section className="grid gap-6 lg:grid-cols-2"><Card className="rounded-sm border-[#d8d5cc] bg-white p-6"><div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">Open work</p><h2 className="mt-1 font-display text-3xl font-bold text-[#17384f]">Available jobs</h2></div><Badge className="border-0 bg-[#fbf3df] text-[#a26e1e]">{availableJobs.length} ready</Badge></div><div className="mt-5 space-y-3">{availableJobs.length === 0 ? <p className="rounded-sm border border-dashed border-[#d8d5cc] bg-[#fbfaf7] p-6 text-sm text-[#71808b]">No houses are waiting for a worker right now.</p> : availableJobs.map(row => <JobCard key={row.job.id} row={row} workerAction="take" />)}</div></Card><Card className="rounded-sm border-[#d8d5cc] bg-white p-6"><div className="flex items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">Your route</p><h2 className="mt-1 font-display text-3xl font-bold text-[#17384f]">My jobs</h2></div><Badge className="border-0 bg-[#eef7f3] text-[#1f7a62]">{myJobs.length} assigned</Badge></div><div className="mt-5 space-y-3">{myJobs.length === 0 ? <p className="rounded-sm border border-dashed border-[#d8d5cc] bg-[#fbfaf7] p-6 text-sm text-[#71808b]">You haven’t taken a house yet.</p> : myJobs.map(row => <JobCard key={row.job.id} row={row} workerAction={row.job.status === "assigned" ? "shovel" : undefined} />)}</div></Card></section>

    {user?.role === "admin" && <Card className="rounded-sm border-[#d8d5cc] bg-white p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">Owner controls</p><h2 className="mt-1 font-display text-3xl font-bold text-[#17384f]">Create a snow-day run</h2><p className="mt-1 text-sm text-[#71808b]">Select houses below, choose the snow date, then create the jobs workers can take.</p></div><Badge className="border-0 bg-[#eef7f3] text-[#1f7a62]">{activeHouses.length} enrolled</Badge></div><div className="mt-5 grid gap-3 md:grid-cols-2">{activeHouses.map(house => <label key={house.id} className="flex gap-3 rounded-sm border border-[#e3e0d8] bg-[#fbfaf7] p-4"><input type="checkbox" checked={selectedIds.includes(house.id)} onChange={e => setSelectedIds(ids => e.target.checked ? [...ids, house.id] : ids.filter(id => id !== house.id))} className="mt-1" /><span><strong className="block text-[#17384f]">{house.address}</strong><span className="mt-1 block text-sm text-[#71808b]">{house.name} · {house.phone}</span></span></label>)}</div><div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#e3e0d8] pt-5"><input type="datetime-local" value={snowDate} onChange={e => setSnowDate(e.target.value)} className="h-10 rounded-md border border-[#d0d5d4] bg-white px-3 text-sm" /><Button onClick={createSnowJobs} disabled={createJobs.isPending} className="bg-[#b57824] text-white hover:bg-[#98641c]"><Snowflake className="mr-2 h-4 w-4" /> Create jobs for selected houses</Button></div></Card>}
  </div></div>;
}
