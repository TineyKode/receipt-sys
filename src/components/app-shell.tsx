"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Receipts" },
  { href: "/receipts/new", label: "New receipt" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title =
    pathname === "/receipts/new" ? "New receipt" : pathname.startsWith("/receipts/") ? "Receipt" : "Receipts";

  return (
    <div className="app-shell">
      <button
        type="button"
        className={open ? "nav-backdrop" : "nav-backdrop nav-backdrop-hidden"}
        aria-label="Close navigation"
        onClick={() => setOpen(false)}
      />
      <aside className={open ? "sidebar sidebar-open no-print" : "sidebar no-print"}>
        <div className="sidebar-brand">
          <Link href="/" onClick={() => setOpen(false)}>
            Receipts
          </Link>
          <button type="button" className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <p className="nav-label">Menu</p>
        <nav aria-label="Main">
          {links.map((link) => {
            const active =
              link.href === "/receipts/new"
                ? pathname === "/receipts/new"
                : pathname === "/" || (pathname.startsWith("/receipts/") && pathname !== "/receipts/new");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? "nav-link nav-active" : "nav-link"}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            );
          })}
          <a className="nav-link" href="/export">
            Export CSV
          </a>
        </nav>
      </aside>
      <div className="app-main">
        <header className="app-top no-print">
          <button type="button" className="icon-button menu-button" aria-label="Open navigation" onClick={() => setOpen(true)}>
            Menu
          </button>
          <p>
            {title === "Receipts" ? (
              <span className="crumb-current">Receipts</span>
            ) : (
              <>
                Receipts <span className="crumb-gap">/</span> <span className="crumb-current">{title}</span>
              </>
            )}
          </p>
        </header>
        <div className="app-content">{children}</div>
      </div>
    </div>
  );
}
