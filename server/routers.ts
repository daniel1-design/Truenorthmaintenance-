import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { insertDoorVisit, listDoorVisits, updateDoorVisit } from "./db";

const visitInput = z.object({
  address: z.string().min(3).max(320),
  city: z.string().max(120).default("Calgary"),
  postalCode: z.string().max(16).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  outcome: z.enum(["no_answer", "not_interested", "sold"]),
  customerName: z.string().max(160).optional(),
  phone: z.string().max(32).optional(),
  service: z.string().max(160).optional(),
  notes: z.string().max(4000).optional(),
  scheduledAt: z.number().int().positive().optional().nullable(),
});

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
    listVisits: protectedProcedure.query(() => listDoorVisits()),
    createVisit: protectedProcedure.input(visitInput).mutation(({ input, ctx }) =>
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
    updateVisit: protectedProcedure
      .input(visitInput.partial().extend({ id: z.number().int().positive() }))
      .mutation(({ input }) => {
        const { id, scheduledAt, ...rest } = input;
        return updateDoorVisit(id, {
          ...rest,
          scheduledAt: scheduledAt === undefined ? undefined : scheduledAt ? new Date(scheduledAt) : null,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
