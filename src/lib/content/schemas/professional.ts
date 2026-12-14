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

// Skills are grouped for the résumé. The overview shows a short selection, which
// must name skills from the groups, so each skill name is written once.
export const skillsSchema = z
  .strictObject({
    groups: z
      .array(z.strictObject({ id: identifier, label: requiredText, skills: uniqueTextList.min(1) }))
      .min(1),
    overview: uniqueTextList.min(1),
    // Optional: a technology logo beside a skill name on the overview and the
    // résumé, by skill name. The value names public/images/technologies/<logo>.svg;
    // the loader checks that the file exists and is a safe, static SVG. A skill
    // without an entry is shown as text only.
    logos: z.record(requiredText, identifier).optional(),
    // The attribution and trademark notices the configured logos require, shown
    // under the résumé's skills and linked from the footer.
    logoCredits: uniqueTextList.optional(),
  })
  .superRefine(({ groups, overview, logos = {} }, context) => {
    for (const skill of Object.keys(logos)) {
      if (containsPlaceholder(skill)) {
        context.addIssue({
          code: "custom",
          path: ["logos", skill],
          message: `"${skill}" is still a placeholder; add a logo only once the skill is real`,
        });
      }
    }
    const allSkills = groups.flatMap((group) => group.skills);
    for (const skill of findDuplicates(allSkills)) {
      context.addIssue({
        code: "custom",
        path: ["groups"],
        message: `"${skill}" appears in more than one group`,
      });
    }
    for (const id of findDuplicates(groups.map((group) => group.id))) {
      context.addIssue({ code: "custom", path: ["groups"], message: `duplicate id "${id}"` });
    }
    overview.forEach((skill, index) => {
      if (!allSkills.includes(skill)) {
        context.addIssue({
          code: "custom",
          path: ["overview", index],
          message: `"${skill}" is not in any group (add it to a group first)`,
        });
      }
    });
    for (const skill of Object.keys(logos)) {
      if (!containsPlaceholder(skill) && !allSkills.includes(skill)) {
        context.addIssue({
          code: "custom",
          path: ["logos", skill],
          message: `"${skill}" is not in any group (logos are keyed by the exact skill name)`,
        });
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
  // The heading of the logo attribution and trademark notices under the skills.
  logoCreditsTitle: requiredText,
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
