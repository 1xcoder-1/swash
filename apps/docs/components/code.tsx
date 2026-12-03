"use client";

import { useState } from "react";

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** One pass, so a token is never given markup that the next rule matches again. */
export function highlight(code: string) {
  const src = escapeHtml(code);
  const pattern =
    /(["'])((?:\\.|(?!\1)[^\\])*)\1|\b(import|from|export|default|const|let|function|return|new|true|false|null|undefined|type|interface)\b|(&lt;\/?)([A-Za-z][\w.]*)|(\/\/[^\n]*)/g;

  return src.replace(pattern, (match, quote, _body, keyword, bracket, name) => {
    if (quote) return `<span class="text-[#2f8a5b] dark:text-[#7fd6a2]">${match}</span>`;
    if (keyword) return `<span class="text-[#b06fdb] dark:text-[#c99bf0]">${match}</span>`;
    if (bracket) return `${bracket}<span class="text-[#2f5bf0] dark:text-[#8fb0ff]">${name}</span>`;
    return `<span class="text-muted-foreground">${match}</span>`;
  });
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="m-0 whitespace-pre">
      <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
    </pre>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  variant = "tool",
}: {
  value: string;
  label?: string;
  variant?: "tool" | "page";
}) {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };

  const className =
    variant === "page"
      ? "inline-flex h-[30px] items-center gap-1.5 rounded-[9px] px-2.5 text-[12.5px] whitespace-nowrap text-muted-foreground shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_9%,transparent)] transition-colors hover:bg-foreground/4 hover:text-foreground"
      : "inline-flex items-center gap-1.5 rounded-lg px-2 py-[5px] text-xs text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground";

  return (
    <button type="button" className={className} onClick={copy} aria-label={label}>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-[13px]">
        {done ? (
          <path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <>
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" stroke="currentColor" strokeWidth="1.3" />
            <path
              d="M10.5 3.5v-.4A1.6 1.6 0 0 0 8.9 1.5H4.1A1.6 1.6 0 0 0 2.5 3.1v4.8a1.6 1.6 0 0 0 1.6 1.6h.4"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      <span>{done ? "Copied" : label}</span>
    </button>
  );
}
