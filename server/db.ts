import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { GrinderJob, InsertDoorVisit, InsertGrinderHouse, InsertGrinderJob, InsertUser, doorVisits, grinderHouses, grinderJobs, users, workerAccess } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function listDoorVisits() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(doorVisits).orderBy(desc(doorVisits.createdAt));
}

export async function insertDoorVisit(input: InsertDoorVisit) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.insert(doorVisits).values(input);
  const insertedId = Number(result[0].insertId);
  const rows = await db.select().from(doorVisits).where(eq(doorVisits.id, insertedId)).limit(1);
  return rows[0];
}

export async function updateDoorVisit(id: number, input: Partial<InsertDoorVisit>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(doorVisits).set(input).where(eq(doorVisits.id, id));
  const rows = await db.select().from(doorVisits).where(eq(doorVisits.id, id)).limit(1);
  return rows[0];
}

export async function getWorkerAccess(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select({ access: workerAccess, user: users }).from(workerAccess).innerJoin(users, eq(workerAccess.userId, users.id)).where(eq(workerAccess.userId, userId)).limit(1);
  return rows[0];
}

export async function ensureWorkerAccess(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const existing = await getWorkerAccess(userId);
  if (existing) return existing;
  await db.insert(workerAccess).values({ userId, status: "pending" });
  return getWorkerAccess(userId);
}

export async function listPendingWorkerAccess() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ access: workerAccess, user: users }).from(workerAccess).innerJoin(users, eq(workerAccess.userId, users.id)).where(eq(workerAccess.status, "pending")).orderBy(desc(workerAccess.requestedAt));
}

export async function decideWorkerAccess(id: number, status: "approved" | "denied", reviewedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(workerAccess).set({ status, reviewedAt: new Date(), reviewedBy }).where(eq(workerAccess.id, id));
  const rows = await db.select().from(workerAccess).where(eq(workerAccess.id, id)).limit(1);
  return rows[0];
}

export async function listGrinderHouses() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(grinderHouses).orderBy(desc(grinderHouses.createdAt));
}

export async function insertGrinderHouse(input: InsertGrinderHouse) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.insert(grinderHouses).values(input);
  const id = Number(result[0].insertId);
  const rows = await db.select().from(grinderHouses).where(eq(grinderHouses.id, id)).limit(1);
  return rows[0];
}

export async function listGrinderJobs() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ job: grinderJobs, house: grinderHouses }).from(grinderJobs).innerJoin(grinderHouses, eq(grinderJobs.houseId, grinderHouses.id)).orderBy(desc(grinderJobs.snowDate));
}

export async function insertGrinderJob(input: InsertGrinderJob) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.insert(grinderJobs).values(input);
  const id = Number(result[0].insertId);
  const rows = await db.select({ job: grinderJobs, house: grinderHouses }).from(grinderJobs).innerJoin(grinderHouses, eq(grinderJobs.houseId, grinderHouses.id)).where(eq(grinderJobs.id, id)).limit(1);
  return rows[0];
}

export async function updateGrinderJob(id: number, input: Partial<InsertGrinderJob>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(grinderJobs).set(input).where(eq(grinderJobs.id, id));
  const rows = await db.select({ job: grinderJobs, house: grinderHouses }).from(grinderJobs).innerJoin(grinderHouses, eq(grinderJobs.houseId, grinderHouses.id)).where(eq(grinderJobs.id, id)).limit(1);
  return rows[0];
}

export async function getGrinderJobByToken(responseToken: string) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select({ job: grinderJobs, house: grinderHouses }).from(grinderJobs).innerJoin(grinderHouses, eq(grinderJobs.houseId, grinderHouses.id)).where(eq(grinderJobs.responseToken, responseToken)).limit(1);
  return rows[0];
}

export async function getGrinderJobById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select({ job: grinderJobs, house: grinderHouses }).from(grinderJobs).innerJoin(grinderHouses, eq(grinderJobs.houseId, grinderHouses.id)).where(eq(grinderJobs.id, id)).limit(1);
  return rows[0];
}
