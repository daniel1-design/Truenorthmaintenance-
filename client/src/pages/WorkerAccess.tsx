import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowRight, CheckCircle2, Clock3, Home, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export function WorkerAccessCard({ compact = false }: { compact?: boolean }) {
  const [, setLocation] = useLocation();
  const { user, loading } = useAuth();
  const accessQuery = trpc.worker.accessStatus.useQuery(undefined, { enabled: Boolean(user), refetchOnWindowFocus: false });
  const requestAccess = trpc.worker.requestAccess.useMutation({
    onSuccess: async (result) => {
      await accessQuery.refetch();
      if (result.created) toast.success("Access request sent for approval");
    },
    onError: (error) => toast.error(error.message || "Could not submit your access request"),
  });

  if (loading) return <div className="min-h-[360px] bg-[#f4f1ea]" />;

  const status = accessQuery.data?.status;
  const isApproved = status === "approved";
  const isPending = status === "pending";
  const isDenied = status === "denied";

  return (
    <div className={compact ? "" : "min-h-screen bg-[#f4f1ea] px-5 py-12 md:px-10"}>
      <div className={compact ? "" : "mx-auto flex max-w-xl items-center justify-center"}>
        <Card className="w-full rounded-sm border-[#d8d5cc] bg-[#fbfaf7] p-7 text-center shadow-sm md:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8eef0] text-[#17384f]"><ShieldCheck className="h-7 w-7" /></div>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-[#b57824]">True North worker access</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#17384f]">Private field desk</h1>
          {!user ? (
            <>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#71808b]">Create an account or sign in to request access. Daniel will review new worker requests before anyone can see the private door tracker or customer records.</p>
              <Button onClick={() => startLogin()} className="mt-7 bg-[#17384f] text-white hover:bg-[#214f6c]">Sign up or sign in <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </>
          ) : isApproved ? (
            <>
              <div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-[#eef7f3] px-3 py-1.5 text-sm font-semibold text-[#1f7a62]"><CheckCircle2 className="h-4 w-4" /> Access approved</div>
              <p className="mt-4 text-sm text-[#71808b]">You can now see available Grinder houses, take a job, and mark it shoveled when you finish.</p>
              <Button onClick={() => setLocation("/team/grinder")} className="mt-7 bg-[#17384f] text-white hover:bg-[#214f6c]">Open Grinder jobs <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </>
          ) : isPending ? (
            <>
              <div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full bg-[#fbf3df] px-3 py-1.5 text-sm font-semibold text-[#a26e1e]"><Clock3 className="h-4 w-4" /> Waiting for approval</div>
              <p className="mt-4 text-sm leading-relaxed text-[#71808b]">Your request is with Daniel now. You can return here later to check whether access has been approved.</p>
            </>
          ) : isDenied ? (
            <>
              <p className="mt-6 text-sm leading-relaxed text-[#71808b]">This account was not approved for the worker portal. Contact Daniel if you think this was a mistake.</p>
              <a href="mailto:info.truenorthmaintenance.ca@gmail.com" className="mt-6 inline-flex text-sm font-semibold text-[#17384f] underline underline-offset-4">Email True North</a>
            </>
          ) : (
            <>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#71808b]">The field desk is private. Request access and Daniel will approve or deny your worker account.</p>
              <Button onClick={() => requestAccess.mutate()} disabled={requestAccess.isPending} className="mt-7 bg-[#17384f] text-white hover:bg-[#214f6c]">{requestAccess.isPending ? "Sending request…" : "Request worker access"} <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </>
          )}
          {!compact && <button type="button" onClick={() => setLocation("/")} className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#71808b] hover:text-[#17384f]"><Home className="h-3.5 w-3.5" /> Back to public website</button>}
        </Card>
      </div>
    </div>
  );
}

export default function WorkerAccess() {
  return <WorkerAccessCard />;
}
