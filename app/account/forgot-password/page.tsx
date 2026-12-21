"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import CustomerNav from "../../components/CustomerNav";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    const redirectTo = `${window.location.origin}/account/reset-password`;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
    setBusy(false);
    if (resetError) {
      setError("We could not send the reset email. Please check the address and try again.");
      return;
    }
    setNotice("If an account exists for this email, a password reset link has been sent. Please check your inbox and spam folder.");
  }

  return (
    <main className="customer-page">
      <CustomerNav />
      <section className="page-shell account-shell">
        <div className="page-heading">
          <span className="eyebrow">ACCOUNT RECOVERY</span>
          <h1>Reset your password</h1>
          <p>Enter the email address linked to your Smart Deal account.</p>
        </div>
        <div className="account-card">
          <form className="account-form" onSubmit={submit}>
            <label>Email address
              <input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
            </label>
            {error && <p className="admin-error" role="alert">{error}</p>}
            {notice && <p className="admin-success" role="status">{notice}</p>}
            <button className="primary-button" type="submit" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
          </form>
          <p className="account-switch"><Link href="/account">Back to account login</Link></p>
        </div>
      </section>
    </main>
  );
}
