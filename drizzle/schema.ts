import { double, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const doorVisits = mysqlTable("door_visits", {
  id: int("id").autoincrement().primaryKey(),
  createdBy: int("createdBy").notNull(),
  address: varchar("address", { length: 320 }).notNull(),
  city: varchar("city", { length: 120 }).default("Calgary").notNull(),
  postalCode: varchar("postalCode", { length: 16 }),
  latitude: double("latitude").notNull(),
  longitude: double("longitude").notNull(),
  outcome: mysqlEnum("outcome", ["no_answer", "not_interested", "sold"]).notNull(),
  customerName: varchar("customerName", { length: 160 }),
  phone: varchar("phone", { length: 32 }),
  service: varchar("service", { length: 160 }),
  notes: text("notes"),
  scheduledAt: timestamp("scheduledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DoorVisit = typeof doorVisits.$inferSelect;
export type InsertDoorVisit = typeof doorVisits.$inferInsert;

export const workerAccess = mysqlTable("worker_access", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  status: mysqlEnum("status", ["pending", "approved", "denied"]).default("pending").notNull(),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
  reviewedAt: timestamp("reviewedAt"),
  reviewedBy: int("reviewedBy"),
});

export type WorkerAccess = typeof workerAccess.$inferSelect;
export type InsertWorkerAccess = typeof workerAccess.$inferInsert;
