import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Check, X } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function GrinderResponse() {
  const [location] = useLocation();
  const token = location.split("/").filter(Boolean).pop() || "";
  const respond = trpc.grinder.respondToJob.useMutation({ onSuccess: (_, variables) => toast.success(variables.response === "accepted" ? "Thanks — your snow-day request is accepted." : "Thanks — we recorded your decline."), onError: e => toast.error(e.message) });
  return <main className="flex min-h-screen items-center justify-center bg-[#f4f1ea] p-5"><Card className="w-full max-w-lg rounded-sm border-[#d8d5cc] bg-[#fbfaf7] p-8 text-center"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">True North · The Grinder</p><h1 className="mt-3 font-display text-3xl font-bold text-[#17384f]">Do you need snow clearing today?</h1><p className="mt-3 text-sm leading-relaxed text-[#71808b]">Choose an option below and True North will update the student snow-shovelling team.</p><div className="mt-7 grid gap-3 sm:grid-cols-2"><Button disabled={respond.isPending} onClick={() => respond.mutate({ token, response: "accepted" })} className="bg-[#1f7a62] text-white hover:bg-[#17634f]"><Check className="mr-2 h-4 w-4" /> Yes, please clear it</Button><Button disabled={respond.isPending} onClick={() => respond.mutate({ token, response: "declined" })} variant="outline" className="border-[#cfc9bd] bg-transparent text-[#53636e]"><X className="mr-2 h-4 w-4" /> No, not today</Button></div><p className="mt-6 text-xs text-[#8b959c]">If you decline but need help later, reply to the True North email or contact the team.</p></Card></main>;
}
