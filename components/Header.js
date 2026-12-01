"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading } = useSession();

  // ---- Theme ----
  const [theme, setTheme] = useState(null);
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "light");
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  }

  async function logOut() {
    await supabase?.auth.signOut();
    router.push("/login");
  }

  const navLink = (href, label) => (
    <Link href={href} className={`nav-link ${pathname === href ? "active" : ""}`}>
      {label}
    </Link>
  );

  return (
    <header className="topbar">
      <nav className="nav">
        <Link href="/" className="brand">Bill Splitter</Link>
        {navLink("/", "Split")}
        {navLink("/history", "History")}
      </nav>
      <div className="nav">
        {!loading && session && (
          <>
            <span className="who" title={session.user.email}>{session.user.email}</span>
            <button className="ghost small" onClick={logOut}>Log out</button>
          </>
        )}
        {!loading && !session && pathname !== "/login" && (
          <Link href="/login" className="nav-link">Log in</Link>
        )}
        {theme && (
          <button className="ghost small" onClick={toggleTheme} aria-label="Toggle dark mode">
            {theme === "dark" ? "☀ Light" : "☾ Dark"}
          </button>
        )}
      </div>
    </header>
  );
}
