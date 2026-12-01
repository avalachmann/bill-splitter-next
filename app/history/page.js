"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useSession } from "../../lib/useSession";
import SetupNotice from "../../components/SetupNotice";

const money = (n) =>
  Number(n).toLocaleString("en-US", { style: "currency", currency: "USD" });

const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function HistoryPage() {
  const router = useRouter();
  const { session, loading } = useSession();
  const [splits, setSplits] = useState(null); // null = still loading
  const [error, setError] = useState("");

  // Logged out? Send to login, then come back here.
  useEffect(() => {
    if (supabase && !loading && !session) router.replace("/login?next=/history");
  }, [loading, session, router]);

  useEffect(() => {
    if (!session) return;
    supabase
      .from("splits")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setSplits(data);
      });
  }, [session]);

  async function deleteSplit(id) {
    if (!confirm("Delete this split from your history?")) return;
    const { error } = await supabase.from("splits").delete().eq("id", id);
    if (error) setError(error.message);
    else setSplits((prev) => prev.filter((s) => s.id !== id));
  }

  if (!supabase) {
    return (
      <main>
        <h1>History</h1>
        <SetupNotice />
      </main>
    );
  }

  return (
    <main>
      <h1>History</h1>
      <p className="subtitle">Every split you&apos;ve saved, newest first.</p>

      {error && <p className="error">{error}</p>}
      {(loading || (session && splits === null && !error)) && <p className="hint">Loading…</p>}

      {splits?.length === 0 && (
        <section className="card">
          <p className="hint" style={{ margin: 0 }}>
            Nothing saved yet. <Link href="/">Split a bill</Link> and press Save.
          </p>
        </section>
      )}

      {splits?.map((s) => (
        <section className="card" key={s.id}>
          <div className="split-head">
            <div>
              <h2>{s.title || "Untitled split"}</h2>
              <div className="meta">
                {when(s.created_at)} · {s.people.length}{" "}
                {s.people.length === 1 ? "person" : "people"} · tax {Number(s.tax_percent)}% · tip{" "}
                {Number(s.tip_percent)}%
              </div>
            </div>
            <div className="big">{money(s.total)}</div>
          </div>

          <table style={{ marginTop: 12 }}>
            <thead>
              <tr>
                <th>Person</th>
                <th>Food</th>
                <th>Tax</th>
                <th>Tip</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {s.results.map((r, i) => (
                <tr key={i}>
                  <td>{r.name}</td>
                  <td>{money(r.food)}</td>
                  <td>{money(r.tax)}</td>
                  <td>{money(r.tip)}</td>
                  <td className="total">{money(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="row" style={{ justifyContent: "space-between", marginTop: 4 }}>
            <details>
              <summary>
                {s.items.length} {s.items.length === 1 ? "item" : "items"}
              </summary>
              <ul className="items">
                {s.items.map((it, i) => (
                  <li key={i}>
                    {it.name}: {money(it.price)}
                    {it.shared_by.length > 0 ? ` (${it.shared_by.join(", ")})` : " (no one)"}
                  </li>
                ))}
              </ul>
            </details>
            <button className="remove" onClick={() => deleteSplit(s.id)}>Delete</button>
          </div>
        </section>
      ))}
    </main>
  );
}
