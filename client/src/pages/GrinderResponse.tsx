import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Check, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function GrinderResponse() {
  const [location] = useLocation();
  const token = location.split("/").filter(Boolean).pop() || "";
  const [complete, setComplete] = useState<"accepted" | "declined" | null>(null);
  const respond = trpc.grinder.respondToJob.useMutation({ onSuccess: (_, variables) => { setComplete(variables.response); toast.success("Your response was recorded."); }, onError: e => toast.error(e.message) });
  const decline = (note: "later" | "myself" | "contact") => respond.mutate({ token, response: "declined", note });

  return <main className="flex min-h-screen items-center justify-center bg-[#f4f1ea] p-5"><Card className="w-full max-w-lg rounded-sm border-[#d8d5cc] bg-[#fbfaf7] p-8 text-center"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b57824]">True North · The Grinder</p>{complete === "accepted" ? <><h1 className="mt-3 font-display text-3xl font-bold text-[#17384f]">You’re on the list.</h1><p className="mt-3 text-sm leading-relaxed text-[#71808b]">Thanks — we’ll add your house to today’s work list and confirm the student team’s availability.</p></> : complete === "declined" ? <><h1 className="mt-3 font-display text-3xl font-bold text-[#17384f]">Got it.</h1><p className="mt-3 text-sm leading-relaxed text-[#71808b]">Your response has been saved. Thanks for letting us know.</p></> : <><h1 className="mt-3 font-display text-3xl font-bold text-[#17384f]">Do you need snow clearing today?</h1><p className="mt-3 text-sm leading-relaxed text-[#71808b]">Choose an option below and True North will update the student snow-shovelling team.</p><div className="mt-7 grid gap-3"><Button disabled={respond.isPending} onClick={() => respond.mutate({ token, response: "accepted" })} className="bg-[#1f7a62] text-white hover:bg-[#17634f]"><Check className="mr-2 h-4 w-4" /> Yes, please clear it</Button><Button disabled={respond.isPending} onClick={() => decline("later")} variant="outline" className="border-[#cfc9bd] bg-transparent text-[#53636e]">Not today — ask me another time</Button><Button disabled={respond.isPending} onClick={() => decline("myself")} variant="outline" className="border-[#cfc9bd] bg-transparent text-[#53636e]"><X className="mr-2 h-4 w-4" /> I’ll do it myself</Button><Button disabled={respond.isPending} onClick={() => decline("contact")} variant="outline" className="border-[#b57824] bg-transparent text-[#a26e1e]"><MessageCircle className="mr-2 h-4 w-4" /> I’m declining, but contact me</Button></div><p className="mt-6 text-xs text-[#8b959c]">Your choice is saved for this snow-day request.</p></>}</Card></main>;
}
