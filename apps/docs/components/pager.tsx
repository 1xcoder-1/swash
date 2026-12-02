import Link from "next/link";
import { ALL_LINKS } from "@/lib/nav";

export function Pager({ href }: { href: string }) {
  const index = ALL_LINKS.findIndex((link) => link.href === href);
  if (index < 0) return null;
  const prev = ALL_LINKS[index - 1];
  const next = ALL_LINKS[index + 1];

  return (
    <div className="mt-14 grid grid-cols-2 gap-3 border-t border-border pt-6">
      {prev ? (
        <Link
          href={prev.href}
          className="flex flex-col gap-1 rounded-xl px-4 py-3.5 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-colors hover:bg-foreground/3"
        >
          <span className="text-[11.5px] text-muted-foreground">Previous</span>
          <b className="text-sm font-medium">{prev.label}</b>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={next.href}
          className="flex flex-col items-end gap-1 rounded-xl px-4 py-3.5 text-right shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-colors hover:bg-foreground/3"
        >
          <span className="text-[11.5px] text-muted-foreground">Next</span>
          <b className="text-sm font-medium">{next.label}</b>
        </Link>
      ) : (
        <span />
      )}
    </div>
  );
}
