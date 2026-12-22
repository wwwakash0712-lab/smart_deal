"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const [email,setEmail] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) setError("Could not send the reset email. Please check the address and try again.");
    else setMessage("If this email belongs to an admin account, a password reset link has been sent. Check your inbox and spam folder.");
  }
  return <main className="login-wrap"><section className="login-card">
    <div className="brand"><span className="brand-mark">S</span><span>Smart Deal <small>ADMIN</small></span></div>
    <p className="eyebrow">ACCOUNT RECOVERY</p><h1>Reset password</h1>
    <p className="muted">Enter the email address registered to your administrator account.</p>
    <form onSubmit={submit}>
      <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <button disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    </form>
    <p style={{marginTop:16}}><Link href="/login">Back to admin login</Link></p>
  </section></main>;
}
