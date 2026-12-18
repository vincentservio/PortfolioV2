import { z } from "zod";

import { isAllowedExternalUrl } from "@/lib/destinations";

import { containsPlaceholder } from "../placeholders";
import { listGroupTerms } from "../practiceTopics";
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

/**
 * The line icons a résumé category or engineering practice may name in content
 * (REVAMP_07). ResumeIcon draws each one; the names are Lucide's.
 */
export const RESUME_ICONS = [
  "accessibility",
  "activity",
  "bell",
  "bell-ring",
  "blocks",
  "bot",
  "boxes",
  "brain-circuit",
  "braces",
  "bug",
  "chart-column",
  "clipboard-list",
  "cloud",
  "code-xml",
  "component",
  "database",
  "file-text",
  "flask-conical",
  "gauge",
  "git-merge",
  "git-pull-request",
  "infinity",
  "layers",
  "list-checks",
  "messages-square",
  "monitor",
  "network",
  "refresh-cw",
  "rocket",
  "route",
  "search-code",
  "server",
  "settings",
  "shield-check",
  "siren",
  "sparkles",
  "split",
  "terminal",
  "timer",
  "users",
  "workflow",
] as const;

const resumeIcon = z.enum(RESUME_ICONS, {
  error: "must be one of the icon names listed in docs/OWNER_CONTENT_GUIDE.md",
});

// A résumé category of technical skills: a label, its line icon and skill names.
const skillGroup = z.strictObject({
  id: identifier,
  label: requiredText,
  icon: resumeIcon,
  skills: uniqueTextList.min(1),
});

