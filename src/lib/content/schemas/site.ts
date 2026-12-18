import { z } from "zod";

import { isInternalPath } from "@/lib/destinations";

import { containsPlaceholder } from "../placeholders";
import { PRIMARY_NAVIGATION_ROUTES } from "./routes";
import {
  externalLinkOrPlaceholder,
  identifier,
  internalPath,
  linkAction,
  requiredText,
  uniqueTextList,
} from "./shared";

// Site-wide copy and identity: shared labels, navigation, the overview, the
// not-found page, the development preview, the profile and the social links.

export const commonCopySchema = z.strictObject({
  metadata: z.strictObject({
    title: requiredText,
    titleTemplate: requiredText.includes("%s", { message: 'must contain "%s"' }),
    description: requiredText,
  }),
  skipLinkLabel: requiredText,
  footer: z.strictObject({
    socialLinksLabel: requiredText,
    unavailableLinkLabel: requiredText,
    // The footer link to the logo credits, shown only when logos have credits.
    logoCreditsLabel: requiredText,
  }),
  // Dates shown by the overview and the résumé.
  dates: z.strictObject({
    // Shown as the end of the current position.
    present: requiredText,
    // Language used for month names, for example en-US.
    locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, "must be a language code such as en-US"),
  }),
  // Shared by every long-form reading page (case studies, articles).
  longForm: z.strictObject({
    tableOfContentsLabel: requiredText,
    draftParagraphLabel: requiredText,
    codeBlockLabel: requiredText,
  }),
  // Shared by every page that shows claims (overview, case studies).
  evidence: z.strictObject({
    verifiedLabel: requiredText,
    placeholderValue: requiredText,
  }),
});

type PrimaryNavigationId = keyof typeof PRIMARY_NAVIGATION_ROUTES;
const PRIMARY_NAVIGATION_IDS = Object.keys(PRIMARY_NAVIGATION_ROUTES) as PrimaryNavigationId[];

const navigationItemSchema = z.strictObject({
  id: z.enum(PRIMARY_NAVIGATION_IDS),
  label: requiredText,
});

const primaryNavigationItemsSchema = z
  .array(navigationItemSchema)
  .superRefine((items, context) => {
    for (const id of PRIMARY_NAVIGATION_IDS) {
      const count = items.filter((item) => item.id === id).length;
      if (count !== 1) {
        context.addIssue({
          code: "custom",
          message: `"${id}" must appear exactly once (found ${count})`,
        });
      }
    }
  })
  .transform((items) =>
    items.map((item) => ({ ...item, href: PRIMARY_NAVIGATION_ROUTES[item.id] })),
  );

export const navigationCopySchema = z.strictObject({
  primaryNavigation: z.strictObject({
    label: requiredText,
    items: primaryNavigationItemsSchema,
  }),
  contactAction: z.strictObject({
    label: requiredText,
    href: internalPath,
  }),
});

const sectionCopy = z.strictObject({
  title: requiredText,
  action: linkAction,
});

export const overviewCopySchema = z.strictObject({
  profile: z.strictObject({
    portraitPlaceholderLabel: requiredText,
    primaryAction: linkAction,
    // The second hero action (V2: "View résumé").
    secondaryAction: linkAction,
  }),
  metrics: z.strictObject({
    label: requiredText,
  }),
  techStack: sectionCopy,
  experience: sectionCopy,
  featuredProject: z.strictObject({
    eyebrow: requiredText,
  }),
  philosophy: sectionCopy,
});

// The page shown for an unknown address (src/app/not-found.tsx).
export const errorsCopySchema = z.strictObject({
  notFound: z.strictObject({
    code: requiredText,
    title: requiredText,
    description: requiredText,
    overviewAction: linkAction,
    projectsAction: linkAction,
  }),
});

const previewCardSchema = z.strictObject({ title: requiredText, body: requiredText });

