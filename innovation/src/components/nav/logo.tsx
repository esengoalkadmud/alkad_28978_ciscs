import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 select-none focus-visible:outline-none"
    >
      <span className="flex size-8 items-center justify-center border border-primary/50 bg-primary/15 text-primary">
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
        >
          <path d="M4 7h16v10H4z" />
          <path d="M9 7V4h6v3" />
          <path d="M9 12h6" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block text-base font-bold tracking-tight text-foreground">
          CISCS VAULT
        </span>
        <span className="block text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
          Spoilage Control
        </span>
      </span>
    </Link>
  );
}
