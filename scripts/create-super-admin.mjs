#!/usr/bin/env node
/**
 * Creates the initial Super Admin account.
 *
 * Usage:
 *   ADMIN_SETUP_SECRET=<secret> node scripts/create-super-admin.mjs \
 *     --email admin@example.org --password 'Strong#Pass1' --name 'Admin Name'
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY and ADMIN_SETUP_SECRET in the
 * environment or in .env / .env.local. The secret must match the value
 * configured in the environment.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  for (const file of [".env", ".env.local"]) {
    const p = path.join(process.cwd(), file);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    }
  }
}

function arg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

loadEnv();

const email = arg("--email");
const password = arg("--password");
const fullName = arg("--name") || "Super Admin";
const secret = process.env.ADMIN_SETUP_SECRET;
const provided = arg("--secret");

if (!secret) {
  console.error("ADMIN_SETUP_SECRET is not set in the environment.");
  process.exit(1);
}
if (provided !== secret) {
  console.error("Invalid or missing --secret. Pass the ADMIN_SETUP_SECRET value via --secret.");
  process.exit(1);
}
if (!email || !password || password.length < 8) {
  console.error("Usage: node scripts/create-super-admin.mjs --email <email> --password <min-8-chars> --name <name> --secret <ADMIN_SETUP_SECRET>");
  process.exit(1);
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.error("SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL must be set.");
  process.exit(1);
}

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const { data, error } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: fullName },
});
if (error) {
  console.error("Failed to create user:", error.message);
  process.exit(1);
}
const { error: profileError } = await admin
  .from("profiles")
  .update({ role: "super_admin", full_name: fullName, email })
  .eq("id", data.user.id);
if (profileError) {
  console.error("User created but profile update failed:", profileError.message);
  process.exit(1);
}
console.log(`Super Admin created: ${email} — sign in at /admin/login and change the password.`);
