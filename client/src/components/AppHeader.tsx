"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, QrCode, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePreferences } from "@/components/PreferencesProvider";

const NAV_ROUTES = [
  { href: "/", key: "home" as const },
  { href: "/scan", key: "scan" as const },
  { href: "/options", key: "options" as const },
];

export function AppHeader() {
  const pathname = usePathname();
  const { t } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl"
      style={{
        background: "var(--surface-tint)",
        borderColor: "var(--border)",
      }}
    >
      <div className="page-container flex h-[4.5rem] items-center justify-between gap-3">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          aria-label={`Travel Guide — ${t.nav.tagline}`}
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-[var(--shadow-sm)] transition-transform duration-300 group-hover:rotate-6"
            style={{ background: "linear-gradient(135deg, #14b8a6, #4f46e5)" }}
          >
            <Compass className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight">Travel Guide</span>
            <span className="hidden text-[11px] text-[var(--subtle)] sm:block">
              {t.nav.tagline}
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ROUTES.map((route) => {
            const active = isActive(route.href);
            return (
              <Link
                key={route.href}
                href={route.href}
                aria-current={active ? "page" : undefined}
                className="rounded-xl px-3.5 py-2 text-sm font-medium transition"
                style={{
                  background: active ? "var(--accent-soft)" : "transparent",
                  color: active ? "var(--accent-strong)" : "var(--muted)",
                }}
              >
                {t.nav[route.key]}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            href="/scan"
            className="btn btn-primary hidden sm:inline-flex"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">{t.common.scanQr}</span>
            <span className="lg:hidden">{t.common.scan}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t.common.closeMenu : t.common.openMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border md:hidden"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="border-t md:hidden"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <nav aria-label="Mobile" className="page-container flex flex-col gap-1 py-3">
            {NAV_ROUTES.map((route) => {
              const active = isActive(route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  aria-current={active ? "page" : undefined}
                  className="rounded-xl px-4 py-3 text-sm font-medium transition"
                  style={{
                    background: active ? "var(--accent-soft)" : "transparent",
                    color: active ? "var(--accent-strong)" : "var(--text)",
                  }}
                >
                  {t.nav[route.key]}
                </Link>
              );
            })}
            <Link href="/scan" className="btn btn-primary mt-2">
              <QrCode className="h-4 w-4" aria-hidden="true" />
              {t.common.scanQr}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
