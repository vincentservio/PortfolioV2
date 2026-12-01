import { CirclePlay, ListChecks } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import type { DemoAvailability } from "@/lib/content/schemas";

interface DemoLinkProps {
  href: string;
  availability: DemoAvailability;
  /** From content: "Watch the recording" or "See the planned demo". */
  label: string;
}

/**
 * A project's link to its demonstration page. A play icon appears only when a
 * recording exists, so a planned demo never looks like something to watch.
 */
export function DemoLink({ href, availability, label }: DemoLinkProps) {
  const Icon = availability === "available" ? CirclePlay : ListChecks;
  return (
    <ButtonLink href={href} variant="secondary">
      <Icon size={16} />
      {label}
    </ButtonLink>
  );
}
