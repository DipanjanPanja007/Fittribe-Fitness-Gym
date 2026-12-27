// Step-by-step MongoDB connection check. Run: npm run check-db
import dns from 'node:dns';
import mongoose from 'mongoose';
import { explainMongoError } from '../src/utils/mongoError.js';
const uri = process.env.MONGODB_URI;
const ok = (m) => console.log(`  OK    ${m}`);
const bad = (m) => console.log(`  FAIL  ${m}`);
if (!uri) { console.error('MONGODB_URI is empty in server/.env'); process.exit(1); }
const srv = uri.startsWith('mongodb+srv://');
console.log(`\n1. Connection string\n   ${uri.replace(/\/\/([^:@/]+):[^@]*@/, '//$1:****@')}`);
console.log(`   Type: ${srv ? 'mongodb+srv (needs a DNS SRV lookup)' : 'standard mongodb:// (no SRV lookup needed)'}`);
if (/<password>|<db_password>/.test(uri)) bad('The link still has a <password> placeholder. Put your real password there.');
if (!/^\/[^/?]+/.test(uri.replace(/^mongodb(\+srv)?:\/\/[^/]*/, ''))) bad('No database name. Add /gym right after the host, before the ?');
if (srv) {
  const host = uri.match(/^mongodb\+srv:\/\/(?:[^@]*@)?([^/?]+)/)?.[1];
  console.log(`\n2. DNS lookup for ${host}`);
  try { ok(`this computer's DNS works (${(await dns.promises.resolveSrv(`_mongodb._tcp.${host}`)).length} servers found)`); }
  catch (e) { bad(`this computer's DNS failed (${e.code})`); }
  try { const r = new dns.promises.Resolver(); r.setServers(['8.8.8.8']); ok(`Google DNS works (${(await r.resolveSrv(`_mongodb._tcp.${host}`)).length} servers found)`); }
  catch (e) { bad(`Google DNS failed (${e.code})`); }
}
console.log(`\n${srv ? '3' : '2'}. Connecting`);
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  await mongoose.connection.db.admin().ping();
  ok(`connected to database "${mongoose.connection.name}" and the ping worked`);
  console.log('\nMongoDB is fine. Run: npm run seed');
} catch (e) {
  bad(`${e.name || 'Error'}: ${e.message}`);
  console.log(`\nWhat to do: ${explainMongoError(e)}`);
  process.exitCode = 1;
} finally { await mongoose.disconnect().catch(() => {}); }
