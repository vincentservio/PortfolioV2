import { z } from "zod";

import { isAllowedExternalUrl, isInternalPath } from "@/lib/destinations";

import { containsPlaceholder } from "../placeholders";

// Building blocks shared by the content schemas. Schemas are strict: an unknown
// key (usually a typo) is a validation error rather than silently ignored content.

export const requiredText = z.string().trim().min(1, "must not be empty");

export const identifier = z
  .string()
  .regex(/^[a-z0-9-]+$/, "must use lowercase letters, numbers and hyphens (kebab-case)");

// Destination rules live in src/lib/destinations.ts (shared with ButtonLink).
export const internalPath = z
  .string()
  .refine(isInternalPath, "must be an internal path such as /projects (no //, \\ or ..)");

// Placeholders are allowed so links can be listed before the real URL is known.
// Anything else must be a real https:// or mailto: URL.
export const externalLinkOrPlaceholder = z
  .string()
  .refine(
    (value) => containsPlaceholder(value) || isAllowedExternalUrl(value),
    "must be an https:// or mailto: URL, or a [PLACEHOLDER: …] marker",
  );

export const linkAction = z.strictObject({
  label: requiredText,
  href: internalPath,
});

// Items are rendered with their text as the React key, so each must be unique.
export const uniqueTextList = z
  .array(requiredText)
  .refine((items) => new Set(items).size === items.length, "must not contain duplicates");

export function findDuplicates(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

// Claim-bearing records (metrics, projects) carry a claimStatus (see docs/CLAIMS_LEDGER.md):
//   placeholder  not known yet; the release check rejects it
//   reported     the owner states it; an evidence link is supporting material only
//   verified     the owner has explicitly checked it against evidence
// A link does not make a claim verified; the owner's status does. A verified
// claim needs a public evidenceUrl or a private evidenceNote saying where the
// evidence is kept, so private evidence never has to be published.
export const CLAIM_STATUSES = ["placeholder", "reported", "verified"] as const;

export const claimFields = {
  claimStatus: z.enum(CLAIM_STATUSES),
  evidenceUrl: z.string().refine(isAllowedExternalUrl, "must be an https:// URL").optional(),
  // Never shown on the site, for example "Internal CI report, available on request".
  evidenceNote: requiredText.optional(),
};

export function requireEvidenceForVerifiedClaims(
  claim: {
    claimStatus: string;
    evidenceUrl?: string | undefined;
    evidenceNote?: string | undefined;
  },
  context: z.RefinementCtx,
) {
  if (claim.claimStatus === "verified" && !claim.evidenceUrl && !claim.evidenceNote) {
    context.addIssue({
      code: "custom",
      path: ["claimStatus"],
      message: "verified needs an evidenceUrl (public) or an evidenceNote (private)",
    });
  }
}
