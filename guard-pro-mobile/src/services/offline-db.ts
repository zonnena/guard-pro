import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync("guardpro_offline.db");
    await initSchema(db);
  }
  return db;
}

async function initSchema(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS pending_scans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS pending_incidents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL,
      photo_uri TEXT,
      audio_uri TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS pending_gps_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS cached_checkpoints (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      property_id TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS cached_tasks (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS cached_post_orders (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      property_id TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

// Pending scans
export async function addPendingScan(data: object): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    "INSERT INTO pending_scans (data) VALUES (?)",
    JSON.stringify(data)
  );
}

export async function getPendingScans(): Promise<{ id: number; data: object }[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ id: number; data: string }>(
    "SELECT id, data FROM pending_scans ORDER BY created_at ASC"
  );
  return rows.map((r) => ({ id: r.id, data: JSON.parse(r.data) }));
}

export async function removePendingScan(id: number): Promise<void> {
  const database = await getDb();
  await database.runAsync("DELETE FROM pending_scans WHERE id = ?", id);
}

export async function getPendingScanCount(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM pending_scans"
  );
  return row?.count ?? 0;
}

// Pending incidents
export async function addPendingIncident(
  data: object,
  photoUri?: string,
  audioUri?: string
): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    "INSERT INTO pending_incidents (data, photo_uri, audio_uri) VALUES (?, ?, ?)",
    JSON.stringify(data),
    photoUri ?? null,
    audioUri ?? null
  );
}

export async function getPendingIncidents(): Promise<
  { id: number; data: object; photoUri: string | null; audioUri: string | null }[]
> {
  const database = await getDb();
  const rows = await database.getAllAsync<{
    id: number;
    data: string;
    photo_uri: string | null;
    audio_uri: string | null;
  }>("SELECT id, data, photo_uri, audio_uri FROM pending_incidents ORDER BY created_at ASC");
  return rows.map((r) => ({
    id: r.id,
    data: JSON.parse(r.data),
    photoUri: r.photo_uri,
    audioUri: r.audio_uri,
  }));
}

export async function removePendingIncident(id: number): Promise<void> {
  const database = await getDb();
  await database.runAsync("DELETE FROM pending_incidents WHERE id = ?", id);
}

export async function getPendingIncidentCount(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM pending_incidents"
  );
  return row?.count ?? 0;
}

// Pending GPS logs
export async function addPendingGpsLog(data: object): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    "INSERT INTO pending_gps_logs (data) VALUES (?)",
    JSON.stringify(data)
  );
}

export async function getPendingGpsLogs(): Promise<{ id: number; data: object }[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ id: number; data: string }>(
    "SELECT id, data FROM pending_gps_logs ORDER BY created_at ASC"
  );
  return rows.map((r) => ({ id: r.id, data: JSON.parse(r.data) }));
}

export async function removePendingGpsLog(id: number): Promise<void> {
  const database = await getDb();
  await database.runAsync("DELETE FROM pending_gps_logs WHERE id = ?", id);
}

export async function getPendingGpsLogCount(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM pending_gps_logs"
  );
  return row?.count ?? 0;
}

// Cache helpers
export async function cacheCheckpoints(checkpoints: { id: string; propertyId: string }[]): Promise<void> {
  const database = await getDb();
  for (const cp of checkpoints) {
    await database.runAsync(
      "INSERT OR REPLACE INTO cached_checkpoints (id, data, property_id) VALUES (?, ?, ?)",
      cp.id,
      JSON.stringify(cp),
      cp.propertyId
    );
  }
}

export async function getCachedCheckpoints(propertyId: string): Promise<object[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ data: string }>(
    "SELECT data FROM cached_checkpoints WHERE property_id = ?",
    propertyId
  );
  return rows.map((r) => JSON.parse(r.data));
}

export async function cacheTasks(tasks: { id: string }[]): Promise<void> {
  const database = await getDb();
  for (const task of tasks) {
    await database.runAsync(
      "INSERT OR REPLACE INTO cached_tasks (id, data) VALUES (?, ?)",
      task.id,
      JSON.stringify(task)
    );
  }
}

export async function getCachedTasks(): Promise<object[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ data: string }>(
    "SELECT data FROM cached_tasks"
  );
  return rows.map((r) => JSON.parse(r.data));
}

export async function cachePostOrders(orders: { id: string; propertyId: string }[]): Promise<void> {
  const database = await getDb();
  for (const order of orders) {
    await database.runAsync(
      "INSERT OR REPLACE INTO cached_post_orders (id, data, property_id) VALUES (?, ?, ?)",
      order.id,
      JSON.stringify(order),
      order.propertyId
    );
  }
}

export async function getCachedPostOrders(propertyId: string): Promise<object[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ data: string }>(
    "SELECT data FROM cached_post_orders WHERE property_id = ?",
    propertyId
  );
  return rows.map((r) => JSON.parse(r.data));
}
