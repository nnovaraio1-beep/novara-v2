import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type HyperdriveEnv = { HYPERDRIVE?: { connectionString: string } };
const requests = new WeakMap<object, PrismaClient>();
let localClient: PrismaClient | undefined;

function workerContext() {
  try {
    const context = getCloudflareContext();
    const binding = (context.env as HyperdriveEnv).HYPERDRIVE;
    return binding ? { context, binding } : null;
  } catch { return null; }
}

export function databaseConfigured(): boolean {
  return Boolean(workerContext() || process.env.DATABASE_URL);
}

function clientForRequest(): PrismaClient {
  const worker = workerContext();
  if (worker) {
    let client = requests.get(worker.context.ctx);
    if (!client) {
      client = new PrismaClient({ adapter: new PrismaPg({ connectionString: worker.binding.connectionString, max: 2, idleTimeoutMillis: 1000, connectionTimeoutMillis: 15000 }) });
      requests.set(worker.context.ctx, client);
    }
    return client;
  }
  if (!process.env.DATABASE_URL) throw new AdminNotConfiguredError();
  return localClient ??= new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
}

// Resolve the connection only inside the active request, never at module load.
export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = clientForRequest();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export function requireDb(): PrismaClient { return clientForRequest(); }

export class AdminNotConfiguredError extends Error {
  constructor() { super("The admin database is not configured."); this.name = "AdminNotConfiguredError"; }
}
