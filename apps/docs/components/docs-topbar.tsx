"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { ALL_LINKS } from "@/lib/nav";

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const timer = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_LINKS.slice(0, 8);
    return ALL_LINKS.filter(
      (link) => link.label.toLowerCase().includes(q) || link.group.toLowerCase().includes(q),
    ).slice(0, 12);
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-60 flex items-start justify-center bg-black/35 pt-[12vh] backdrop-blur-[3px]"
    >
      <div
        role="dialog"
        aria-label="Search docs"
        onClick={(event) => event.stopPropagation()}
        className="w-[min(560px,calc(100vw-32px))] overflow-hidden rounded-[14px] bg-popover shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_10%,transparent),var(--shadow-pop)]"
      >
        <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-3">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-muted-foreground">
            <circle cx="7" cy="7" r="4.4" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.4 10.4 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search docs"
            aria-label="Search docs"
            className="flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-foreground/40"
          />
          <kbd className="rounded-md bg-foreground/5 px-1.5 py-px font-sans text-[11px] font-medium text-muted-foreground ring-1 ring-foreground/6">
            esc
          </kbd>
        </div>
        <ul className="max-h-[360px] overflow-y-auto p-1.5">
          {results.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={onClose}
                className="flex items-center justify-between gap-3 rounded-[9px] px-2.5 py-2 text-[13.5px] transition-colors hover:bg-foreground/5"
              >
                <span>{link.label}</span>
                <span className="text-[11.5px] text-muted-foreground">{link.group}</span>
              </Link>
            </li>
          ))}
          {results.length === 0 ? (
            <li className="px-2.5 py-3.5 text-[13px] text-muted-foreground">No pages match that.</li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}

export function DocsTopbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="grid h-14 shrink-0 grid-cols-[1fr_auto] items-center gap-2 px-3 md:px-5 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:z-20 lg:grid-cols-[1fr_auto_1fr] lg:[&>*]:pointer-events-auto">
        <div className="flex items-center gap-1 justify-self-start">
          <Link href="/" aria-label="swash home" className="flex items-center gap-2 rounded-lg text-[15px] font-semibold tracking-tight whitespace-nowrap">
            <Logo className="h-5 w-auto text-foreground" />
            <span>swash</span>
          </Link>
        </div>

        <nav aria-label="Sections" className="hidden items-center gap-0.5 lg:flex">
          <Link
            href="/docs/components/wobble"
            className="inline-flex h-8 items-center rounded-[10px] px-3 text-[13.5px] text-foreground/55 transition-colors hover:bg-foreground/4 hover:text-foreground"
          >
            Text effects
          </Link>
          <Link
            href="/docs"
            className="inline-flex h-8 items-center rounded-[10px] px-3 text-[13.5px] text-foreground/55 transition-colors hover:bg-foreground/4 hover:text-foreground"
          >
            Docs
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-1 justify-self-end">
          <button
            type="button"
            aria-label="Search docs"
            onClick={() => setOpen(true)}
            className="hidden h-9 w-52 items-center gap-2 rounded-[10px] bg-background pr-2 pl-2.5 text-[13.5px] text-foreground/45 shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-black/7 transition-colors hover:text-foreground/70 lg:flex dark:bg-white/4 dark:ring-white/8"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="4.4" stroke="currentColor" strokeWidth="1.4" />
              <path d="M10.4 10.4 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="flex-1 text-left">Search docs</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded-md bg-foreground/5 px-1.5 py-px font-sans text-[11px] font-medium text-muted-foreground ring-1 ring-foreground/6">
                ⌘
              </kbd>
              <kbd className="rounded-md bg-foreground/5 px-1.5 py-px font-sans text-[11px] font-medium text-muted-foreground ring-1 ring-foreground/6">
                K
              </kbd>
            </span>
          </button>
          <ThemeToggle />
          <Link
            href="/docs/installation"
            className="ml-1 inline-flex h-9 items-center rounded-[10px] bg-primary px-3.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-[filter] hover:brightness-110 active:translate-y-px"
          >
            Get swash
          </Link>
        </div>
      </header>
      <SearchDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
