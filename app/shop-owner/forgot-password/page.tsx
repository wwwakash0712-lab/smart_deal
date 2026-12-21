"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "../../components/LanguageProvider";

export default function OwnerForgotPasswordPage() {
  const { t } = useLanguage();
  const [email,setEmail] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/shop-owner/reset-password`,
    });
    setBusy(false);
    if (resetError) setError("Could not send the reset email. Please try again.");
    else setNotice("If an account exists for this email, a reset link has been sent. Check your inbox and spam folder.");
  }
  return <main className="admin-page"><div className="admin-card">
    <Link className="brand" href="/"><span className="brand-mark">S</span> Smart Deal</Link>
    <span className="eyebrow">{t("SHOP PARTNER PORTAL")}</span><h1>{t("Reset your password")}</h1>
    <p>{t("Enter the email address registered to your shop owner account.")}</p>
    <form className="admin-form" onSubmit={submit}>
      <label>{t("Email address")}<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-success" role="status">{notice}</p>}
      <button className="primary-button" type="submit" disabled={busy}>{busy ? t("Sending...") : t("Send reset link")}</button>
    </form>
    <p className="account-switch"><Link href="/shop-owner/login">{t("Back to shop owner login")}</Link></p>
  </div></main>;
}
