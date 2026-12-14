import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";

/** Interface only for now: the request is kept on this device, nothing is sent to an admin yet. */
const COHORT = {
  name: "Spring 2027 Cohort",
  details: [
    "Starts Monday 8 March 2027, with a live kick-off call at 6 pm.",
    "A small group of 40 members, matched across districts.",
    "One weekly session, a project partner, and a showcase at the end.",
    "Free for Vael members. An admin approves each place.",
  ],
} as const;

const STORAGE_KEY = "vael_cohort_request_v1";

type RequestState = "none" | "pending";

function readState(): RequestState {
  try {
    return localStorage.getItem(STORAGE_KEY) === "pending" ? "pending" : "none";
  } catch {
    return "none";
  }
}

function writeState(next: RequestState) {
  try {
    if (next === "none") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Private mode can block storage; the request still shows for this visit.
  }
}

export const COHORT_NAME = COHORT.name;

/**
 * The cohort notice for the live strip on the main page.
 * Join now → details → "Request to join" → wait for admin approval.
 * Returns the strip's wording plus the one dialog to render once.
 */
export function useCohortJoin() {
  const [state, setState] = useState<RequestState>(readState);
  const [open, setOpen] = useState(false);
  /** The "sent" screen shows right after requesting, before the dialog is closed. */
  const [justSent, setJustSent] = useState(false);

  function close() {
    setOpen(false);
    setTimeout(() => setJustSent(false), 200);
  }

  function request() {
    setState("pending");
    writeState("pending");
    setJustSent(true);
  }

  function withdraw() {
    setState("none");
    writeState("none");
    close();
  }

  const pending = state === "pending";
  const showSent = pending && justSent;

  const dialog = (
      <Dialog
        open={open}
        onClose={close}
        title={showSent ? "Request sent" : pending ? "Waiting for approval" : `Join the ${COHORT.name}`}
        footer={
          showSent ? (
            <Button type="button" onClick={close}>
              Done
            </Button>
          ) : pending ? (
            <>
              <Button type="button" variant="outline" onClick={withdraw}>
                Withdraw request
              </Button>
              <Button type="button" onClick={close}>
                Close
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button type="button" onClick={request}>
                Request to join
              </Button>
            </>
          )
        }
      >
        {showSent ? (
          <p className="text-body-sm text-muted">
            Your request to join the {COHORT.name} has gone to the admin. Please wait for their approval before you can
            get into the cohort. We will email you as soon as it is approved.
          </p>
        ) : pending ? (
          <p className="text-body-sm text-muted">
            Your request to join the {COHORT.name} is with the admin. You can get into the cohort once they approve it.
            We will email you when they do.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-body-sm text-muted">
              Twelve weeks, one small group, and a real project to finish together.
            </p>
            <ul className="flex flex-col gap-1.5 text-body-sm text-muted">
              {COHORT.details.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Dialog>
  );

  return {
    pending,
    label: pending ? `${COHORT.name} · waiting for admin approval` : `${COHORT.name} is open`,
    action: pending ? "View request" : "Join now",
    openDialog: () => setOpen(true),
    dialog,
  };
}
