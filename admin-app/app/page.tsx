"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Shop = { id:string; shop_name:string; owner_name:string; mobile:string; address:string; area:string; products:string|null; status:string; created_at:string };
type Report = { id:string; shop_id:string; shop_name:string; product_name:string; category:string; unit:string; displayed_price:number; report_reason:string; status:string; created_at:string; notified?:boolean };
type Review = { id:string; shop_id:string; customer_name:string; rating:number; review:string; status:string; created_at:string; shop?:{shop_name:string}|{shop_name:string}[]|null };

export default function AdminHome() {
 const router=useRouter();
 const [ready,setReady]=useState(false),[busy,setBusy]=useState(""),[notice,setNotice]=useState(""),[error,setError]=useState("");
 const [shops,setShops]=useState<Shop[]>([]),[reports,setReports]=useState<Report[]>([]),[reviews,setReviews]=useState<Review[]>([]);
 const load=useCallback(async()=>{
  setError("");
  const [s,r,v,n]=await Promise.all([
   supabase.from("shops").select("id,shop_name,owner_name,mobile,address,area,products,status,created_at").eq("status","pending").order("created_at",{ascending:false}),
   supabase.from("price_issue_reports").select("id,shop_id,shop_name,product_name,category,unit,displayed_price,report_reason,status,created_at").order("created_at",{ascending:false}),
   supabase.from("shop_reviews").select("id,shop_id,customer_name,rating,review,status,created_at,shop:shops(shop_name)").eq("status","pending").order("created_at",{ascending:false}),
   supabase.from("shop_owner_notifications").select("report_id")
  ]);
  if(s.error||r.error||v.error){setError("Could not load all admin data. Confirm the Supabase migrations and admin permissions.");}
  setShops((s.data??[]) as Shop[]);
  const sent=new Set((n.data??[]).map((x:{report_id:string})=>x.report_id));
  setReports(((r.data??[]) as Report[]).map(x=>({...x,notified:sent.has(x.id)})));
  setReviews((v.data??[]) as Review[]);
 },[]);
 useEffect(()=>{let live=true;(async()=>{
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){router.replace("/login");return;}
  const {data:admin}=await supabase.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();
  if(!live)return;
  if(!admin){await supabase.auth.signOut();router.replace("/login");return;}
  await load();if(live)setReady(true);
 })();return()=>{live=false};},[router,load]);
 async function approveShop(id:string,status:"approved"|"rejected"){
  setBusy(id);setError("");setNotice("");
  const {error:e}=await supabase.rpc("admin_review_shop",{p_shop_id:id,p_status:status});
  setBusy("");if(e){setError("Shop review failed. Check the admin SQL migration.");return;}
  setNotice(status==="approved"?"Shop approved.":"Shop rejected.");await load();
 }
 async function moderate(id:string,status:"approved"|"rejected"){
  setBusy(id);setError("");const {error:e}=await supabase.from("shop_reviews").update({status}).eq("id",id);
  setBusy("");if(e){setError("Review moderation failed.");return;}setNotice("Review updated.");await load();
 }
 async function notify(report:Report){
  setBusy(report.id);setError("");const {error:e}=await supabase.from("shop_owner_notifications").insert({
   shop_id:report.shop_id,report_id:report.id,message:"Please check the reported price for "+report.product_name+" ("+report.unit+"). Customer report: "+report.report_reason
  });
  if(e){setBusy("");setError("Could not notify shop owner: "+e.message);return;}
  await supabase.from("price_issue_reports").update({status:"reviewed"}).eq("id",report.id);
  setBusy("");setNotice("Correction request sent to "+report.shop_name+".");await load();
 }
 async function signOut(){await supabase.auth.signOut();router.replace("/login");}
 if(!ready)return <main className="loading">Verifying administrator access…</main>;
 return <main className="dashboard">
  <header className="topbar"><div className="brand"><span className="brand-mark">S</span><span>Smart Deal <small>ADMIN</small></span></div><Link className="secondary" href="/services">Services moderation</Link><button className="secondary" onClick={signOut}>Sign out</button></header>
  <section className="hero"><p className="eyebrow">TRICHY OPERATIONS</p><h1>Control centre</h1><p>Review partner shops, customer price reports and public reviews.</p>
   <div className="stats"><article><strong>{shops.length}</strong><span>Pending shops</span></article><article><strong>{reports.filter(x=>x.status==="pending").length}</strong><span>Price reports</span></article><article><strong>{reviews.length}</strong><span>Reviews to moderate</span></article></div>
  </section>
  {notice&&<p className="success">{notice}</p>}{error&&<p className="error">{error}</p>}
  <section className="panel"><div className="section-head"><div><p className="eyebrow">PARTNER MANAGEMENT</p><h2>Shop registrations</h2></div><span>{shops.length} waiting</span></div>
   {shops.length===0?<p className="empty">No pending shop registrations.</p>:shops.map(s=><article className="item" key={s.id}><div className="item-head"><h3>{s.shop_name}</h3><span className="pending">PENDING</span></div><p><b>Owner:</b> {s.owner_name} · {s.mobile}</p><p><b>Address:</b> {s.address}, {s.area}</p><p><b>Products:</b> {s.products||"Not provided"}</p><div className="actions"><button disabled={busy===s.id} onClick={()=>approveShop(s.id,"approved")}>Approve shop</button><button className="danger" disabled={busy===s.id} onClick={()=>approveShop(s.id,"rejected")}>Reject</button></div></article>)}
  </section>
  <section className="panel"><div className="section-head"><div><p className="eyebrow">CUSTOMER FEEDBACK</p><h2>Price reports</h2></div><span>{reports.length} total</span></div>
   {reports.length===0?<p className="empty">No price reports submitted yet.</p>:reports.map(r=><article className="item" key={r.id}><div className="item-head"><h3>{r.product_name} · {r.shop_name}</h3><span className={r.status==="pending"?"pending":"done"}>{r.status}</span></div><p><b>Displayed:</b> ₹{Number(r.displayed_price).toFixed(2)} / {r.unit} · {r.category}</p><p><b>Reason:</b> {r.report_reason}</p><p className="muted">{new Date(r.created_at).toLocaleString("en-IN")}</p>{!r.notified&&<div className="actions"><button disabled={busy===r.id} onClick={()=>notify(r)}>Notify shop owner</button></div>}{r.notified&&<p className="success-inline">Shop owner notified</p>}</article>)}
  </section>
  <section className="panel"><div className="section-head"><div><p className="eyebrow">COMMUNITY QUALITY</p><h2>Review moderation</h2></div><span>{reviews.length} waiting</span></div>
   {reviews.length===0?<p className="empty">No reviews waiting for approval.</p>:reviews.map(v=>{const shop=Array.isArray(v.shop)?v.shop[0]:v.shop;return <article className="item" key={v.id}><div className="item-head"><h3>{shop?.shop_name||"Shop review"} · {"★".repeat(v.rating)}</h3><span className="pending">PENDING</span></div><p><b>{v.customer_name}</b></p><p>{v.review}</p><div className="actions"><button disabled={busy===v.id} onClick={()=>moderate(v.id,"approved")}>Approve</button><button className="danger" disabled={busy===v.id} onClick={()=>moderate(v.id,"rejected")}>Reject</button></div></article>})}
  </section>
  <footer>Smart Deal Admin · Private access only · © 2026</footer>
 </main>;
}