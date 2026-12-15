import { useState, type ComponentType, type SVGProps } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog } from "@/components/ui/overlays";
import {
  IconBriefcase,
  IconChevronRight,
  IconGrid,
  IconGraduation,
  IconHome,
  IconMapPin,
  IconVideo,
} from "@/components/ui/icons";
import { getDistrictHistory } from "@/lib/myDistricts";

type Option = {
  id: string;
  name: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  joined: boolean;
  /** Where "Open your profile" goes. */
  profileHref: string;
  /** Where "Join" goes when there is no profile in this district yet. */
  joinHref: string;
};

function optionsFor(handle: string): Option[] {
  const history = getDistrictHistory(handle);
  return [
    {
      id: "media-technology",
      name: "Media & Technology",
      Icon: IconVideo,
      joined: history.includes("media-technology"),
      profileHref: `/media-technology/profile/${handle}`,
      joinHref: "/districts",
    },
    {
      id: "construction",
      name: "Contractor Exchange",
      Icon: IconBriefcase,
      joined: history.includes("construction"),
      profileHref: `/districts/contractor/profile/${handle}`,
      joinHref: "/districts",
    },
    {
      id: "trucking",
      name: "Trucking",
      Icon: IconMapPin,
      joined: history.includes("trucking"),
      profileHref: `/districts/trucking/profile/${handle}`,
      joinHref: "/districts",
    },
    {
      id: "residential",
      name: "Residential",
      Icon: IconHome,
      joined: history.includes("residential"),
      profileHref: `/districts/residential/profile/${handle}`,
      joinHref: "/districts",
    },
    {
      id: "commercial",
      name: "Commercial",
      Icon: IconGrid,
      joined: history.includes("commercial"),
      profileHref: `/districts/commercial/profile/${handle}`,
      joinHref: "/districts",
    },
  ];
}

const ROW =
  "flex w-full items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3 text-left hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 motion-safe:transition-colors dark:border-white/10";

function Row({
  Icon,
  name,
  hint,
  onClick,
}: {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  name: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={ROW}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-accent">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body-sm font-medium text-foreground">{name}</span>
        <span className="block truncate text-caption text-muted">{hint}</span>
      </span>
      <IconChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
    </button>
  );
}

/**
 * "Profile" opens this: pick the district whose profile you want, or Vael Education.
 * A person has a separate profile in each district they join.
 */
export function ProfilePicker({ open, onClose, handle }: { open: boolean; onClose: () => void; handle: string }) {
  const navigate = useNavigate();
  const [educationNote, setEducationNote] = useState(false);
  // Read when the dialog opens, so a profile made a moment ago shows as joined.
  const options = open ? optionsFor(handle) : [];

  function close() {
    onClose();
    setEducationNote(false);
  }

  function go(href: string) {
    close();
    navigate(href);
  }

  return (
    <Dialog open={open} onClose={close} title="Pick a district" className="overflow-y-auto">
      <div className="flex flex-col gap-3">
        <p className="text-body-sm text-muted">You have a separate profile in each district you join.</p>
        {options.map((option) => (
          <Row
            key={option.id}
            Icon={option.Icon}
            name={option.name}
            hint={option.joined ? "Open your profile" : "Not joined yet. Join to set up your profile"}
            onClick={() => go(option.joined ? option.profileHref : option.joinHref)}
          />
        ))}
        <Row
          Icon={IconGraduation}
          name="Vael Education"
          hint="For colleges, deans and students"
          onClick={() => setEducationNote(true)}
        />
        {educationNote ? (
          <p role="status" className="text-caption text-muted">
            Vael Education profiles are not open yet. We will let you know when they are.
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
