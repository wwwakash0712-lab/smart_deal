"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "../../components/LanguageProvider";

export default function ShopOwnerLoginPage() {
  const router = useRouter();
  const { language, toggle, t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) {
      setError(t("Login failed. Check your email and password, or ask Smart Deal admin to create your owner account."));
      setBusy(false);
      return;
    }
    router.replace("/shop-owner");
  }

  return (
    <main className="admin-page">
      <div className="admin-card"><button type="button" className="outline-button language-toggle" onClick={toggle}>{language === "en" ? "தமிழ்" : "English"}</button>
        <Link className="brand" href="/"><span className="brand-mark">S</span> Smart Deal</Link>
        <span className="eyebrow">{t("SHOP PARTNER PORTAL")}</span>
        <h1>{t("Shop owner login")}</h1>
        <p>{t("Sign in to add and update prices for your approved shop.")}</p>
        <form className="admin-form" onSubmit={handleLogin}>
          <label>{t("Email address")}<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
          <label>{t("Password")}<input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" /></label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy}>{busy ? t("Signing in...") : t("Login")}</button>
          <p className="account-switch"><Link href="/shop-owner/forgot-password">{t("Forgot your password?")}</Link></p>
        </form>
        <p className="admin-footnote">{t("Owner accounts are created by Smart Deal admin after shop verification.")}</p>
      </div>
    </main>
  );
}
