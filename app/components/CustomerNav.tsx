"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/shops", label: "Find shops" },
  { href: "/services", label: "Services" },
  { href: "/compare", label: "Compare prices" },
  { href: "/shopping-list", label: "My list" },
  { href: "/account", label: "Account" },
];

export default function CustomerNav() {
  const pathname = usePathname();
  const { language, toggle, t } = useLanguage();
  return (
    <header className="topbar customer-topbar">
      <Link className="brand" href="/"><span className="brand-mark">S</span> Smart Deal</Link>
      <nav className="customer-nav">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href || (link.href === "/account" && pathname.startsWith("/account")) ? "active" : ""}>{t(link.label)}</Link>
        ))}
      </nav>
      <button type="button" className="outline-button language-toggle" onClick={toggle} aria-label="Change language">{language === "en" ? "தமிழ்" : "English"}</button>
    </header>
  );
}
