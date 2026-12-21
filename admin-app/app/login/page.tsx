"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (loginError || !data.user) { setBusy(false); setError("Login failed. Check your email and password."); return; }
    const { data: admin, error: adminError } = await supabase.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
    if (adminError || !admin) {
      await supabase.auth.signOut(); setBusy(false); setError("This account does not have Smart Deal admin access."); return;
    }
    router.replace("/");
  }
  return <main className="login-wrap"><section className="login-card">
    <div className="brand"><span className="brand-mark">S</span><span>Smart Deal <small>ADMIN</small></span></div>
    <p className="eyebrow">PRIVATE CONTROL CENTRE</p><h1>Welcome back.</h1><p className="muted">Sign in with your authorised administrator account.</p>
    <form onSubmit={submit}>
      <label>Email address<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Verifying access…" : "Sign in securely"}</button>
    </form>
    <p style={{textAlign:"right",marginTop:14}}><a href="/forgot-password">Forgot password?</a></p>
    <p className="footnote">Access is restricted to approved Smart Deal administrators.</p>
  </section></main>;
}
