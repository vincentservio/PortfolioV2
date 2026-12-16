import { z } from "zod";

import { isAllowedExternalUrl } from "@/lib/destinations";

import { containsPlaceholder } from "../placeholders";
import {
  claimFields,
  findDuplicates,
  identifier,
  linkAction,
  requireEvidenceForVerifiedClaims,
  requiredText,
  uniqueTextList,
} from "./shared";

// Professional record: metrics, skills, experience and qualifications, plus the
// copy of the résumé and contact pages that present them.

export const METRIC_ICONS = ["tests", "scale", "speed", "coverage", "quality"] as const;

export const metricsSchema = z.strictObject({
  metrics: z
    .array(
      z
        .strictObject({
          id: identifier,
          icon: z.enum(METRIC_ICONS),
          value: requiredText,
          label: requiredText,
          // Optional: the slug of the project this metric is evidence for. Its case study shows it.
          project: identifier.optional(),
          ...claimFields,
        })
        .superRefine(requireEvidenceForVerifiedClaims),
    )
    .min(1)
    .max(4, "the overview layout has room for at most 4 metrics"),
});

/** The trademark symbols a logo's owner may require beside the logo. */
export const LOGO_SYMBOLS = ["™", "®"] as const;

// A technology's own logo: the file name alone, or the file with what its owner
// requires for this use: a link to the project's home page (the only logo use
// some foundations allow without written permission), or a trademark symbol.
// A plain file name is read as { file }, so every problem gets a precise message.
const logoEntry = z.preprocess(
  (value) => (typeof value === "string" ? { file: value } : value),
  z.strictObject({
    file: identifier,
    link: z
      .string()
      .refine(
        (value) => value.startsWith("https://") && isAllowedExternalUrl(value),
        "must be an https:// URL",
      )
      .optional(),
    symbol: z.enum(LOGO_SYMBOLS, { error: 'must be "™" or "®"' }).optional(),
  }),
);

const skillGroup = z.strictObject({
  id: identifier,
  label: requiredText,
  skills: uniqueTextList.min(1),
});

/** A skill name compared without case or spacing differences ("Next.js" = "next.js"). */
function canonicalSkillName(skill: string): string {
  return skill.trim().replace(/\s+/g, " ").toLowerCase();
}

// Skills are grouped for the résumé. The overview shows a short selection, which
// must name skills from the groups, so each skill name is written once.
export const skillsSchema = z
  .strictObject({
    // Technical skills: the technology stack, each with its logo or icon.
    groups: z.array(skillGroup).min(1),
    // Optional: Additional technical skills (practices and methods), text only,
    // in their own résumé section below the technical skills.
    additionalGroups: z.array(skillGroup).optional(),
    overview: uniqueTextList.min(1),
    // Optional: a technology's own logo beside a skill name on the overview and
    // the résumé, by skill name. The file is public/images/technologies/<file>.svg;
    // the loader checks that it exists and is a safe, static SVG.
    logos: z.record(requiredText, logoEntry).optional(),
    // Optional: a neutral concept icon for a skill with no logo of its own (SQL,
    // REST APIs, …), public/images/technologies/icons/<icon>.svg, made with
    // scripts/generate-technology-icon.ts. A skill with neither is shown as text only.
    icons: z.record(requiredText, identifier).optional(),
    // The attribution and trademark notices the configured logos require, shown
    // under the résumé's skills and linked from the footer.
    logoCredits: uniqueTextList.optional(),
  })
  .superRefine(({ groups, additionalGroups = [], overview, logos = {}, icons = {} }, context) => {
    for (const [field, entries] of [
      ["logos", logos],
      ["icons", icons],
    ] as const) {
      for (const skill of Object.keys(entries)) {
        if (containsPlaceholder(skill)) {
          context.addIssue({
            code: "custom",
            path: [field, skill],
            message: `"${skill}" is still a placeholder; add a ${field === "logos" ? "logo" : "icon"} only once the skill is real`,
          });
        }
      }
    }
    // One visual per skill: its own logo, or else a neutral icon, never both.
    for (const skill of Object.keys(icons)) {
      if (Object.hasOwn(logos, skill)) {
        context.addIssue({
          code: "custom",
          path: ["icons", skill],
          message: `"${skill}" already has a logo; remove it from logos or from icons`,
        });
      }
    }
    const allSkills = groups.flatMap((group) => group.skills);
    // Each skill once across both sections, whatever its capitals or spacing.
    const everySkill = [...allSkills, ...additionalGroups.flatMap((group) => group.skills)];
    const seen = new Map<string, string>();
    for (const skill of everySkill) {
      const earlier = seen.get(canonicalSkillName(skill));
      if (earlier !== undefined) {
        context.addIssue({
          code: "custom",
          path: ["groups"],
          message:
            earlier === skill
              ? `"${skill}" appears in more than one group`
              : `"${skill}" appears in more than one group (also as "${earlier}")`,
        });
      }
      seen.set(canonicalSkillName(skill), skill);
    }
    const allGroupIds = [...groups, ...additionalGroups].map((group) => group.id);
    for (const id of findDuplicates(allGroupIds)) {
      context.addIssue({ code: "custom", path: ["groups"], message: `duplicate id "${id}"` });
    }
    const additionalSkills = additionalGroups.flatMap((group) => group.skills);
    overview.forEach((skill, index) => {
      if (!allSkills.includes(skill)) {
        context.addIssue({
          code: "custom",
          path: ["overview", index],
          message: additionalSkills.includes(skill)
            ? `"${skill}" is an additional skill; the overview shows technical skills (groups) only`
            : `"${skill}" is not in any group (add it to a group first)`,
        });
      }
    });
    for (const [field, entries] of [
      ["logos", logos],
      ["icons", icons],
    ] as const) {
      for (const skill of Object.keys(entries)) {
        if (!containsPlaceholder(skill) && !allSkills.includes(skill)) {
          context.addIssue({
            code: "custom",
            path: [field, skill],
            message: `"${skill}" is not in any group (${field} are keyed by the exact skill name)`,
          });
        }
      }
    }
  });

