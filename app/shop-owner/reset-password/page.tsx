"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "../../components/LanguageProvider";

export default function OwnerResetPasswordPage() {
  const { t } = useLanguage();
  const [ready,setReady] = useState(false);
  const [checking,setChecking] = useState(true);
  const [password,setPassword] = useState("");
  const [confirm,setConfirm] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({data}) => {
      if (active) { setReady(Boolean(data.session)); setChecking(false); }
    });
    const {data:listener}=supabase.auth.onAuthStateChange((event,session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    return () => { active=false; listener.subscription.unsubscribe(); };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    if (password.length < 8) { setError("Use at least 8 characters for your new password."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    const {error:updateError}=await supabase.auth.updateUser({password});
    setBusy(false);
    if (updateError) setError("The reset link may have expired. Request a new one and try again.");
    else { setNotice("Password updated successfully. You can now sign in with your new password."); setPassword(""); setConfirm(""); }
  }
  return <main className="admin-page"><div className="admin-card">
    <Link className="brand" href="/"><span className="brand-mark">S</span> Smart Deal</Link>
    <span className="eyebrow">{t("SHOP PARTNER PORTAL")}</span><h1>{t("Choose a new password")}</h1>
    <p>{t("Set a new password for your shop owner account.")}</p>
    {checking ? <p>{t("Verifying your reset link...")}</p> : ready ? <form className="admin-form" onSubmit={submit}>
      <label>{t("New password")}<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      <label>{t("Confirm new password")}<input type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)} required /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-success" role="status">{notice}</p>}
      <button className="primary-button" type="submit" disabled={busy}>{busy ? t("Updating...") : t("Update password")}</button>
    </form> : <div><p className="admin-error" role="alert">This reset link is invalid or expired.</p><Link className="primary-button" href="/shop-owner/forgot-password">{t("Request a new reset link")}</Link></div>}
    <p className="account-switch"><Link href="/shop-owner/login">{t("Back to shop owner login")}</Link></p>
  </div></main>;
}
