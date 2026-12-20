"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "./brand-mark";
import { ArrowLeftIcon, CloseIcon, MenuIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";

const NAV_ITEMS = [
  { href: "/", label: "الرئيسية" },
  { href: "/play", label: "ابدأ التحدي" },
  { href: "/review", label: "المراجعة" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="الصفحة الرئيسية — المسابقة السنوية لعام 2026 — مدرسة السلام ميتزاكو">
          <BrandMark className="brand-mark" />
          <span className="brand-text">
            <span className="brand-title">المسابقة السنوية لعام 2026</span>
            <span className="brand-sub">مدرسة السلام ميتزاكو</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link${isActive(item.href) ? " is-active" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <Link href="/play" className="btn btn--primary btn--sm header-cta">
            ابدأ الآن
            <ArrowLeftIcon className="btn-icon" />
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        className={`mobile-nav${open ? " is-open" : ""}`}
        aria-label="التنقل للجوال"
        hidden={!open}
      >
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`mobile-nav-link${isActive(item.href) ? " is-active" : ""}`}
          >
            {item.label}
          </Link>
        ))}
        <Link href="/play" className="btn btn--primary">
          ابدأ التحدي الآن
          <ArrowLeftIcon className="btn-icon" />
        </Link>
      </nav>
    </header>
  );
}
