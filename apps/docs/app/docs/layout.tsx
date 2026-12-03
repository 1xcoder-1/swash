import type { ReactNode } from "react";
import { DocsSidebar } from "@/components/docs-sidebar";
import { DocsTopbar } from "@/components/docs-topbar";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-svh flex-col bg-chrome">
      <DocsTopbar />
      <div className="flex min-h-0 flex-1 lg:pt-2" suppressHydrationWarning>
        <DocsSidebar />
        <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">{children}</div>
      </div>
    </div>
  );
}
