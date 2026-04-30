import type { ReactNode } from "react";

export function Footer(): ReactNode {
  return (
    <footer className="mt-16 border-t border-zinc-800/80 pt-8 text-center text-sm text-zinc-500">
      <p>
        Built by{" "}
        <a
          href="https://theguys.dev"
          className="font-semibold text-zinc-300 underline-offset-4 hover:text-white hover:underline"
          target="_blank"
          rel="noreferrer noopener"
        >
          theGuys
        </a>
      </p>
      <p className="mt-3 max-w-xl mx-auto text-xs leading-relaxed text-zinc-600">
        Unofficial fan-made tracker. Not affiliated with Marvel, Disney, or their
        partners. Film and series details may contain inaccuracies; the watch
        path is curated and will evolve.
      </p>
    </footer>
  );
}