// A month as YYYY-MM, or a [PLACEHOLDER: …] marker until the real date is known.
const YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const yearMonthOrPlaceholder = z
  .string()
  .refine(
    (value) => YEAR_MONTH.test(value) || containsPlaceholder(value),
    "must be a month such as 2022-03, or a [PLACEHOLDER: …] marker",
  );

const positionSchema = z
  .strictObject({
    id: identifier,
    role: requiredText,
    organization: requiredText,
    start: yearMonthOrPlaceholder,
    // "present" for the current position.
    end: z.union([z.literal("present"), yearMonthOrPlaceholder]),
    // One line, shown on the overview.
    summary: requiredText,
    // Résumé only, all optional.
    location: requiredText.optional(),
    employmentType: requiredText.optional(),
    description: requiredText.optional(),
    achievements: uniqueTextList.optional(),
    technologies: uniqueTextList.optional(),
  })
  .superRefine((position, context) => {
    const hasRealDates = YEAR_MONTH.test(position.start) && YEAR_MONTH.test(position.end);
    // YYYY-MM strings sort in date order, so they compare correctly as text.
    if (hasRealDates && position.end < position.start) {
      context.addIssue({ code: "custom", path: ["end"], message: "must not be before start" });
    }
  });

// The résumé shows every position. The overview shows a short selection by id,
// so adding an earlier position never makes the overview longer.
export const experienceSchema = z
  .strictObject({
    totalExperience: requiredText.optional(),
    overview: uniqueTextList.min(1).max(2, "the overview layout has room for at most 2 positions"),
    positions: z.array(positionSchema).min(1),
  })
  .superRefine(({ overview, positions }, context) => {
    const ids = positions.map((position) => position.id);
    for (const id of findDuplicates(ids)) {
      context.addIssue({ code: "custom", path: ["positions"], message: `duplicate id "${id}"` });
    }
    overview.forEach((id, index) => {
      if (!ids.includes(id)) {
        context.addIssue({
          code: "custom",
          path: ["overview", index],
          message: `"${id}" is not a position id`,
        });
      }
    });
  });

// Education and certifications (BUILD_ORDER_07). Both lists may be empty: a
// section with no records is not shown. Never invent a qualification.
const YEAR_OR_MONTH = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
const yearOrMonthOrPlaceholder = z
  .string()
  .refine(
    (value) => YEAR_OR_MONTH.test(value) || containsPlaceholder(value),
    "must be a year such as 2020 or a month such as 2020-06, or a [PLACEHOLDER: …] marker",
  );

export const qualificationsSchema = z.strictObject({
  education: z.array(
    z.strictObject({
      id: identifier,
      qualification: requiredText,
      institution: requiredText,
      completed: yearOrMonthOrPlaceholder.optional(),
      description: requiredText.optional(),
    }),
  ),
  certifications: z.array(
    z.strictObject({
      id: identifier,
      name: requiredText,
      issuer: requiredText,
      issued: yearOrMonthOrPlaceholder.optional(),
      // Only a real, public https:// credential page.
      credentialUrl: z
        .string()
        .refine(
          (value) => value.startsWith("https://") && isAllowedExternalUrl(value),
          "must be an https:// URL",
        )
        .optional(),
    }),
  ),
});

export const resumeCopySchema = z.strictObject({
  title: requiredText,
  experienceTitle: requiredText,
  skillsTitle: requiredText,
  educationTitle: requiredText,
  certificationsTitle: requiredText,
  projectsTitle: requiredText,
  achievementsLabel: requiredText,
  technologiesLabel: requiredText,
  credentialLabel: requiredText,
  // The heading of the Additional technical skills section (skills.yaml additionalGroups).
  additionalSkillsTitle: requiredText,
  // The compact logo credits at the end of the skills column: a heading, one
  // short sentence, and the control that shows the full notices.
  logoCreditsTitle: requiredText,
  logoCreditsSummary: requiredText,
  logoCreditsShowAll: requiredText,
  download: z.strictObject({
    label: requiredText,
    // Shown instead of the download action until a real PDF is configured.
    unavailable: requiredText,
  }),
  contactAction: linkAction,
});

export const contactCopySchema = z.strictObject({
  eyebrow: requiredText,
  title: requiredText,
  description: requiredText,
  availabilityTitle: requiredText,
  rolePreferencesTitle: requiredText,
  methodsTitle: requiredText,
  // Shown in place of a contact method whose destination is not known yet.
  unavailableMethod: requiredText,
  moreTitle: requiredText,
  resumeAction: linkAction,
  projectsAction: linkAction,
});

export type Experience = z.infer<typeof experienceSchema>;
export type Skills = z.infer<typeof skillsSchema>;
export type Qualifications = z.infer<typeof qualificationsSchema>;
export type ResumeCopy = z.infer<typeof resumeCopySchema>;
export type ContactCopy = z.infer<typeof contactCopySchema>;
export type ExperiencePosition = Experience["positions"][number];

// evidenceNote describes private evidence. It is read only by the release
// tooling and never reaches a page, so the types the pages use leave it out.
type StoredMetric = z.infer<typeof metricsSchema>["metrics"][number];
export type Metric = Omit<StoredMetric, "evidenceNote">;
export type MetricIcon = Metric["icon"];
