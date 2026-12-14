import { useCohortJoin } from "@/components/city/CohortJoin";

const ITEMS = [
  "Sarah Mitchell matched with a Creative Director search — 92% fit",
  "A handshake just opened in Contractor Exchange",
  "Marcus Chen went available in Media & Technology",
  "Amara Okonkwo accepted a request in Contractor Exchange",
  "James Park is available this week in Trucking",
  "Elena Voss matched with a Commercial opportunity — 81% fit",
  "18 handshakes made in the last hour",
  "Priya Nair just joined Media & Technology",
  "David Ruiz went available in Residential",
  "847 professionals available today",
];

type Cohort = ReturnType<typeof useCohortJoin>;

function TickerRow({ cohort, duplicate }: { cohort: Cohort; duplicate?: boolean }) {
  return (
    <>
      <span className="flex shrink-0 items-center gap-6">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#EE8A4A]" aria-hidden />
        <span className="flex items-center gap-3 whitespace-nowrap font-sans text-caption font-medium uppercase tracking-[0.1em] text-[#EE8A4A]">
          {cohort.label}
          <button
            type="button"
            onClick={cohort.openDialog}
            tabIndex={duplicate ? -1 : undefined}
            className="rounded-full border border-[#EE8A4A]/60 px-3 py-0.5 font-semibold uppercase tracking-[0.1em] text-[#EE8A4A] hover:bg-[#EE8A4A] hover:text-[#0B0C0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE8A4A]/60"
          >
            {cohort.action}
          </button>
        </span>
      </span>
      {ITEMS.map((item, index) => (
        <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-6">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#EE8A4A]" aria-hidden />
          <span className="whitespace-nowrap font-sans text-caption font-medium uppercase tracking-[0.1em] text-white/60">
            {item}
          </span>
        </span>
      ))}
    </>
  );
}

export function LiveTicker() {
  const cohort = useCohortJoin();
  return (
    <div className="w-full overflow-hidden border-y border-white/10 bg-white/[0.03]">
      <div className="card-marquee-track flex w-max items-center gap-6 py-2.5">
        <TickerRow cohort={cohort} />
        <TickerRow cohort={cohort} duplicate />
      </div>
      {cohort.dialog}
    </div>
  );
}
