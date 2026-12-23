"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerNav from "./components/CustomerNav";
import { useLanguage } from "./components/LanguageProvider";
import { supabase } from "@/lib/supabase";

type PublicShop = {
  id: string;
  shop_name: string;
  area: string;
  products: string | null;
};
type PublicPrice = { shop_id: string; product_name: string };

const shortcuts = [
  { icon: "⌕", title: "Compare prices", description: "See the prices of everyday essentials across local shops.", href: "/compare", action: "Compare products" },
  { icon: "⌂", title: "Find nearby shops", description: "Discover approved stores around your neighbourhood.", href: "/shops", action: "Explore shops" },
  { icon: "▤", title: "Shopping list", description: "Keep your essentials together and compare your basket.", href: "/shopping-list", action: "Build your list" },
  { icon: "🛠️", title: "Local services", description: "Find electricians, plumbers, mechanics and home services in Trichy.", href: "/services", action: "Explore services" },
];

const categories = [
  { icon: "🥬", name: "Vegetables", note: "Fresh everyday picks" },
  { icon: "🌾", name: "Rice", note: "Rice and everyday grains" },
  { icon: "🫙", name: "Cooking Oil", note: "Cooking oils and staples" },
  { icon: "🛍️", name: "Groceries", note: "Daily kitchen needs" },
  { icon: "🧼", name: "Home Needs", note: "Household essentials" },
];

export default function Home() {
  const { t } = useLanguage();
  const [shops, setShops] = useState<PublicShop[]>([]);
  const [prices, setPrices] = useState<PublicPrice[]>([]);
  const [shopsLoading, setShopsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from("approved_shops")
        .select("id,shop_name,area,products")
        .order("shop_name")
        .limit(3);
      if (error || !data?.length) {
        if (active) setShopsLoading(false);
        return;
      }
      const approved = data as PublicShop[];
      const { data: published } = await supabase
        .from("public_shop_prices")
        .select("shop_id,product_name")
        .in("shop_id", approved.map((shop) => shop.id));
      if (active) {
        setShops(approved);
        setPrices((published ?? []) as PublicPrice[]);
        setShopsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <main className="premium-home">
      <CustomerNav />
      <section className="premium-hero">
        <div className="premium-hero-copy">
          <span className="premium-kicker"><span className="premium-kicker-dot" /> SMARTER SHOPPING STARTS LOCAL</span>
          <h1>{t("Everyday needs.")}<br /><em>{t("Better deals.")}</em></h1>
          <p>{t("Compare prices from local shops in Tiruchirappalli and make every shopping trip count.")}</p>
          <div className="premium-hero-actions">
            <Link href="/compare" className="premium-primary">{t("Compare prices")} <span>↗</span></Link>
            <Link href="/shops" className="premium-secondary">{t("Explore local shops")}</Link>
          </div>
          <div className="premium-proof"><span>✳</span> {t("Made for shoppers across Trichy")}</div>
        </div>
        <div className="premium-hero-visual" aria-label="Smart Deal shopping illustration">
          <div className="premium-orbit orbit-one" /><div className="premium-orbit orbit-two" />
          <div className="premium-sun" />
          <div className="premium-basket"><div className="basket-handle" /><div className="basket-body"><span>✳</span><strong>GOOD<br />CHOICES</strong></div><div className="basket-items"><i /><i /><i /></div></div>
          <div className="deal-note"><span>₹</span><div><strong>Shop local</strong><small>Save smart</small></div></div>
          <div className="fresh-note">YOUR CITY<br /><b>YOUR SAVINGS</b></div>
        </div>
      </section>

      <section className="premium-shortcuts" aria-label="Shopping tools">
        <div className="premium-section-intro"><span className="premium-overline">{t("MAKE IT SIMPLE")}</span><h2>{t("What would you like to do?")}</h2><p>{t("Everything you need for a smarter local shopping trip.")}</p></div>
        <div className="premium-shortcut-grid">
          {shortcuts.map((item, index) => (
            <Link href={item.href} className="premium-shortcut" key={item.title}>
              <span className="premium-shortcut-number">0{index + 1}</span><span className="premium-shortcut-icon">{item.icon}</span>
              <h3>{t(item.title)}</h3><p>{t(item.description)}</p><strong>{t(item.action)} <span>↗</span></strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="premium-categories">
        <div className="premium-section-intro"><span className="premium-overline">{t("START WITH THE ESSENTIALS")}</span><h2>{t("Shop by category")}</h2><p>{t("Find the everyday products you need, all in one place.")}</p></div>
        <div className="premium-category-grid">
          {categories.map((category) => (
            <Link href={"/compare?category=" + encodeURIComponent(category.name)} className="premium-category" key={t(category.name)}><span>{category.icon}</span><div><h3>{category.name}</h3><p>{t(category.note)}</p></div><b>↗</b></Link>
          ))}
        </div>
        <p className="premium-data-note">{t("Product availability and prices are shown when local shops share their latest updates.")}</p>
      </section>

      <section className="premium-live-shops">
        <div className="premium-section-intro">
          <span className="premium-overline">{t("LOCAL STORES YOU CAN TRUST")}</span>
          <h2>{t("Discover Trichy shops")}</h2>
          <p>{t("Explore stores approved by Smart Deal and see what they have listed.")}</p>
        </div>
        {shopsLoading ? (
          <div className="premium-shop-state">{t("Loading approved shops...")}</div>
        ) : shops.length === 0 ? (
          <div className="premium-shop-state"><span>🏪</span><div><strong>{t("Our local shop directory is growing.")}</strong><p>{t("Approved shops will appear here as they join Smart Deal.")}</p></div><Link href="/shops">{t("Explore directory ↗")}</Link></div>
        ) : (
          <div className="premium-live-shop-grid">
            {shops.map((shop) => {
              const count = prices.filter((price) => price.shop_id === shop.id).length;
              return (
                <article className="premium-live-shop" key={shop.id}>
                  <div className="premium-live-shop-icon">🏪</div>
                  <span className="premium-live-shop-label">✓ {t("APPROVED SHOP")}</span>
                  <h3>{shop.shop_name}</h3>
                  <p className="premium-live-shop-area">⌖ {shop.area}, Trichy</p>
                  <p className="premium-live-shop-products">{shop.products || t("Everyday essentials")}</p>
                  <div className="premium-live-shop-bottom"><span>{count} {t("listed price")} {count === 1 ? t("entry") : t("entries")}</span><Link href={"/shops/" + shop.id}>{t("View shop ↗")}</Link></div>
                </article>
              );
            })}
          </div>
        )}
        <Link className="premium-all-shops" href="/shops">{t("View all approved shops")} <span>↗</span></Link>
      </section>

      <section className="premium-owner-cta">
        <div><span className="premium-overline">{t("GROW WITH YOUR COMMUNITY")}</span><h2>{t("Have a shop in Trichy?")}</h2><p>{t("Bring your store online and help nearby customers discover your products and prices.")}</p></div>
        <div className="premium-owner-actions"><Link href="/shop-register">{t("Register your shop")} <span>↗</span></Link><Link href="/shop-owner/login">{t("Shop owner login")}</Link></div>
      </section>
      <footer className="premium-footer"><Link className="brand footer-brand" href="/"><span className="brand-mark">S</span> Smart Deal</Link><span>{t("Local shopping. Smarter savings. Made for Trichy.")}</span><span>© 2026 Smart Deal</span></footer>
    </main>
  );
}
