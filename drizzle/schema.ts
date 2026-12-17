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
  latitude: double("latitude"),
  longitude: double("longitude"),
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

export const grinderHouses = mysqlTable("grinder_houses", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  address: varchar("address", { length: 320 }).notNull(),
  postalCode: varchar("postalCode", { length: 16 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  preferredContact: mysqlEnum("preferredContact", ["phone", "email", "text"]).notNull(),
  servicePlan: mysqlEnum("servicePlan", ["per_snowfall", "monthly"]).default("per_snowfall").notNull(),
  snowAreas: text("snowAreas").notNull(),
  notes: text("notes"),
  active: int("active").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GrinderHouse = typeof grinderHouses.$inferSelect;
export type InsertGrinderHouse = typeof grinderHouses.$inferInsert;

export const grinderJobs = mysqlTable("grinder_jobs", {
  id: int("id").autoincrement().primaryKey(),
  houseId: int("houseId").notNull(),
  snowDate: timestamp("snowDate").notNull(),
  status: mysqlEnum("status", ["offered", "accepted", "declined", "assigned", "shoveled", "cancelled"]).default("offered").notNull(),
  responseToken: varchar("responseToken", { length: 96 }).notNull().unique(),
  assignedTo: int("assignedTo"),
  workerNotes: text("workerNotes"),
  beforePhotoUrl: varchar("beforePhotoUrl", { length: 500 }),
  afterPhotoUrl: varchar("afterPhotoUrl", { length: 500 }),
  completedBy: int("completedBy"),
  customerResponseAt: timestamp("customerResponseAt"),
  customerResponseNote: varchar("customerResponseNote", { length: 120 }),
  completedAt: timestamp("completedAt"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GrinderJob = typeof grinderJobs.$inferSelect;
export type InsertGrinderJob = typeof grinderJobs.$inferInsert;
