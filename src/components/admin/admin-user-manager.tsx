"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAdminUser } from "@/lib/admin/actions";
import type { Profile } from "@/types/database";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  event_manager: "Event Manager",
  registration_operator: "Registration Operator",
};

export function AdminUserManager({ admins }: { admins: Profile[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("registration_operator");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    const res = await createAdminUser({ email, password, fullName, role: role as Profile["role"] });
    if (res.error) setError(res.error);
    else {
      setMessage(`Admin account created for ${email}.`);
      setEmail("");
      setPassword("");
      setFullName("");
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white p-6 shadow-sm">
      <h2 className="font-display text-lg font-semibold">Admin Accounts</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wide text-brand-navy/50">
              <th className="pb-2 pr-4">Name</th>
              <th className="pb-2 pr-4">Email</th>
              <th className="pb-2">Role</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id} className="border-b last:border-0">
                <td className="py-2 pr-4 font-medium">{a.full_name || "—"}</td>
                <td className="py-2 pr-4">{a.email}</td>
                <td className="py-2">{ROLE_LABELS[a.role] ?? a.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-4 rounded-xl bg-brand-navy/[0.03] p-4 sm:grid-cols-4">
        <div>
          <Label>Full Name</Label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <Label>Temporary Password</Label>
          <Input type="text" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </div>
        <div>
          <Label>Role</Label>
          <Select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="registration_operator">Registration Operator</option>
            <option value="event_manager">Event Manager</option>
            <option value="super_admin">Super Admin</option>
          </Select>
        </div>
        <div className="sm:col-span-4">
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Admin Account"}
          </Button>
          {error && <p className="mt-2 text-sm font-medium text-red-600">{error}</p>}
          {message && <p className="mt-2 text-sm font-medium text-green-700">{message}</p>}
        </div>
      </form>
    </div>
  );
}
