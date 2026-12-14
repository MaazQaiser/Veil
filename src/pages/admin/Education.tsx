import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/controls";
import { IconCheck, IconClose } from "@/components/ui/icons";
import { Tooltip } from "@/components/ui/menu";
import { Dialog } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";
import { EDUCATION_NOTE_MAX, decideEducation, educationRequests, type EducationRequest, type EducationStatus } from "@/lib/adminStore";
import { formatDate } from "@/lib/time";
import { useAdmin } from "@/lib/useAdmin";
import { CARD } from "./gauges";
import { AdminPageHeader, EmptyPanel, FilterSelect, Pagination, StatusPill, TabBar } from "./parts";

type Tab = "all" | EducationStatus;

/** How many requests show on one page. */
const PAGE_SIZE = 8;

const ICON_BUTTON =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70";

const STATUS: Record<EducationStatus, { label: string; tone: "waiting" | "done" | "bad" }> = {
  pending: { label: "Pending", tone: "waiting" },
  approved: { label: "Approved", tone: "done" },
  rejected: { label: "Rejected", tone: "bad" },
};

/** Colleges that have asked to join Vael. An admin approves or rejects each one. */
export function AdminEducationPage() {
  useAdmin();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("all");
  const [order, setOrder] = useState<"oldest" | "newest">("oldest");
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState<EducationRequest | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const all = educationRequests();
  const wanted = query.trim().toLowerCase();
  const titles = [...new Set(all.map((item) => item.title))].sort((a, b) => a.localeCompare(b));
  // The search and the title filter narrow the tabs and their counts too, so what a tab says is what the table shows.
  const matching = all.filter(
    (item) =>
      (title === "all" || item.title === title) &&
      (!wanted || `${item.college} ${item.dean} ${item.title} ${item.email} ${item.phone}`.toLowerCase().includes(wanted)),
  );
  const count = (status: EducationStatus) => matching.filter((item) => item.status === status).length;
  const rows = matching
    .filter((item) => tab === "all" || item.status === tab)
    .sort((a, b) => (Date.parse(a.submittedAt) - Date.parse(b.submittedAt)) * (order === "oldest" ? 1 : -1));

  // A new tab, filter or search starts again from the first page, and a page that no longer exists falls back to the last one.
  useEffect(() => setPage(1), [tab, title, wanted, order]);
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / PAGE_SIZE)));
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function approve(item: EducationRequest) {
    try {
      decideEducation(item.id, "approved");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not approve this request.");
    }
  }

  function closeReject() {
    setRejecting(null);
    setNote("");
    setError("");
  }

  function reject() {
    if (!rejecting) return;
    try {
      decideEducation(rejecting.id, "rejected", note);
      closeReject();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not reject this request.");
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Education"
        lede="Here is an overview of the colleges that have asked to join Vael."
        action={
          <div className="flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="mb-1 block text-caption font-medium text-muted">Search</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="College, dean or email"
                aria-label="Search colleges"
                className="h-10 w-full rounded-xl border border-border bg-surface px-4 text-body-sm text-foreground placeholder:text-quiet focus-visible:border-foreground focus-visible:outline-none sm:w-48"
              />
            </label>
            <FilterSelect label="Title" value={title} onChange={setTitle} className="w-44 truncate">
              <option value="all">All titles</option>
              {titles.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect label="Order" value={order} onChange={(value) => setOrder(value as "oldest" | "newest")}>
              <option value="oldest">Oldest first</option>
              <option value="newest">Newest first</option>
            </FilterSelect>
          </div>
        }
      />

      <TabBar
        label="Colleges"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "all", label: "All", count: matching.length },
          { id: "pending", label: "Pending", count: count("pending") },
          { id: "approved", label: "Approved", count: count("approved") },
          { id: "rejected", label: "Rejected", count: count("rejected") },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyPanel
          title={all.length === 0 ? "No colleges yet" : "No one matches"}
          body={all.length === 0 ? "A college appears here, with Approve and Reject, as soon as it asks to join." : "Try another tab, title or search."}
        />
      ) : (
        <section className={cn(CARD, "overflow-hidden")}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-body-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-muted/30 text-caption uppercase tracking-wide text-muted">
                  <th className="px-5 py-2.5 font-medium">College</th>
                  <th className="px-3 py-2.5 font-medium">Dean</th>
                  <th className="px-3 py-2.5 font-medium">Official email</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-5 py-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {pageRows.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-muted/50">
                    <td className="max-w-[17rem] px-5 py-2">
                      <span className="block truncate font-medium text-foreground" title={item.college}>
                        {item.college}
                      </span>
                    </td>
                    <td className="max-w-[18rem] px-3 py-2">
                      <span className="block truncate text-foreground/90">{item.dean}</span>
                    </td>
                    <td className="max-w-[18rem] px-3 py-2">
                      <a href={`mailto:${item.email}`} className="block truncate text-foreground/90 hover:underline">
                        {item.email}
                      </a>
                      <a href={`tel:${item.phone.replace(/[^\d+]/g, "")}`} className="block text-caption text-muted hover:underline">
                        {item.phone}
                      </a>
                    </td>
                    <td className="px-3 py-2">
                      <span title={`Asked ${formatDate(item.submittedAt)}${item.note ? ` · Note: ${item.note}` : ""}`}>
                        <StatusPill tone={STATUS[item.status].tone}>{STATUS[item.status].label}</StatusPill>
                      </span>
                    </td>
                    <td className="px-5 py-2">
                      {/* Both choices look the same on every row. The one that matches the current decision does nothing when pressed, and its tooltip says so. Green and red show only on hover. */}
                      <span className="flex items-center justify-end gap-2">
                        <Tooltip label={item.status === "approved" ? "Already approved" : "Approve"}>
                          <button
                            type="button"
                            aria-label={`Approve ${item.college}`}
                            aria-disabled={item.status === "approved"}
                            onClick={() => item.status !== "approved" && approve(item)}
                            className={cn(
                              ICON_BUTTON,
                              item.status === "approved" ? "cursor-default" : "hover:border-success/50 hover:bg-success-muted hover:text-success",
                            )}
                          >
                            <IconCheck className="h-[18px] w-[18px]" />
                          </button>
                        </Tooltip>
                        <Tooltip label={item.status === "rejected" ? "Already rejected" : "Reject"} align="left">
                          <button
                            type="button"
                            aria-label={`Reject ${item.college}`}
                            aria-disabled={item.status === "rejected"}
                            onClick={() => item.status !== "rejected" && setRejecting(item)}
                            className={cn(
                              ICON_BUTTON,
                              item.status === "rejected" ? "cursor-default" : "hover:border-destructive/50 hover:bg-destructive-muted hover:text-destructive",
                            )}
                          >
                            <IconClose className="h-[18px] w-[18px]" />
                          </button>
                        </Tooltip>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onChange={setPage} noun="colleges" />
        </section>
      )}

      <Dialog
        open={Boolean(rejecting)}
        onClose={closeReject}
        title={`Reject ${rejecting?.college ?? "this college"}?`}
        footer={
          <>
            <Button type="button" variant="outline" size="sm" onClick={closeReject}>
              Cancel
            </Button>
            <Button type="button" size="sm" variant="destructive" onClick={reject}>
              Reject
            </Button>
          </>
        }
      >
        <p className="text-body-sm text-muted">The college stays on this list as rejected, and you can approve it later.</p>
        <label htmlFor="education-note" className="mt-4 block text-body-sm font-medium text-foreground">
          Reason (kept in the audit log)
        </label>
        <Textarea
          id="education-note"
          value={note}
          maxLength={EDUCATION_NOTE_MAX}
          onChange={(event) => {
            setNote(event.target.value);
            setError("");
          }}
          className="mt-2 min-h-[5rem]"
        />
        {error ? <p className="mt-2 text-body-sm text-destructive">{error}</p> : null}
      </Dialog>
    </>
  );
}
