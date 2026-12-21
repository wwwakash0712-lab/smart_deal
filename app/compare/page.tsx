"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import CustomerNav from "../components/CustomerNav";
import { useLanguage } from "../components/LanguageProvider";

type Price = {
  id: string; shop_id: string; product_name: string; category: string; unit: string;
  price: number; stock_status: string; updated_at: string; shop_name: string; area: string;
};
type HistoryItem = { id: string; price: number; recorded_at: string };

function freshness(value: string) {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return { label: "Update time unavailable", stale: true };
  const hours = Math.max(0, (Date.now() - time) / 3600000);
  if (hours < 24) return { label: hours < 1 ? "Updated less than an hour ago" : `Updated ${Math.floor(hours)}h ago`, stale: false };
  if (hours < 48) return { label: "Updated yesterday", stale: false };
  if (hours < 24 * 7) return { label: `Updated ${Math.floor(hours / 24)} days ago`, stale: hours >= 72 };
  return { label: `Last updated ${new Date(value).toLocaleDateString("en-IN")}`, stale: true };
}

export default function ComparePage() {
  const { t } = useLanguage();
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("All areas");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("name");
  const [report, setReport] = useState<Price | null>(null);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState("");
  const [added, setAdded] = useState("");
  const [historyFor, setHistoryFor] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyMessage, setHistoryMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: approved, error } = await supabase.from("approved_shops").select("id,shop_name,area");
      if (error || !approved?.length) {
        if (active) { setPrices([]); setLoading(false); }
        return;
      }
      const shops = new Map(approved.map((shop) => [shop.id, shop]));
      const { data } = await supabase.from("public_shop_prices")
        .select("id,shop_id,product_name,category,unit,price,stock_status,updated_at,shop_name,area")
        .in("shop_id", Array.from(shops.keys())).order("product_name");
      if (active) {
        const loadedPrices = (data ?? []).map((p) => ({
          ...p,
          shop_name: shops.get(p.shop_id)?.shop_name ?? p.shop_name,
          area: shops.get(p.shop_id)?.area ?? p.area,
          stock_status: p.stock_status ?? "in_stock",
        })) as Price[];
        setPrices(loadedPrices);

        // Honour category links from the home page, matching database labels
        // without depending on capitalization or display punctuation.
        const requestedCategory = new URLSearchParams(window.location.search).get("category")?.trim();
        if (requestedCategory) {
          const match = loadedPrices.find(
            (price) => price.category?.trim().toLocaleLowerCase() === requestedCategory.toLocaleLowerCase()
          );
          if (match) setCategory(match.category);
        }
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const areas = ["All areas", ...Array.from(new Set(prices.map((p) => p.area).filter(Boolean))).sort()];
  const categories = ["All categories", ...Array.from(new Set(prices.map((p) => p.category).filter(Boolean))).sort()];
  const filtered = useMemo(() => prices.filter((p) =>
    (area === "All areas" || p.area === area) &&
    (category === "All categories" || p.category === category) &&
    (!search.trim() || [p.product_name, p.shop_name, p.area, p.category].join(" ").toLowerCase().includes(search.trim().toLowerCase()))
  ), [prices, area, category, search]);

  const groups = useMemo(() => {
    const map = new Map<string, Price[]>();
    filtered.forEach((p) => {
      const key = p.product_name.toLowerCase().trim() + "__" + p.unit.toLowerCase().trim();
      map.set(key, [...(map.get(key) ?? []), p]);
    });
    return Array.from(map.values()).map((group) => {
      const ordered = [...group].sort((a, b) => {
        const aAvailable = a.stock_status !== "out_of_stock";
        const bAvailable = b.stock_status !== "out_of_stock";
        if (aAvailable !== bAvailable) return aAvailable ? -1 : 1;
        return Number(a.price) - Number(b.price);
      });
      return ordered;
    }).sort((a, b) => {
      const aPrices = a.filter((p) => p.stock_status !== "out_of_stock");
      const bPrices = b.filter((p) => p.stock_status !== "out_of_stock");
      const aLow = Number((aPrices[0] ?? a[0]).price);
      const bLow = Number((bPrices[0] ?? b[0]).price);
      if (sort === "cheap") return aLow - bLow;
      if (sort === "saving") {
        const aVals = aPrices.map((p) => Number(p.price));
        const bVals = bPrices.map((p) => Number(p.price));
        const aGap = aVals.length > 1 ? Math.max(...aVals) - Math.min(...aVals) : 0;
        const bGap = bVals.length > 1 ? Math.max(...bVals) - Math.min(...bVals) : 0;
        return bGap - aGap;
      }
      return a[0].product_name.localeCompare(b[0].product_name);
    });
  }, [filtered, sort]);

  function addToList(p: Price) {
    const key = p.product_name.trim().toLowerCase() + "__" + p.unit.trim().toLowerCase();
    try {
      const saved = localStorage.getItem("smart-deal-shopping-list");
      const parsed = saved ? JSON.parse(saved) : {};
      const current: Record<string, { name: string; unit: string; quantity: number }> =
        parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
      current[key] = { name: p.product_name, unit: p.unit, quantity: Math.min(99, Math.max(1, Number(current[key]?.quantity) || 0) + 1) };
      localStorage.setItem("smart-deal-shopping-list", JSON.stringify(current));
      setAdded(key);
    } catch { setNotice("Could not save to your list. Please check browser storage settings."); }
  }

  async function showHistory(p: Price) {
    if (historyFor === p.id) { setHistoryFor(""); return; }
    setHistoryFor(p.id);
    setHistory([]);
    setHistoryMessage("");
    setHistoryLoading(true);
    const { data, error } = await supabase.from("public_price_history")
      .select("id,price,recorded_at").eq("shop_product_id", p.id)
      .order("recorded_at", { ascending: false }).limit(8);
    setHistoryLoading(false);
    if (error) setHistoryMessage("Price history is not available yet for this product.");
    else if (!data?.length) setHistoryMessage("No earlier price updates recorded yet.");
    else setHistory(data as HistoryItem[]);
  }

  async function submit() {
    if (!report || !reason.trim()) return;
    const { error } = await supabase.from("price_issue_reports").insert({
      shop_id: report.shop_id, shop_name: report.shop_name, product_name: report.product_name,
      category: report.category, unit: report.unit, displayed_price: Number(report.price),
      report_reason: reason.trim().slice(0, 500),
    });
    setReport(null);
    setReason("");
    setNotice(error ? "Could not submit report. Please try again." : "Thanks — your price report was sent to the Smart Deal admin.");
  }

  const stock = (value: string) => value === "out_of_stock"
    ? ["Out of Stock", "Check with Store"]
    : value === "low_stock" ? ["Low Stock", "Limited availability"] : ["In Stock", "Available"];

  return (
    <main className="customer-page">
      <CustomerNav />
      <section className="page-shell">
        <div className="page-heading">
          <span className="eyebrow">{t("COMPARE BEFORE YOU BUY")}</span>
          <h1>{t("Compare shop prices")}</h1>
          <p>{t("Compare the same product and pack size across approved Trichy shops.")}</p>
        </div>
        <div className="page-filters compare-page-filters">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Search product or shop...")} aria-label="Search prices" />
          <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Filter by area">{areas.map((a) => <option key={a}>{a}</option>)}</select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">{categories.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort comparison results">
            <option value="name">{t("Product: A–Z")}</option><option value="cheap">{t("Lowest available price")}</option><option value="saving">{t("Biggest price difference")}</option>
          </select>
        </div>
        <p className="compare-result-count">{groups.length} {t("products matched")} · {filtered.length} {t("price entries")}</p>
        {notice && <p className="admin-success" role="status">{notice}</p>}
        {loading ? <p className="shops-status">{t("Loading shop prices...")}</p> : groups.length === 0 ? <p className="shops-status">{t("No matching prices found.")}</p> : (
          <div className="comparison-grid">
            {groups.map((items) => {
              const available = items.filter((p) => p.stock_status !== "out_of_stock");
              const low = available.length ? Math.min(...available.map((p) => Number(p.price))) : Math.min(...items.map((p) => Number(p.price)));
              const high = available.length ? Math.max(...available.map((p) => Number(p.price))) : low;
              const best = available.length ? available[0] : null;
              return (
                <article className="comparison-card" key={items[0].id}>
                  <div className="comparison-card-heading">
                    <div><span className="product-category">{items[0].category}</span><h3>{items[0].product_name}</h3><p>{t("Same listed unit:")} {items[0].unit}</p></div>
                    {available.length > 1 && high > low && <span className="comparison-savings">Save up to ₹{(high - low).toFixed(2)}</span>}
                  </div>
                  <button type="button" className="add-shopping-item" onClick={() => addToList(items[0])}>
                    {added === items[0].product_name.trim().toLowerCase() + "__" + items[0].unit.trim().toLowerCase() ? "✓ " + t("Added to my list") : "+ " + t("Add to shopping list")}
                  </button>
                  <div className="comparison-shop-list">
                    {items.map((p) => {
                      const isBest = best?.id === p.id;
                      const fresh = freshness(p.updated_at);
                      return (
                        <div className={isBest ? "comparison-shop best-price" : "comparison-shop"} key={p.id}>
                          <div>
                            <strong>{p.shop_name}</strong>
                            <span>{p.area}{isBest ? " · " + t("Best available price") : ""}</span>
                            <span className={"stock-status " + p.stock_status}>{stock(p.stock_status)[0]}</span>
                            <span className={"stock-status-note " + p.stock_status + "_note"}>{stock(p.stock_status)[1]}</span>
                            <span className={"price-freshness " + (fresh.stale ? "price-stale" : "")}>{fresh.label}</span>
                            <div className="compare-row-links">
                              <Link className="small-shop-link" href={"/shops/" + p.shop_id}>{t("Shop details")}</Link>
                              <button type="button" className="history-link" onClick={() => showHistory(p)}>{historyFor === p.id ? t("Hide history") : t("Price history")}</button>
                              <button type="button" className="report-one-price" onClick={() => { setReport(p); setReason(""); }}>{t("Report")}</button>
                            </div>
                            {historyFor === p.id && <div className="price-history-panel">
                              <strong>{t("Recent price updates")}</strong>
                              {historyLoading ? <p>{t("Loading history...")}</p> : history.length ? history.map((h) => <div key={h.id}><span>{new Date(h.recorded_at).toLocaleString("en-IN")}</span><b>₹{Number(h.price).toFixed(2)}</b></div>) : <p>{historyMessage}</p>}
                            </div>}
                          </div>
                          <strong className="comparison-price">₹{Number(p.price).toFixed(2)}</strong>
                        </div>
                      );
                    })}
                  </div>
                  {!best && <p className="compare-no-stock">{t("All listed shops currently mark this product out of stock. Please confirm before visiting.")}</p>}
                </article>
              );
            })}
          </div>
        )}
        {report && <div className="detail-review-form report-form">
          <h3>{t("Report incorrect price")}</h3><p>{report.product_name} · {report.shop_name} · ₹{Number(report.price).toFixed(2)}</p>
          <label>{t("What is wrong?")}<textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} /></label>
          <button className="primary-button" disabled={!reason.trim()} onClick={submit}>{t("Submit report")}</button>
          <button className="text-button" onClick={() => setReport(null)}>{t("Cancel")}</button>
        </div>}
      </section>
      <footer><Link className="brand footer-brand" href="/"><span className="brand-mark">S</span> Smart Deal</Link><span>{t("Made for smarter shopping in Trichy.")}</span><span>© 2026 Smart Deal</span></footer>
    </main>
  );
}
