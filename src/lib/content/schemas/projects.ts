import { z } from "zod";

import { isAllowedExternalUrl } from "@/lib/destinations";

import {
  claimFields,
  findDuplicates,
  identifier,
  linkAction,
  requireEvidenceForVerifiedClaims,
  requiredText,
  uniqueTextList,
} from "./shared";

// Projects and their case studies.

// Project labels shared by every page that shows projects (overview, catalog, case study).
export const projectsCopySchema = z.strictObject({
  statusLabels: z.strictObject({
    planned: requiredText,
    inDevelopment: requiredText,
    completed: requiredText,
  }),
  technologiesLabel: requiredText,
  caseStudyLabel: requiredText,
  // The link from a project to its demonstration page. The label says honestly
  // whether a recording exists yet (docs/adr/0005: recordings only, never live demos).
  demoActionLabels: z.strictObject({
    available: requiredText,
    planned: requiredText,
  }),
  catalog: z.strictObject({
    eyebrow: requiredText,
    title: requiredText,
    description: requiredText,
    featuredEyebrow: requiredText,
    projectsTitle: requiredText,
    filterLabel: requiredText,
    allCategoriesLabel: requiredText,
    emptyState: requiredText,
  }),
  // The featured project's feature previews (REVAMP_02.2).
  showcase: z.strictObject({
    label: requiredText,
    mediaPlaceholder: requiredText,
    // Opening a configured screenshot larger (REVAMP_02.3).
    expandLabel: requiredText,
    closeLabel: requiredText,
    recordingLabel: requiredText,
  }),
  caseStudy: z.strictObject({
    eyebrow: requiredText,
    detailsTitle: requiredText,
    backAction: linkAction,
    unconfirmedLabel: requiredText,
    categoriesLabel: requiredText,
    repositoryLabel: requiredText,
    mediaPlaceholder: requiredText,
    evidenceTitle: requiredText,
    architectureTitle: requiredText,
  }),
});

const exampleLine = z.strictObject({
  key: requiredText,
  value: requiredText,
});

export const PROJECT_STATUSES = ["planned", "inDevelopment", "completed"] as const;

// An optional icon beside a supporting project's name on the overview, chosen by
// name; the drawing belongs to presentation (ProjectCard), like metric icons.
export const PROJECT_ICONS = [
  "shield",
  "layers",
  "laptop",
  "gauge",
  "workflow",
  "document",
  "terminal",
  "database",
  "assistant",
] as const;

// A before-and-after illustration drawn from text (RedactionPreview), never a screenshot.
const illustrationSchema = z.strictObject({
  windowTitle: requiredText,
  inputLabel: requiredText,
  input: z.array(exampleLine).min(1),
  outputSummary: requiredText,
  output: z.array(exampleLine).min(1),
  caption: requiredText,
});

// Feature previews beside the featured project's text (REVAMP_02.2). Screenshots
// live in one folder per project, public/images/projects/<folder>/, referenced by
// their public path; remote URLs, deeper folders and "../" are rejected.
export const SHOWCASE_AVAILABILITIES = ["confirmed", "unconfirmed"] as const;
export const MAX_SHOWCASE_FEATURES = 4;
const MAX_SHOWCASE_LABEL_LENGTH = 16;
const MAX_SHOWCASE_DESCRIPTION_LENGTH = 120;
const KEBAB_NAME = "[a-z0-9]+(?:-[a-z0-9]+)*";
const SHOWCASE_IMAGE_PATH = new RegExp(
  `^/images/projects/${KEBAB_NAME}/${KEBAB_NAME}\\.(?:webp|png|jpg|jpeg)$`,
);

const showcaseFeatureSchema = z.strictObject({
  id: identifier,
  // The tab's text; kept short so the tabs fit on one row of the card.
  label: requiredText.max(
    MAX_SHOWCASE_LABEL_LENGTH,
    `must be at most ${MAX_SHOWCASE_LABEL_LENGTH} characters`,
  ),
  description: requiredText.max(
    MAX_SHOWCASE_DESCRIPTION_LENGTH,
    `must be at most ${MAX_SHOWCASE_DESCRIPTION_LENGTH} characters`,
  ),
  // The owner's confirmation that the feature exists in the application today.
  // Only confirmed features are published; unconfirmed ones are held back.
  availability: z.enum(SHOWCASE_AVAILABILITIES),
  image: z
    .strictObject({
      src: z
        .string()
        .regex(
          SHOWCASE_IMAGE_PATH,
          "must be a kebab-case file in public/images/projects/<folder>/ ending in .webp, .png, .jpg or .jpeg",
        ),
      alt: requiredText,
    })
    .optional(),
  // The slug of a demonstration of the same project (content/data/demos.yaml).
  demo: identifier.optional(),
});

