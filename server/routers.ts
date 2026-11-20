import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { notifyOwner } from "./_core/notification";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  decideWorkerAccess,
  ensureWorkerAccess,
  getWorkerAccess,
  insertDoorVisit,
  insertGrinderHouse,
  insertGrinderJob,
  getGrinderJobByToken,
  getGrinderJobById,
  listGrinderHouses,
  listGrinderJobs,
  listDoorVisits,
  listPendingWorkerAccess,
  updateDoorVisit,
  updateGrinderJob,
} from "./db";
import { storagePut } from "./storage";
import { sendThroughGrinderBridge } from "./emailBridge";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin approval is required." });
  }
  return next();
});

const approvedWorkerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role === "admin") return next();
  const access = await getWorkerAccess(ctx.user.id);
  if (access?.access.status !== "approved") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Your worker access is waiting for approval." });
  }
  return next();
});

export const visitInput = z.object({
  address: z.string().min(3).max(320),
  city: z.string().max(120).default("Calgary"),
  postalCode: z.string().max(16).optional(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  outcome: z.enum(["no_answer", "not_interested", "sold"]),
  customerName: z.string().max(160).optional(),
  phone: z.string().max(32).optional(),
  service: z.string().max(160).optional(),
  notes: z.string().max(4000).optional(),
  scheduledAt: z.number().int().positive().optional().nullable(),
});

const grinderSignupInput = z.object({
  name: z.string().min(2).max(160),
  address: z.string().min(5).max(320),
  postalCode: z.string().min(3).max(16),
  email: z.string().email().max(320),
  phone: z.string().min(7).max(32),
  preferredContact: z.enum(["phone", "email", "text"]),
  snowAreas: z.array(z.enum(["walkway", "steps", "driveway", "sidewalk"])).min(1).max(4),
  notes: z.string().max(2000).optional(),
});

export const grinderHouseInput = z.object({
  name: z.string().min(2).max(160),
  address: z.string().min(5).max(320),
  postalCode: z.string().min(3).max(16),
  email: z.string().email().max(320),
  phone: z.string().min(7).max(32),
  preferredContact: z.enum(["phone", "email", "text"]),
  snowAreas: z.array(z.enum(["walkway", "steps", "driveway", "sidewalk"])).min(1).max(4),
  notes: z.string().max(2000).optional(),
});

const grinderJobStatus = z.enum(["offered", "accepted", "declined", "assigned", "shoveled", "cancelled"]);

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  worker: router({
    accessStatus: protectedProcedure.query(({ ctx }) => {
      if (ctx.user.role === "admin") return { status: "approved" as const, access: null, isAdmin: true };
      return getWorkerAccess(ctx.user.id).then((result) => ({ status: result?.access.status ?? null, access: result?.access ?? null, isAdmin: false }));
    }),
    requestAccess: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role === "admin") return { status: "approved" as const, created: false };
      const existing = await getWorkerAccess(ctx.user.id);
      if (existing) return { status: existing.access.status, created: false };
      await ensureWorkerAccess(ctx.user.id);
      let ownerNotified = false;
      try {
        ownerNotified = await notifyOwner({
          title: "New True North worker access request",
          content: `A new worker is requesting access to the True North field desk.\n\nName: ${ctx.user.name || "Not provided"}\nEmail: ${ctx.user.email || "Not provided"}\n\nApprove or deny this request from the worker approvals area. Owner contact: info.truenorthmaintenance.ca@gmail.com`,
        });
      } catch (error) {
        console.warn("[WorkerAccess] Request saved but owner notification failed", error);
      }
      return { status: "pending" as const, created: true, ownerNotified };
    }),
    listPendingAccess: adminProcedure.query(() => listPendingWorkerAccess()),
    decideAccess: adminProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["approved", "denied"]) })).mutation(({ input, ctx }) => decideWorkerAccess(input.id, input.status, ctx.user.id)),
    listVisits: approvedWorkerProcedure.query(() => listDoorVisits()),
    createVisit: approvedWorkerProcedure.input(visitInput).mutation(({ input, ctx }) =>
      insertDoorVisit({
        ...input,
        createdBy: ctx.user.id,
        postalCode: input.postalCode || null,
        customerName: input.customerName || null,
        phone: input.phone || null,
        service: input.service || null,
        notes: input.notes || null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      }),
    ),
    updateVisit: approvedWorkerProcedure
      .input(visitInput.partial().extend({ id: z.number().int().positive() }))
      .mutation(({ input }) => {
        const { id, scheduledAt, ...rest } = input;
        return updateDoorVisit(id, {
          ...rest,
          scheduledAt: scheduledAt === undefined ? undefined : scheduledAt ? new Date(scheduledAt) : null,
        });
      }),
  }),
  grinder: router({
    listHouses: approvedWorkerProcedure.query(() => listGrinderHouses()),
    listJobs: approvedWorkerProcedure.query(() => listGrinderJobs()),
    createHouse: adminProcedure.input(grinderHouseInput).mutation(({ input }) => insertGrinderHouse({ ...input, snowAreas: input.snowAreas.join(", "), notes: input.notes || null })),
    createSnowDayJobs: adminProcedure.input(z.object({ houseIds: z.array(z.number().int().positive()).min(1), snowDate: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
      const created = await Promise.all(input.houseIds.map((houseId) => insertGrinderJob({ houseId, snowDate: new Date(input.snowDate), responseToken: randomUUID(), createdBy: ctx.user.id, status: "offered" })));
      let offersSent = 0;
      const origin = `${ctx.req.protocol}://${ctx.req.get("host")}`;
      for (const row of created) {
        try {
          const sent = await sendThroughGrinderBridge({
            to: row.house.email,
            subject: "Do you need snow clearing today?",
            body: [`Hi ${row.house.name},`, "", "Snow is in the forecast and The Grinder team is organizing snow clearing.", `Snow date: ${new Date(input.snowDate).toLocaleDateString()}`, "", `Accept: ${origin}/grinder/respond/${row.job.responseToken}`, `Decline: ${origin}/grinder/respond/${row.job.responseToken}`, "", "Please use the link above to tell us whether you need the house cleared today.", "True North Home Maintenance Services"].join("\n"),
          });
          if (sent) offersSent += 1;
        } catch (error) { console.warn("[Grinder] Offer saved but email failed", error); }
      }
      return { created: created.length, offersSent };
    }),
    updateJob: approvedWorkerProcedure.input(z.object({ id: z.number().int().positive(), status: grinderJobStatus, assignedTo: z.number().int().positive().nullable().optional(), workerNotes: z.string().max(4000).optional() })).mutation(async ({ input, ctx }) => {
      const { id, status, workerNotes } = input;
      const assignedTo = status === "assigned" ? ctx.user.id : input.assignedTo;
      const updated = await updateGrinderJob(id, {
        status,
        assignedTo,
        workerNotes,
        customerResponseAt: status === "accepted" || status === "declined" ? new Date() : undefined,
        completedAt: status === "shoveled" ? new Date() : status === "assigned" ? null : undefined,
        completedBy: status === "shoveled" ? ctx.user.id : undefined,
      });
      if (status === "shoveled" && updated) {
        const photoLines = [updated.job.beforePhotoUrl ? `Before photo: ${updated.job.beforePhotoUrl}` : "", updated.job.afterPhotoUrl ? `After photo: ${updated.job.afterPhotoUrl}` : ""].filter(Boolean).join("\n");
        const message = `The Grinder job at ${updated.house.address} has been completed by a worker.\n\n${photoLines}`;
        try { await sendThroughGrinderBridge({ to: "info.truenorthmaintenance.ca@gmail.com", subject: `Grinder job complete: ${updated.house.address}`, body: message }); } catch (error) { console.warn("[Grinder] Owner completion email failed", error); }
        try { await sendThroughGrinderBridge({ to: updated.house.email, subject: "Your snow clearing is complete", body: `Hi ${updated.house.name},\n\nYour house at ${updated.house.address} has been shoveled by The Grinder team.\n\nTrue North Home Maintenance Services` }); } catch (error) { console.warn("[Grinder] Homeowner completion email failed", error); }
      }
      return updated;
    }),
    uploadJobPhoto: approvedWorkerProcedure.input(z.object({ id: z.number().int().positive(), kind: z.enum(["before", "after"]), dataUrl: z.string().min(100).max(12_000_000), contentType: z.enum(["image/jpeg", "image/png", "image/webp"]) })).mutation(async ({ input, ctx }) => {
      const existing = await getGrinderJobById(input.id);
      if (!existing || (existing.job.assignedTo !== ctx.user.id && ctx.user.role !== "admin")) throw new TRPCError({ code: "FORBIDDEN", message: "This job is not assigned to you." });
      const match = input.dataUrl.match(/^data:[^;]+;base64,(.+)$/);
      if (!match) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid photo data." });
      const uploaded = await storagePut(`grinder/jobs/${input.id}/${input.kind}.jpg`, Buffer.from(match[1], "base64"), input.contentType);
      const field = input.kind === "before" ? "beforePhotoUrl" : "afterPhotoUrl";
      return updateGrinderJob(input.id, { [field]: uploaded.url });
    }),
    respondToJob: publicProcedure.input(z.object({ token: z.string().min(10).max(96), response: z.enum(["accepted", "declined"]), note: z.enum(["later", "myself", "contact"]).optional() })).mutation(async ({ input }) => {
      const existing = await getGrinderJobByToken(input.token);
      if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "This snow-day request is no longer available." });
      const updated = await updateGrinderJob(existing.job.id, { status: input.response, customerResponseAt: new Date(), customerResponseNote: input.note || null });
      if (input.response === "declined" && input.note === "contact") {
        try { await sendThroughGrinderBridge({ to: "info.truenorthmaintenance.ca@gmail.com", subject: `Grinder homeowner requested contact: ${existing.house.address}`, body: `The homeowner at ${existing.house.address} declined today but asked True North to contact them.` }); } catch (error) { console.warn("[Grinder] Decline follow-up email failed", error); }
      }
      return updated;
    }),
    submitSignup: publicProcedure.input(grinderSignupInput).mutation(async ({ input }) => {
      const house = await insertGrinderHouse({ ...input, snowAreas: input.snowAreas.join(", "), notes: input.notes || null });
      let ownerNotified = false;
      let welcomeSent = false;
      try {
        ownerNotified = await notifyOwner({
          title: `New Grinder house sign-up: ${input.name}`,
          content: [
            "A homeowner signed their house up for The Grinder high school snow-shovelling program.",
            "",
            `Name: ${input.name}`,
            `Address: ${input.address}, ${input.postalCode}`,
            `Email: ${input.email}`,
            `Phone: ${input.phone}`,
            `Preferred contact: ${input.preferredContact}`,
            `Snow areas: ${input.snowAreas.join(", ")}`,
            `Notes: ${input.notes || "None"}`,
            "",
            "Owner follow-up: contact the homeowner to confirm availability and pricing.",
            "Notification requested for info.truenorthmaintenance.ca@gmail.com.",
          ].join("\n"),
        });
      } catch (error) {
        console.warn("[Grinder] Signup received but owner notification failed", error);
      }
      try {
        welcomeSent = await sendThroughGrinderBridge({
          to: input.email,
          subject: "Welcome to The Grinder",
          body: [
            `Hi ${input.name},`,
            "",
            "Thanks for signing your home up for The Grinder, True North’s high-school snow-shovelling program.",
            "We have saved your house details and will contact you when a snow day is being organized.",
            "",
            "House address:",
            `${input.address}, ${input.postalCode}`,
            "",
            "If your contact details or snow-clearing areas change, reply to this email and let us know.",
            "",
            "True North Home Maintenance Services",
            "info.truenorthmaintenance.ca@gmail.com",
          ].join("\n"),
        });
      } catch (error) {
        console.warn("[Grinder] Signup saved but welcome email failed", error);
      }
      return { success: true as const, ownerNotified, welcomeSent, houseId: house?.id ?? null };
    }),
  }),
});

export type AppRouter = typeof appRouter;
