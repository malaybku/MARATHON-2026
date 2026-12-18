"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Lock, Mail, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    router.push(params.get("next") ?? "/admin/dashboard");
    router.refresh();
  }

  async function reset(e: React.MouseEvent) {
    e.preventDefault();
    if (!email) {
      setError("Enter your email first, then click Forgot password.");
      return;
    }
    const supabase = createClient();
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/login`,
    });
    setResetSent(true);
  }

  return (
    <form onSubmit={login} className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
      <div className="mb-6 text-center">
        <Image
          src="/logo/logo.jpg"
          alt="BMW Group logo"
          width={72}
          height={72}
          className="mx-auto rounded-full bg-white p-1"
        />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Admin Login</h1>
        <p className="mt-1 text-sm text-white/60">MARATHON-2026 · Management Console</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="email" className="text-white/80">Email</Label>
          <div className="relative mt-1">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-white/40" />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              className="border-white/15 bg-white/10 pl-9 text-white placeholder:text-white/40"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.org"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="password" className="text-white/80">Password</Label>
          <div className="relative mt-1">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-white/40" />
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              className="border-white/15 bg-white/10 pl-9 text-white placeholder:text-white/40"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-300">
          <ShieldAlert className="h-4 w-4" /> {error}
        </p>
      )}
      {resetSent && (
        <p className="mt-4 rounded-lg bg-green-500/15 px-3 py-2 text-sm text-green-300">
          Password reset email sent — check your inbox.
        </p>
      )}

      <Button type="submit" className="mt-6 w-full" size="lg" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
      </Button>
      <button
        type="button"
        onClick={reset}
        className="mt-3 w-full text-center text-xs text-white/50 hover:text-white"
      >
        Forgot password?
      </button>
      <p className="mt-6 text-center text-xs text-white/40">
        <Link href="/" className="hover:text-white">← Back to website</Link>
      </p>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="hero-gradient flex min-h-screen items-center justify-center px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
