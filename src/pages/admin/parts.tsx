import type { ReactNode } from "react";
import { IconChevronDown, IconChevronLeft, IconChevronRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { CARD } from "./gauges";

export function AdminPageHeader({ title, lede, action }: { title: string; lede?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-h2 font-semibold text-foreground">{title}</h1>
        {lede ? <p className="mt-1.5 max-w-2xl text-body text-muted">{lede}</p> : null}
      </div>
      {action ? <div className="min-w-0 max-w-full">{action}</div> : null}
    </header>
  );
}

export function Panel({
  title,
  aside,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn(CARD, className)}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="text-body font-semibold text-foreground">{title}</h2>
          {aside}
        </div>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = "default",
  to,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "accent";
  to?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-surface px-5 py-4",
        tone === "accent" ? "border-accent/40 bg-accent/[0.06]" : "border-border",
      )}
    >
      <p className="text-caption font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={cn("mt-1.5 text-h2 font-semibold leading-none", tone === "accent" ? "text-accent" : "text-foreground")}>{value}</p>
      {hint ? <p className="mt-2 text-caption text-muted">{hint}</p> : null}
      {to ? <div className="mt-2">{to}</div> : null}
    </div>
  );
}

export function StatusPill({ tone, children }: { tone: "waiting" | "done" | "warn" | "bad" | "muted"; children: ReactNode }) {
  const styles = {
    waiting: "bg-accent/15 text-accent",
    done: "bg-success-muted text-success",
    warn: "bg-warning-muted text-warning",
    bad: "bg-destructive-muted text-destructive",
    muted: "bg-surface-muted text-muted",
  } as const;
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-caption font-medium", styles[tone])}>{children}</span>
  );
}

export function EmptyPanel({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-12 text-center">
      <p className="text-body-lg font-semibold text-foreground">{title}</p>
      <p className="mx-auto mt-1.5 max-w-md text-body-sm text-muted">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function TabBar<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-6 overflow-x-auto border-b border-border-subtle">
      {tabs.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 text-body-sm font-medium motion-safe:transition-colors",
            value === item.id ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground",
          )}
        >
          {item.label}
          {item.count !== undefined ? (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-caption",
                value === item.id ? "bg-accent/15 text-accent" : "bg-surface-muted text-muted",
              )}
            >
              {item.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export function whenText(iso: string) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(ms);
}

/** A button-looking radio card used for choices where each option needs a sentence of explanation. */
export function ChoiceCard({
  checked,
  onSelect,
  title,
  hint,
  name,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  hint: string;
  name: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 motion-safe:transition-colors",
        checked ? "border-accent bg-accent/[0.07]" : "border-border hover:border-foreground/30",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
          checked ? "border-accent" : "border-foreground/40",
        )}
      >
        {checked ? <span className="h-2.5 w-2.5 rounded-full bg-accent" /> : null}
      </span>
      <span className="min-w-0">
        <span className="block text-body-sm font-medium text-foreground">{title}</span>
        <span className="mt-0.5 block text-caption text-muted">{hint}</span>
      </span>
    </label>
  );
}

/** A small labelled drop-down for the filters that sit at the right of a page header. */
export function FilterSelect({
  label,
  value,
  onChange,
  children,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  /** For a width, when the longest option would make the drop-down wider than the page wants. */
  className?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-caption font-medium text-muted">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn("h-10 appearance-none rounded-xl border border-border bg-surface pl-3.5 pr-9 text-body-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70", className)}
        >
          {children}
        </select>
        <IconChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </span>
    </label>
  );
}

const PAGE_BUTTON =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-body-sm font-medium motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 disabled:cursor-not-allowed disabled:opacity-40";

/** The strip at the foot of a table: which rows are showing, and the way to the other pages. It hides itself when everything fits on one page. */
export function Pagination({
  page,
  pageSize,
  total,
  onChange,
  noun,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  /** What the rows are, in the plural: "reports". */
  noun: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-5 py-3">
      <p className="text-body-sm text-muted">
        Showing {from}–{to} of {total} {noun}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className={cn(PAGE_BUTTON, "border-border text-muted hover:bg-surface-muted hover:text-foreground")}
        >
          <IconChevronLeft className="h-4 w-4" />
        </button>
        {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onChange(number)}
            className={cn(
              PAGE_BUTTON,
              number === page
                ? "border-accent/50 bg-accent/15 text-accent"
                : "border-border text-muted hover:bg-surface-muted hover:text-foreground",
            )}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className={cn(PAGE_BUTTON, "border-border text-muted hover:bg-surface-muted hover:text-foreground")}
        >
          <IconChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}

/** One labelled fact in a read-only detail panel. */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-caption font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-body-sm text-foreground">{children}</dd>
    </div>
  );
}
