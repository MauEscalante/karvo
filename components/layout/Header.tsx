"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ChevronDown, Menu, Search, ShoppingBag, User } from "lucide-react";
import { mainNav } from "@/data/navigation";
import { useCart, useCartCount } from "@/lib/cart-store";
import { MegaMenu } from "./MegaMenu";
import { MobileNav } from "./MobileNav";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={clsx("font-display text-2xl font-bold tracking-tight", className)} aria-label="Karvo, ir al inicio">
      KARVO<span className="text-brand">.</span>
    </Link>
  );
}

function BagButton() {
  const count = useCartCount();
  const bump = useCart((s) => s.bump);
  const open = useCart((s) => s.open);
  return (
    <button type="button" onClick={open} className="relative grid size-11 place-items-center rounded-full hover:bg-soft" aria-label={`Abrir la bolsa, ${count} ${count === 1 ? "producto" : "productos"}`}>
      <ShoppingBag className="size-6" aria-hidden />
      {count > 0 && (
        <span key={bump} className="absolute top-0.5 right-0.5 grid min-w-5 animate-bump place-items-center rounded-full bg-brand px-1 text-[11px] leading-5 font-bold text-white">
          {count}
        </span>
      )}
    </button>
  );
}

function SearchForm({ className, id }: { className?: string; id: string }) {
  return (
    <form action="/buscar" role="search" className={clsx("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Buscar productos
      </label>
      <input id={id} name="q" type="search" placeholder="Buscar tapones, accesorios…" className="h-10 w-full rounded-full border border-line bg-soft pr-10 pl-4 text-[15px] placeholder:text-muted" />
      <button type="submit" className="absolute top-0 right-0 grid size-10 place-items-center" aria-label="Buscar">
        <Search className="size-4" aria-hidden />
      </button>
    </form>
  );
}

export function Header() {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Cerrar el mega-menú con Esc o clic afuera
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    const onClick = (e: MouseEvent) => !wrapRef.current?.contains(e.target as Node) && setMegaOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [megaOpen]);

  const hoverOpenedAt = useRef(0);
  const openSoon = () => {
    clearTimeout(closeTimer.current);
    if (!megaOpen) hoverOpenedAt.current = performance.now();
    setMegaOpen(true);
  };
  // Con mouse, el hover ya lo abrió: el clic que viene enseguida no tiene que cerrarlo.
  const onToggleClick = () => {
    if (performance.now() - hoverOpenedAt.current < 500) return setMegaOpen(true);
    setMegaOpen((o) => !o);
  };
  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 150);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div ref={wrapRef} className="relative" onMouseLeave={closeSoon}>
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 md:gap-6 md:px-6">
          <button type="button" className="-ml-2 grid size-11 place-items-center lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Abrir menú" aria-expanded={mobileOpen}>
            <Menu aria-hidden />
          </button>
          <Logo />

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-[15px] font-semibold">
              <li onMouseEnter={openSoon}>
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls="mega-menu"
                  onClick={onToggleClick}
                  className={clsx("flex min-h-11 items-center gap-1 rounded-btn px-3 hover:bg-soft", megaOpen && "bg-soft")}
                >
                  Comprar <ChevronDown className={clsx("size-4 transition-transform", megaOpen && "rotate-180")} aria-hidden />
                </button>
              </li>
              {mainNav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="flex min-h-11 items-center rounded-btn px-3 hover:bg-soft">
                    {n.label}
                    {"note" in n && <span className="ml-1.5 rounded bg-sticker px-1.5 text-[11px] font-bold">QUIZ</span>}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/preguntas-frecuentes" className="flex min-h-11 items-center rounded-btn px-3 hover:bg-soft">
                  Ayuda
                </Link>
              </li>
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <SearchForm id="search-desktop" className="mr-2 hidden w-64 xl:block" />
            <Link href="/buscar" className="grid size-11 place-items-center rounded-full hover:bg-soft xl:hidden" aria-label="Buscar">
              <Search className="size-5" aria-hidden />
            </Link>
            <Link href="/cuenta" className="hidden size-11 place-items-center rounded-full hover:bg-soft sm:grid" aria-label="Mi cuenta">
              <User className="size-6" aria-hidden />
            </Link>
            <BagButton />
          </div>
        </div>

        <MegaMenu open={megaOpen} onNavigate={() => setMegaOpen(false)} onMouseEnter={openSoon} />
      </div>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
