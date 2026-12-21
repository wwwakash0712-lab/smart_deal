"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import CustomerNav from "../../components/CustomerNav";
import { useLanguage } from "../../components/LanguageProvider";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setReady(Boolean(data.session));
        setChecking(false);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (password.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError("The reset link may have expired. Request a new password reset link and try again.");
      return;
    }
    setNotice("Your password has been updated successfully. You can now continue using Smart Deal.");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <main className="customer-page">
      <CustomerNav />
      <section className="page-shell account-shell">
        <div className="page-heading">
          <span className="eyebrow">{t("ACCOUNT RECOVERY")}</span>
          <h1>{t("Choose a new password")}</h1>
          <p>{t("Set a new password for your Smart Deal account.")}</p>
        </div>
        <div className="account-card">
          {checking ? <p>{t("Verifying your reset link...")}</p> : ready ? (
            <form className="account-form" onSubmit={submit}>
              <label>{t("New password")}
                <input type="password" autoComplete="new-password" minLength={8} value={password} onChange={event => setPassword(event.target.value)} required />
              </label>
              <label>{t("Confirm new password")}
                <input type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} required />
              </label>
              {error && <p className="admin-error" role="alert">{error}</p>}
              {notice && <p className="admin-success" role="status">{notice}</p>}
              <button className="primary-button" type="submit" disabled={busy}>{busy ? t("Updating...") : t("Update password")}</button>
            </form>
          ) : (
            <div>
              <p className="admin-error" role="alert">This reset link is invalid or has expired. Please request a fresh link.</p>
              <Link className="primary-button" href="/account/forgot-password">Request a new reset link</Link>
            </div>
          )}
          <p className="account-switch"><Link href="/account">{t("Back to account")}</Link></p>
        </div>
      </section>
    </main>
  );
}
