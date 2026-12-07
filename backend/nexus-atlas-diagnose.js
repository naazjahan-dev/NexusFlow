// Read-only diagnostic. Run from your NexusFlow/backend folder:  node <path>/nexus-atlas-diagnose.js
// Never prints the password or full URI. Does not modify any file.
const { createRequire } = require("module");
const path = require("path"), fs = require("fs"), net = require("net"), dns = require("dns"), https = require("https");
const req = createRequire(path.join(process.cwd(), "package.json"));
const ok = (m) => console.log("  [OK]  " + m), bad = (m) => console.log("  [FAIL] " + m), info = (m) => console.log("        " + m);
(async () => {
  console.log("1. Environment");
  info("cwd: " + process.cwd());
  if (!fs.existsSync(".env")) bad(".env not found in this folder (run from NexusFlow/backend)");
  else ok(".env file found");
  req("dotenv").config({ quiet: true });
  const uri = process.env.MONGODB_URI;
  if (!uri) { bad("MONGODB_URI is undefined after dotenv load"); return; }
  ok("MONGODB_URI loaded (length " + uri.length + ")");
  if (/^\s|\s$|^["']|["']$/.test(uri)) bad("URI has leading/trailing whitespace or quotes");

  console.log("2. URI structure (masked)");
  const m = uri.match(/^(mongodb(?:\+srv)?):\/\/(?:([^:@/]+)(?::([^@]*))?@)?([^/?]+)(\/[^?]*)?(?:\?(.*))?$/);
  if (!m) { bad("URI does not parse"); return; }
  const [, scheme, user, pass, host, dbPath, query] = m;
  info("scheme: " + scheme + " | host: " + host + " | user: " + (user ? "present" : "MISSING") + " | password: " + (pass ? "present" : "MISSING"));
  info("database in URI: " + (dbPath && dbPath.length > 1 ? dbPath.slice(1) : "(none - defaults to 'test')") + " | options: " + (query || "(none)"));
  if (pass && /[@:/?#\[\]]/.test(decodeURIComponent(pass)) && decodeURIComponent(pass) === pass) bad("password has special characters that must be URL-encoded");
  const redact = (s) => String(s).split(uri).join("<URI>").split(pass || "\u0000").join("<PW>");

  console.log("3. DNS SRV");
  const resolvers = { system: new dns.Resolver(), google: new dns.Resolver() };
  resolvers.system.setServers(dns.getServers());
  resolvers.google.setServers(["8.8.8.8", "8.8.4.4"]);
  let shards = [];
  if (scheme === "mongodb+srv") {
    for (const [n, r] of Object.entries(resolvers)) {
      await new Promise((res) => r.resolveSrv("_mongodb._tcp." + host, (e, a) => {
        if (e) bad(n + " resolver: " + e.code); else { ok(n + " resolver: " + a.length + " shard hosts"); if (!shards.length) shards = a.map((x) => x.name); }
        res();
      }));
    }
    await new Promise((res) => resolvers.google.resolveTxt(host, (e, a) => { e ? bad("TXT: " + e.code) : ok("TXT ok"); res(); }));
  } else shards = host.split(",").map((h) => h.split(":")[0]);

  console.log("4. TCP 27017 to each shard (8s timeout)");
  for (const h of shards) {
    await new Promise((res) => {
      const s = net.connect({ host: h, port: 27017, family: 4, timeout: 8000 });
      s.on("connect", () => { ok(h + " reachable"); s.destroy(); res(); });
      s.on("timeout", () => { bad(h + " TIMEOUT (blocked/dropped)"); s.destroy(); res(); });
      s.on("error", (e) => { bad(h + " " + e.code); res(); });
    });
  }

  console.log("5. Public IP seen by internet");
  await new Promise((res) => https.get("https://api.ipify.org", (r) => { let d = ""; r.on("data", (c) => d += c); r.on("end", () => { info(d + (d === "47.31.123.65" ? "  (matches your allowlisted IP)" : "  (DIFFERENT from 47.31.123.65 -> add this in Atlas)")); res(); }); }).on("error", (e) => { bad("ipify: " + e.code); res(); }));

  console.log("6. Real driver connection attempt (10s)");
  const mongoose = req("mongoose");
  try {
    await mongoose.connect(uri, { family: 4, serverSelectionTimeoutMS: 10000 });
    ok("CONNECTED. Atlas cluster is active and accepting you."); await mongoose.disconnect();
  } catch (e) {
    bad(e.name + ": " + redact(e.message));
    const servers = e.reason && e.reason.servers;
    if (servers) for (const [h, d] of servers) info(h + " -> type=" + d.type + (d.error ? " error=" + redact(d.error.message || d.error) : " (no error recorded)"));
  }
  process.exit(0);
})();