/** Text compared without case or spacing differences ("Next.js" = "next.js"). */
function canonicalText(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Reports a default category that is not one of the category ids. */
function checkDefaultCategory(
  defaultCategory: string,
  categoryIds: string[],
  context: z.RefinementCtx,
) {
  if (!categoryIds.includes(defaultCategory)) {
    context.addIssue({
      code: "custom",
      path: ["defaultCategory"],
      message: `"${defaultCategory}" is not a category id (use one of: ${categoryIds.join(", ")})`,
    });
  }
}

// Skills are grouped for the résumé. The overview shows a short selection, and
// the résumé's Core stack a short list, both naming skills from the groups, so
// each skill name is written (and given its logo) once.
export const skillsSchema = z
  .strictObject({
    // The résumé category selected when the page opens: coreStack's id or a group id.
    defaultCategory: identifier,
    // Optional: the résumé's first category, a short list of skills that are
    // also listed in their own groups. It references them; it defines nothing.
    coreStack: skillGroup.optional(),
    // Technical skills: the technology stack, each with its logo or icon.
    groups: z.array(skillGroup).min(1),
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
  .superRefine(
    ({ defaultCategory, coreStack, groups, overview, logos = {}, icons = {} }, context) => {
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
      // Each skill defined once, whatever its capitals or spacing.
      const seen = new Map<string, string>();
      for (const skill of allSkills) {
        const earlier = seen.get(canonicalText(skill));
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
        seen.set(canonicalText(skill), skill);
      }
      const categoryIds = [...(coreStack ? [coreStack] : []), ...groups].map((group) => group.id);
      for (const id of findDuplicates(categoryIds)) {
        context.addIssue({ code: "custom", path: ["groups"], message: `duplicate id "${id}"` });
      }
      checkDefaultCategory(defaultCategory, categoryIds, context);
      for (const [field, references] of [
        ["overview", overview],
        ["coreStack", coreStack?.skills ?? []],
      ] as const) {
        references.forEach((skill, index) => {
          if (!allSkills.includes(skill)) {
            context.addIssue({
              code: "custom",
              path: field === "overview" ? [field, index] : [field, "skills", index],
              message: `"${skill}" is not in any group (add it to a group first)`,
            });
          }
        });
      }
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
    },
  );

// One engineering practice note (REVAMP_07). The description is optional:
// leave it out until there is real work to describe (docs/CLAIMS_LEDGER.md).
const practiceSchema = z
  .strictObject({
    id: identifier,
    title: requiredText,
    icon: resumeIcon.optional(),
    description: requiredText.optional(),
    // A few related practices, shown as small labels under the description.
    tags: uniqueTextList.min(1).optional(),
  })
  .superRefine(({ title, tags = [] }, context) => {
    const seen = new Set([canonicalText(title)]);
    tags.forEach((tag, index) => {
      if (seen.has(canonicalText(tag))) {
        context.addIssue({
          code: "custom",
          path: ["tags", index],
          message:
            canonicalText(tag) === canonicalText(title)
              ? `"${tag}" repeats the practice's own title`
              : `"${tag}" appears more than once in this practice`,
        });
      }
      seen.add(canonicalText(tag));
    });
  });

// A category of practice records, as the print and the topics read them.
const practiceCategorySchema = z.strictObject({
  id: identifier,
  label: requiredText,
  icon: resumeIcon,
  practices: z.array(practiceSchema),
});

/**
 * The line drawings beside a practice topic row (REVAMP_07.1). "focus", "orbit"
 * and "frame" draw a frame around the row's icon; the others are complete drawings.
 */
export const PRACTICE_ILLUSTRATIONS = [
  "switch",
  "trace",
  "layers",
  "window",
  "chart",
  "focus",
  "orbit",
  "frame",
] as const;
const FRAMED_ILLUSTRATIONS: readonly string[] = ["focus", "orbit", "frame"];

/** Every topic shows exactly this many groups: the approved design has three rows. */
export const PRACTICE_TOPIC_GROUPS = 3;

// One row of a topic: the practices it presents (by id) and its drawing. In a
// category topic the row shows the practices' own titles, descriptions and tags;
// only a curated topic (no category) gives a row its own title, and its summary
// may only be a passage of a referenced description, never new wording.
const practiceGroupSchema = z
  .strictObject({
    practices: z.array(identifier).min(1),
    title: requiredText.optional(),
    summary: requiredText.optional(),
    illustration: z.enum(PRACTICE_ILLUSTRATIONS),
    icon: resumeIcon.optional(),
  })
  .superRefine(({ practices, illustration, icon }, context) => {
    for (const id of findDuplicates(practices)) {
      context.addIssue({
        code: "custom",
        path: ["practices"],
        message: `"${id}" is listed twice`,
      });
    }
    const isFramed = FRAMED_ILLUSTRATIONS.includes(illustration);
    if (isFramed && !icon) {
      context.addIssue({
        code: "custom",
        path: ["icon"],
        message: `the "${illustration}" drawing frames an icon; add one`,
      });
    }
    if (!isFramed && icon) {
      context.addIssue({
        code: "custom",
        path: ["icon"],
        message: `the "${illustration}" drawing has no icon; remove it`,
      });
    }
  });

// One topic button and its rows. The name is the button's full accessible name
// and the name of the rows' region; it must contain the visible label, so speech
// users can say what they see (WCAG 2.5.3 Label in Name).
const practiceTopicSchema = z
  .strictObject({
    id: identifier,
    label: requiredText,
    name: requiredText,
    // The category whose practices the topic presents. Without one, the topic is
    // a curated view (Highlights) of practices that also appear in their own topic.
    category: identifier.optional(),
    groups: z
      .array(practiceGroupSchema)
      .length(PRACTICE_TOPIC_GROUPS, `must have exactly ${PRACTICE_TOPIC_GROUPS} groups`),
  })
  .superRefine(({ label, name }, context) => {
    if (!canonicalText(name).includes(canonicalText(label))) {
      context.addIssue({
        code: "custom",
        path: ["name"],
        message: `"${name}" must contain the button label "${label}"`,
      });
    }
  });

/** The words of a description, ignoring capitals and a closing full stop. */
function comparableSentence(text: string): string {
  return canonicalText(text).replace(/[.!]$/, "");
}

/**
 * Checks the topics against the practice records: every reference is a real
 * practice of the topic's category, every practice is in exactly one category
 * topic, and a curated topic only reuses the records' own wording.
 */
function checkPracticeTopics(
  { categories, topics }: { categories: PracticeCategory[]; topics: PracticeTopic[] },
  context: z.RefinementCtx,
) {
  const practices = new Map(
    categories.flatMap((category) =>
      category.practices.map((practice) => [practice.id, { practice, categoryId: category.id }]),
    ),
  );
  const categoryIds = categories.map((category) => category.id);
  const topicCountByPractice = new Map<string, number>();

  topics.forEach((topic, topicIndex) => {
    const topicPath = ["topics", topicIndex];
    const isCurated = topic.category === undefined;
    if (topic.category !== undefined && !categoryIds.includes(topic.category)) {
      context.addIssue({
        code: "custom",
        path: [...topicPath, "category"],
        message: `"${topic.category}" is not a category id`,
      });
    }
    const referencedIds = topic.groups.flatMap((group) => group.practices);
    for (const id of new Set(findDuplicates(referencedIds))) {
      context.addIssue({
        code: "custom",
        path: topicPath,
        message: `practice "${id}" appears in more than one group of this topic`,
      });
    }

    topic.groups.forEach((group, groupIndex) => {
      const groupPath = [...topicPath, "groups", groupIndex];
      const records: Practice[] = [];
      for (const id of group.practices) {
        const found = practices.get(id);
        if (!found) {
          context.addIssue({
            code: "custom",
            path: [...groupPath, "practices"],
            message: `"${id}" is not a practice id`,
          });
          continue;
        }
        records.push(found.practice);
        if (isCurated) continue;
        topicCountByPractice.set(id, (topicCountByPractice.get(id) ?? 0) + 1);
        if (found.categoryId !== topic.category) {
          context.addIssue({
            code: "custom",
            path: [...groupPath, "practices"],
            message: `"${id}" belongs to the "${found.categoryId}" category, not "${topic.category}"`,
          });
        }
      }

      if (!isCurated) {
        for (const field of ["title", "summary"] as const) {
          if (group[field] !== undefined) {
            context.addIssue({
              code: "custom",
              path: [...groupPath, field],
              message: `a category topic shows the practices' own wording; remove ${field}`,
            });
          }
        }
        const terms = listGroupTerms(records);
        for (const term of new Set(findDuplicates(terms.map(canonicalText)))) {
          context.addIssue({
            code: "custom",
            path: groupPath,
            message: `"${term}" would be shown twice in this group`,
          });
        }
        return;
      }

      if (group.title === undefined) {
        context.addIssue({
          code: "custom",
          path: [...groupPath, "title"],
          message: "a curated topic's group needs a title",
        });
      }
      const descriptions = records.flatMap((record) =>
        record.description ? [record.description] : [],
      );
      if (group.summary === undefined && records.length > 0 && descriptions.length === 0) {
        context.addIssue({
          code: "custom",
          path: [...groupPath, "summary"],
          message: "none of these practices has a description to show",
        });
      }
      if (
        group.summary !== undefined &&
        !descriptions.some((description) =>
          comparableSentence(description).includes(comparableSentence(group.summary ?? "")),
        )
      ) {
        context.addIssue({
          code: "custom",
          path: [...groupPath, "summary"],
          message: "must be a passage of one of these practices' descriptions",
        });
      }
    });
  });

  for (const id of practices.keys()) {
    const count = topicCountByPractice.get(id) ?? 0;
    if (count !== 1) {
      context.addIssue({
        code: "custom",
        path: ["topics"],
        message:
          count === 0
            ? `practice "${id}" is not in any category topic`
            : `practice "${id}" is in ${count} category topics (it must be in exactly one)`,
      });
    }
  }
}

// The résumé's Engineering practices card. The categories hold the practice
// records: the complete inventory, which prints as is. The topics only arrange
// those records for the screen, three groups per topic button (REVAMP_07.1).
export const engineeringPracticesSchema = z
  .strictObject({
    categories: z.array(practiceCategorySchema).min(1),
    // The topic selected when the page opens (a topic id).
    defaultTopic: identifier,
    topics: z.array(practiceTopicSchema).min(1),
  })
  .superRefine(({ categories, defaultTopic, topics }, context) => {
    const categoryIds = categories.map((category) => category.id);
    for (const id of findDuplicates(categoryIds)) {
      context.addIssue({ code: "custom", path: ["categories"], message: `duplicate id "${id}"` });
    }
    const practiceIds = categories.flatMap((category) =>
      category.practices.map((practice) => practice.id),
    );
    for (const id of findDuplicates(practiceIds)) {
      context.addIssue({
        code: "custom",
        path: ["categories"],
        message: `duplicate practice id "${id}"`,
      });
    }
    const topicIds = topics.map((topic) => topic.id);
    for (const id of findDuplicates(topicIds)) {
      context.addIssue({ code: "custom", path: ["topics"], message: `duplicate topic id "${id}"` });
    }
    if (!topicIds.includes(defaultTopic)) {
      context.addIssue({
        code: "custom",
        path: ["defaultTopic"],
        message: `"${defaultTopic}" is not a topic id (use one of: ${topicIds.join(", ")})`,
      });
    }
    checkPracticeTopics({ categories, topics }, context);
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
  // The in-page links under the introduction below $desktop (REVAMP_07.1).
  jumpLinks: z.strictObject({
    title: requiredText,
    experience: requiredText,
    skills: requiredText,
    practices: requiredText,
    projects: requiredText,
  }),
  experienceTitle: requiredText,
  skillsTitle: requiredText,
  educationTitle: requiredText,
  certificationsTitle: requiredText,
  projectsTitle: requiredText,
  achievementsLabel: requiredText,
  technologiesLabel: requiredText,
  credentialLabel: requiredText,
  // The Engineering practices card (content/data/engineering-practices.yaml).
  practicesTitle: requiredText,
  // The accessible names of the skills category list (and its select on phones),
  // and of the group of practices topic buttons.
  skillsCategoriesLabel: requiredText,
  practicesCategoriesLabel: requiredText,
  // The accessible name of the small labels under a practice note.
  practiceTagsLabel: requiredText,
  // The compact logo credits under the Engineering practices card: a heading, one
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
export type EngineeringPractices = z.infer<typeof engineeringPracticesSchema>;
export type PracticeCategory = z.infer<typeof practiceCategorySchema>;
export type Practice = z.infer<typeof practiceSchema>;
export type PracticeTopic = z.infer<typeof practiceTopicSchema>;
export type PracticeIllustration = (typeof PRACTICE_ILLUSTRATIONS)[number];
export type ResumeIcon = (typeof RESUME_ICONS)[number];
export type Qualifications = z.infer<typeof qualificationsSchema>;
export type ResumeCopy = z.infer<typeof resumeCopySchema>;
export type ContactCopy = z.infer<typeof contactCopySchema>;
export type ExperiencePosition = Experience["positions"][number];

// evidenceNote describes private evidence. It is read only by the release
// tooling and never reaches a page, so the types the pages use leave it out.
type StoredMetric = z.infer<typeof metricsSchema>["metrics"][number];
export type Metric = Omit<StoredMetric, "evidenceNote">;
export type MetricIcon = Metric["icon"];
