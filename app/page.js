"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";

const round2 = (n) => Math.round(n * 100) / 100;

const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

let nextId = 1;
const newId = () => nextId++;

export default function Home() {
  const [people, setPeople] = useState([]);
  const [personName, setPersonName] = useState("");

  const [items, setItems] = useState([]);
  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");

  const [taxPercent, setTaxPercent] = useState("8.25");
  const [tipPercent, setTipPercent] = useState("18");

  // ---- Saving ----
  const { session } = useSession();
  const [title, setTitle] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved
  const [saveError, setSaveError] = useState("");

  // Any change after saving means there's something new to save.
  useEffect(() => {
    setSaveStatus("idle");
    setSaveError("");
  }, [people, items, taxPercent, tipPercent, title]);

  // ---- People ----
  function addPerson(e) {
    e.preventDefault();
    const name = personName.trim();
    if (!name) return;
    const person = { id: newId(), name };
    setPeople([...people, person]);
    // New people join every existing item by default
    setItems(items.map((it) => ({ ...it, sharers: [...it.sharers, person.id] })));
    setPersonName("");
  }

  function removePerson(id) {
    setPeople(people.filter((p) => p.id !== id));
    setItems(items.map((it) => ({ ...it, sharers: it.sharers.filter((s) => s !== id) })));
  }

  // ---- Items ----
  function addItem(e) {
    e.preventDefault();
    const price = parseFloat(itemPrice);
    if (!itemName.trim() || !(price > 0)) return;
    setItems([
      ...items,
      { id: newId(), name: itemName.trim(), price, sharers: people.map((p) => p.id) },
    ]);
    setItemName("");
    setItemPrice("");
  }

  function removeItem(id) {
    setItems(items.filter((it) => it.id !== id));
  }

  function toggleSharer(itemId, personId) {
    setItems(
      items.map((it) => {
        if (it.id !== itemId) return it;
        const has = it.sharers.includes(personId);
        return {
          ...it,
          sharers: has ? it.sharers.filter((s) => s !== personId) : [...it.sharers, personId],
        };
      })
    );
  }

  function reset() {
    setPeople([]);
    setItems([]);
    setPersonName("");
    setItemName("");
    setItemPrice("");
    setTitle("");
  }

  // ---- Math ----
  const tax = Math.max(0, parseFloat(taxPercent) || 0) / 100;
  const tip = Math.max(0, parseFloat(tipPercent) || 0) / 100;

  const subtotals = Object.fromEntries(people.map((p) => [p.id, 0]));
  let unassigned = 0;
  for (const it of items) {
    if (it.sharers.length === 0) {
      unassigned += it.price;
      continue;
    }
    const share = it.price / it.sharers.length;
    for (const s of it.sharers) subtotals[s] += share;
  }

  const rows = people.map((p) => {
    const sub = subtotals[p.id];
    const t = sub * tax;
    const g = sub * tip;
    return { ...p, sub, tax: t, tip: g, total: sub + t + g };
  });

  const billSubtotal = items.reduce((sum, it) => sum + it.price, 0);
  const sum = (key) => rows.reduce((acc, r) => acc + r[key], 0);

  async function saveSplit() {
    setSaveStatus("saving");
    setSaveError("");
    const nameOf = Object.fromEntries(people.map((p) => [p.id, p.name]));
    const { error } = await supabase.from("splits").insert({
      title: title.trim() || null,
      tax_percent: tax * 100,
      tip_percent: tip * 100,
      total: round2(sum("total")),
      people: people.map((p) => p.name),
      items: items.map((it) => ({
        name: it.name,
        price: it.price,
        shared_by: it.sharers.map((s) => nameOf[s]),
      })),
      results: rows.map((r) => ({
        name: r.name,
        food: round2(r.sub),
        tax: round2(r.tax),
        tip: round2(r.tip),
        total: round2(r.total),
      })),
    });
    if (error) {
      setSaveStatus("idle");
      setSaveError(error.message);
    } else {
      setSaveStatus("saved");
    }
  }

  return (
    <main>
      <h1>Split a bill</h1>
      <p className="subtitle">
        Add who&apos;s at the table, enter what was ordered, and see what everyone owes.
      </p>

      {/* People */}
      <section className="card">
        <h2>1. People</h2>
        <form className="row" onSubmit={addPerson}>
          <input
            className="grow"
            type="text"
            placeholder="Name"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
          />
          <button type="submit" disabled={!personName.trim()}>Add person</button>
        </form>
        {people.length > 0 ? (
          <div className="chips">
            {people.map((p) => (
              <span className="chip" key={p.id}>
                {p.name}
                <button aria-label={`Remove ${p.name}`} onClick={() => removePerson(p.id)}>×</button>
              </span>
            ))}
          </div>
        ) : (
          <p className="hint">No one added yet.</p>
        )}
      </section>

      {/* Items */}
      <section className="card">
        <h2>2. Items</h2>
        <form className="row" onSubmit={addItem}>
          <input
            className="grow"
            type="text"
            placeholder="Item (e.g. Pizza)"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
          />
          <input
            type="number"
            placeholder="Price"
            min="0"
            step="0.01"
            value={itemPrice}
            onChange={(e) => setItemPrice(e.target.value)}
          />
          <button type="submit" disabled={!itemName.trim() || !(parseFloat(itemPrice) > 0)}>
            Add item
          </button>
        </form>

        {items.length === 0 && <p className="hint">No items yet.</p>}
        {items.length > 0 && people.length > 0 && (
          <p className="hint">Tap names to choose who shares each item.</p>
        )}

        <div style={{ marginTop: 8 }}>
          {items.map((it) => (
            <div className="item" key={it.id}>
              <div className="row">
                <strong className="grow">{it.name}</strong>
                <span>{money(it.price)}</span>
                <button className="remove" aria-label={`Remove ${it.name}`} onClick={() => removeItem(it.id)}>
                  Remove
                </button>
              </div>
              {people.length > 0 && (
                <div className="sharers">
                  {people.map((p) => (
                    <button
                      key={p.id}
                      className={`toggle ${it.sharers.includes(p.id) ? "on" : ""}`}
                      onClick={() => toggleSharer(it.id, p.id)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
              {it.sharers.length === 0 && (
                <p className="warn">Nobody is assigned to this item.</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Tax & tip */}
      <section className="card">
        <h2>3. Tax &amp; tip</h2>
        <div className="extras">
          <label>
            Tax (%)
            <input type="number" min="0" step="0.01" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
          </label>
          <label>
            Tip (%)
            <input type="number" min="0" step="1" value={tipPercent} onChange={(e) => setTipPercent(e.target.value)} />
          </label>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          {[15, 18, 20, 25].map((pct) => (
            <button key={pct} type="button" className={`toggle ${parseFloat(tipPercent) === pct ? "on" : ""}`} onClick={() => setTipPercent(String(pct))}>
              {pct}%
            </button>
          ))}
        </div>
        <p className="hint">Tax and tip are split in proportion to what each person ordered.</p>
      </section>

      {/* Results */}
      <section className="card">
        <h2>4. Who owes what</h2>
        {people.length === 0 || items.length === 0 ? (
          <p className="hint">Add at least one person and one item to see the split.</p>
        ) : (
          <>
            <table>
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
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{money(r.sub)}</td>
                    <td>{money(r.tax)}</td>
                    <td>{money(r.tip)}</td>
                    <td className="total">{money(r.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>Bill total</td>
                  <td>{money(sum("sub"))}</td>
                  <td>{money(sum("tax"))}</td>
                  <td>{money(sum("tip"))}</td>
                  <td>{money(sum("total"))}</td>
                </tr>
              </tfoot>
            </table>
            {unassigned > 0 && (
              <p className="warn">
                {money(unassigned)} of the {money(billSubtotal)} subtotal isn&apos;t assigned to anyone yet.
              </p>
            )}
          </>
        )}
      </section>

      {/* Save */}
      {people.length > 0 && items.length > 0 && (
        <section className="card">
          <h2>5. Save to history</h2>
          {!supabase ? (
            <p className="hint">Saving needs Supabase. Add your keys to .env.local to turn it on.</p>
          ) : !session ? (
            <p className="hint">
              <Link href="/login">Log in</Link> to save this split to your history.
            </p>
          ) : (
            <>
              <div className="row">
                <input
                  className="grow"
                  type="text"
                  placeholder="Name this split (optional, e.g. Friday dinner)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <button onClick={saveSplit} disabled={saveStatus !== "idle"}>
                  {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "Saved ✓" : "Save"}
                </button>
              </div>
              {saveStatus === "saved" && (
                <p className="success" style={{ marginTop: 8 }}>
                  Saved. <Link href="/history">View history</Link>
                </p>
              )}
              {saveError && <p className="error" style={{ marginTop: 8 }}>{saveError}</p>}
            </>
          )}
        </section>
      )}

      <div className="row" style={{ justifyContent: "flex-end" }}>
        <button className="ghost" onClick={reset}>Start over</button>
      </div>
    </main>
  );
}