export const previewCopySchema = z.strictObject({
  pageHeader: z.strictObject({
    eyebrow: requiredText,
    title: requiredText,
    description: requiredText,
  }),
  sections: z.strictObject({
    buttons: requiredText,
    cards: requiredText,
    labels: requiredText,
    headings: requiredText,
    grid: requiredText,
    practiceRows: requiredText,
  }),
  buttons: z.strictObject({
    primary: requiredText,
    secondary: requiredText,
    subtle: requiredText,
    textLink: requiredText,
    disabled: requiredText,
    link: requiredText,
    iconButtonLabel: requiredText,
  }),
  cards: z.strictObject({
    default: previewCardSchema,
    elevated: previewCardSchema,
    featured: previewCardSchema,
  }),
  practiceRow: z.strictObject({
    title: requiredText,
    summary: requiredText,
    terms: z.array(requiredText).min(1),
    termsLabel: requiredText,
  }),
  tags: z.array(requiredText).min(1),
  statuses: z.strictObject({
    success: requiredText,
    info: requiredText,
    warning: requiredText,
    error: requiredText,
    neutral: requiredText,
  }),
  sectionHeading: z.strictObject({
    title: requiredText,
    description: requiredText,
    action: requiredText,
  }),
  gridCells: z.array(requiredText).min(1),
});

// A portrait path is served from public/. The loader checks that the file exists.
const portraitSourceOrPlaceholder = z
  .string()
  .refine(
    (value) => containsPlaceholder(value) || isInternalPath(value),
    "must be a path inside public/ such as /images/portrait.jpg, or a [PLACEHOLDER: …] marker",
  );

export const profileSchema = z
  .strictObject({
    name: requiredText,
    professionalTitle: requiredText,
    headline: requiredText,
    // Optional: a few words of the headline shown in the accent color. Plain
    // text, never HTML; it must appear in the headline exactly as written there.
    headlineHighlight: requiredText.optional(),
    introduction: requiredText,
    availability: z.strictObject({
      isOpenToOpportunities: z.boolean(),
      label: requiredText,
    }),
    portrait: z.strictObject({
      src: portraitSourceOrPlaceholder,
      alt: requiredText,
    }),
    engineeringPhilosophy: requiredText,
    // Optional: the kinds of roles you want, shown on the contact page.
    rolePreferences: uniqueTextList.optional(),
    // Optional: your résumé PDF in public/resume/. The download action appears only
    // when this is set, and the build fails if the file is missing.
    resumeFile: z
      .string()
      .regex(
        /^\/resume\/[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/,
        "must be a kebab-case .pdf file in public/resume/, for example /resume/your-name-resume.pdf",
      )
      .optional(),
  })
  .superRefine(({ headline, headlineHighlight }, context) => {
    if (headlineHighlight !== undefined && !headline.includes(headlineHighlight)) {
      context.addIssue({
        code: "custom",
        path: ["headlineHighlight"],
        message: `"${headlineHighlight}" does not appear in the headline (copy it exactly, including capitals)`,
      });
    }
  });

export const socialsSchema = z.strictObject({
  links: z.array(
    z.strictObject({
      id: identifier,
      label: requiredText,
      href: externalLinkOrPlaceholder,
    }),
  ),
});

export type CommonCopy = z.infer<typeof commonCopySchema>;
export type NavigationCopy = z.infer<typeof navigationCopySchema>;
export type NavigationItem = NavigationCopy["primaryNavigation"]["items"][number];
export type OverviewCopy = z.infer<typeof overviewCopySchema>;
export type PreviewCopy = z.infer<typeof previewCopySchema>;
export type Profile = z.infer<typeof profileSchema>;
export type ErrorsCopy = z.infer<typeof errorsCopySchema>;

/** A portrait ready to render. A placeholder source becomes null. */
export interface Portrait {
  src: string | null;
  alt: string;
}

/** A social link ready to render. A placeholder destination becomes null. */
export interface SocialLink {
  id: string;
  label: string;
  href: string | null;
}