const showcaseSchema = z
  .array(showcaseFeatureSchema)
  .min(1)
  .max(
    MAX_SHOWCASE_FEATURES,
    `the card has room for at most ${MAX_SHOWCASE_FEATURES} feature previews`,
  )
  .superRefine((features, context) => {
    for (const id of findDuplicates(features.map((feature) => feature.id))) {
      context.addIssue({ code: "custom", message: `duplicate id "${id}"` });
    }
  });

const architectureSchema = z.strictObject({
  caption: requiredText,
  stages: z
    .array(z.strictObject({ name: requiredText, description: requiredText }))
    .min(2, "an architecture outline needs at least 2 stages")
    .refine(
      (stages) => new Set(stages.map((stage) => stage.name)).size === stages.length,
      "stage names must be unique",
    ),
});

const projectSchema = z
  .strictObject({
    slug: identifier,
    name: requiredText,
    summary: requiredText,
    status: z.enum(PROJECT_STATUSES),
    icon: z.enum(PROJECT_ICONS).optional(),
    technologies: uniqueTextList,
    // Category ids from the categories list in the same file.
    categories: z.array(identifier).min(1),
    isFeatured: z.boolean().default(false),
    // Only a real, public repository. Leave it out until one exists.
    repositoryUrl: z
      .string()
      .refine(
        (value) => value.startsWith("https://") && isAllowedExternalUrl(value),
        "must be an https:// URL",
      )
      .optional(),
    illustration: illustrationSchema.optional(),
    showcase: showcaseSchema.optional(),
    architecture: architectureSchema.optional(),
    ...claimFields,
  })
  .superRefine(requireEvidenceForVerifiedClaims);

// The catalog shows every project. The overview shows the featured project and a
// short selection of supporting projects by slug, so adding a project never makes
// the overview longer. An empty selection is valid.
export const projectsSchema = z
  .strictObject({
    categories: z.array(z.strictObject({ id: identifier, label: requiredText })).min(1),
    overview: uniqueTextList.max(
      2,
      "the overview layout has room for at most 2 supporting projects",
    ),
    projects: z.array(projectSchema).min(1),
  })
  .superRefine(({ categories, overview, projects }, context) => {
    const featuredCount = projects.filter((project) => project.isFeatured).length;
    if (featuredCount !== 1) {
      context.addIssue({
        code: "custom",
        path: ["projects"],
        message: `exactly one project must have isFeatured: true (found ${featuredCount})`,
      });
    }

    for (const slug of findDuplicates(projects.map((project) => project.slug))) {
      context.addIssue({ code: "custom", path: ["projects"], message: `duplicate slug "${slug}"` });
    }
    overview.forEach((slug, index) => {
      const project = projects.find((candidate) => candidate.slug === slug);
      if (!project) {
        context.addIssue({
          code: "custom",
          path: ["overview", index],
          message: `"${slug}" is not a project slug`,
        });
      } else if (project.isFeatured) {
        context.addIssue({
          code: "custom",
          path: ["overview", index],
          message: `"${slug}" is the featured project, which the overview already shows`,
        });
      }
    });

    const categoryIds = categories.map((category) => category.id);
    for (const id of findDuplicates(categoryIds)) {
      context.addIssue({ code: "custom", path: ["categories"], message: `duplicate id "${id}"` });
    }

    projects.forEach((project, projectIndex) => {
      project.categories.forEach((categoryId, categoryIndex) => {
        if (!categoryIds.includes(categoryId)) {
          context.addIssue({
            code: "custom",
            path: ["projects", projectIndex, "categories", categoryIndex],
            message: `unknown category "${categoryId}" (add it to categories first)`,
          });
        }
      });
    });
  });

export type ProjectsCopy = z.infer<typeof projectsCopySchema>;

// evidenceNote describes private evidence. It is read only by the release
// tooling and never reaches a page, so the type the pages use leaves it out.
type StoredProject = z.output<typeof projectsSchema>["projects"][number];
export type Project = Omit<StoredProject, "evidenceNote">;
export type ProjectStatus = Project["status"];
export type ProjectIcon = (typeof PROJECT_ICONS)[number];
export type ProjectCategory = z.output<typeof projectsSchema>["categories"][number];
export type ProjectIllustration = NonNullable<Project["illustration"]>;
export type ProjectArchitecture = NonNullable<Project["architecture"]>;
export type ShowcaseFeature = NonNullable<Project["showcase"]>[number];

/**
 * A feature preview ready to show: confirmed by the owner, with its screenshot
 * (or null until it is added) and the address of its recording once available.
 */
export interface ShowcasePreview {
  id: string;
  label: string;
  description: string;
  image: { src: string; alt: string } | null;
  recordingHref: string | null;
}
