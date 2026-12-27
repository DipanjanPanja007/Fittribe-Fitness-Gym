import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';
import { explainMongoError } from '../utils/mongoError.js';
mongoose.set('sanitizeFilter', true); // blocks NoSQL operator injection
const connect = () => mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 15_000 });
const fail = (e) => Object.assign(new Error(explainMongoError(e)), { cause: e });
export async function connectDb() {
  try {
    await connect();
  } catch (e) {
    if (e?.syscall !== 'querySrv') throw fail(e);
    // Some networks and Windows setups fail the DNS lookup that mongodb+srv:// needs: retry once with public DNS.
    console.warn('DNS lookup failed. Retrying once with public DNS (8.8.8.8, 1.1.1.1)...');
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    try { await connect(); } catch (e2) { throw fail(e2); }
  }
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}
export async function connectOrExit() {
  try { await connectDb(); } catch (e) {
    // The plain-language explanation first, then the exact technical error so the real cause is visible
    const detail = [e.cause?.code, e.cause?.syscall, e.cause?.hostname].filter(Boolean).join(' ');
    console.error(`\nMongoDB connection failed.\n${e.message}\n${detail ? `Technical detail: ${detail}\n` : ''}Run "npm run check-db" for a step-by-step check.\n`);
    process.exit(1);
  }
}
