import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }): ReactNode {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-48 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="relative z-[1] mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        {children}
      </div>
    </div>
  );
}
