"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const [password,setPassword] = useState("");
  const [confirm,setConfirm] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setMessage("");
    if (password.length < 8) { setError("Use at least 8 characters for your new password."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setError(error.message);
    else setMessage("Password updated. You can now sign in with your new password.");
  }
  return <main className="login-wrap"><section className="login-card">
    <div className="brand"><span className="brand-mark">S</span><span>Smart Deal <small>ADMIN</small></span></div>
    <p className="eyebrow">ACCOUNT RECOVERY</p><h1>Choose a new password</h1>
    <p className="muted">Set a new password for your administrator account.</p>
    <form onSubmit={submit}>
      <label>New password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      <label>Confirm password<input type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)} required /></label>
      {error && <p className="error">{error}</p>}
      {message && <p role="status">{message}</p>}
      <button disabled={busy}>{busy ? "Updating…" : "Update password"}</button>
    </form>
    <p style={{marginTop:16}}><Link href="/login">Back to admin login</Link></p>
  </section></main>;
}

