"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { NAV } from "@/lib/nav";

export function DocsSidebar() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV;
    return NAV.map((group) => ({
      ...group,
      links: group.links.filter((link) => link.label.toLowerCase().includes(q)),
    })).filter((group) => group.links.length > 0);
  }, [query]);

  return (
    <aside
      aria-label="Docs"
      className="no-scrollbar hidden w-64 shrink-0 overflow-y-auto overscroll-contain px-3 pt-1 pb-4 lg:mt-12 lg:block"
    >
      <div className="flex flex-col gap-4">
        <label className="relative flex h-8 items-center rounded-[10px] bg-background ring-1 ring-black/7 focus-within:ring-2 focus-within:ring-ring/40 dark:bg-white/4 dark:ring-white/8">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 size-3.5 text-foreground/40"
          >
            <circle cx="7" cy="7" r="4.4" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.4 10.4 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Filter pages"
            aria-label="Filter pages"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-full w-full bg-transparent pr-7 pl-8 text-[13px] outline-none placeholder:text-foreground/40"
          />
        </label>

        <nav aria-label="Docs" className="flex flex-col gap-7">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3.5 font-mono text-[10.5px] font-medium tracking-[0.16em] text-foreground/40 uppercase">
                {group.title}
              </p>
              <ul className="flex flex-col gap-px">
                {group.links.map((link) => {
                  const on = pathname === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={on ? "page" : undefined}
                        className={`relative flex h-8 items-center gap-2 rounded-[10px] pr-2.5 pl-3.5 text-[13.5px] transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none ${
                          on
                            ? "font-medium text-foreground bg-foreground/[0.055] shadow-[inset_0_1px_2px_rgb(0_0_0/0.1),inset_0_0_0_1px_rgb(0_0_0/0.035),0_1px_0_rgb(255_255_255/0.7)] dark:bg-black/30 dark:shadow-[inset_0_1px_3px_rgb(0_0_0/0.6),inset_0_0_0_1px_rgb(0_0_0/0.3),0_1px_0_rgb(255_255_255/0.05)]"
                            : "text-foreground/60 hover:bg-foreground/4 hover:text-foreground"
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate">{link.label}</span>
                        {link.isNew ? (
                          <span className="rounded-md bg-brand/10 px-1.5 py-px text-[10.5px] font-medium text-brand">
                            New
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
