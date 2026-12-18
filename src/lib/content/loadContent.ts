import { closeSync, openSync, readFileSync, readSync } from "node:fs";
import path from "node:path";

import { CONTENT_FILES, isPublicFile, PUBLIC_DIRECTORY, readContentFile } from "./contentFiles";
import { ContentError } from "./parseContent";
import { containsPlaceholder } from "./placeholders";
import { type PracticeTopicView, resolvePracticeTopics } from "./practiceTopics";
import {
  type Article,
  type ArticleTopic,
  type CommonCopy,
  type Demo,
  type DemosCopy,
  type ErrorsCopy,
  type Experience,
  type ExperiencePosition,
  type Metric,
  type NavigationCopy,
  type OverviewCopy,
  type Portrait,
  type PracticeCategory,
  type PreviewCopy,
  type Profile,
  type Project,
  type ProjectCategory,
  type ProjectsCopy,
  type ContactCopy,
  type Qualifications,
  type ResumeCopy,
  type ResumeIcon,
  type ShowcasePreview,
  type Skills,
  type SocialLink,
  type WritingCopy,
  getDemoPath,
} from "./schemas";

// Server-only module: it reads the filesystem at build time. Import it from
// route components (src/app) and scripts, never from client components.
// The checks across files live in releaseChecks.ts.

export { CONTENT_FILES, readContentFile, type ContentFile } from "./contentFiles";
export {
  findMarkdownProblems,
  getArticleBody,
  getCaseStudy,
  type MarkdownDocument,
} from "./markdown";

export function getCommonCopy(): CommonCopy {
  return readContentFile(CONTENT_FILES.commonCopy);
}

export function getNavigationCopy(): NavigationCopy {
  return readContentFile(CONTENT_FILES.navigationCopy);
}

export function getOverviewCopy(): OverviewCopy {
  return readContentFile(CONTENT_FILES.overviewCopy);
}

export function getPreviewCopy(): PreviewCopy {
  return readContentFile(CONTENT_FILES.previewCopy);
}

export function getProfile(): Profile {
  return readContentFile(CONTENT_FILES.profile);
}

/**
 * The portrait with a placeholder source replaced by null, so the UI shows an
 * honest placeholder frame. A real path must point at a file in public/.
 */
export function getPortrait(): Portrait {
  const { portrait } = getProfile();
  if (containsPlaceholder(portrait.src)) return { src: null, alt: portrait.alt };

  if (!isPublicFile(portrait.src)) {
    throw new ContentError(
      `content/${CONTENT_FILES.profile.path}: portrait.src "${portrait.src}" does not exist in public/`,
    );
  }
  return portrait;
}

/**
 * Social links with placeholder destinations replaced by null, so the UI can
 * show them as unavailable instead of rendering a dead link. The release check
 * still sees the raw placeholders, because it reads the file directly.
 */
export function getSocialLinks(): SocialLink[] {
  const { links } = readContentFile(CONTENT_FILES.socials);
  return links.map((link) => ({
    ...link,
    href: containsPlaceholder(link.href) ? null : link.href,
  }));
}

/**
 * Drops evidenceNote, which describes private evidence. Only the release tooling
 * reads it (from the raw files), so it never reaches page props, the exported
 * HTML or a client bundle. tests/e2e/private-evidence.spec.ts checks the export.
 */
export function withoutPrivateEvidence<Claim extends { evidenceNote?: string | undefined }>(
  claim: Claim,
): Omit<Claim, "evidenceNote"> {
  const publicClaim = { ...claim };
  delete publicClaim.evidenceNote;
  return publicClaim;
}

export function getMetrics(): Metric[] {
  return readContentFile(CONTENT_FILES.metrics).metrics.map(withoutPrivateEvidence);
}

/** The metrics that are evidence for one project, in content order. */
export function getProjectMetrics(slug: string): Metric[] {
  return getMetrics().filter((metric) => metric.project === slug);
}

/** The short skills selection shown on the overview. */
export function getTechnologies(): string[] {
  return readContentFile(CONTENT_FILES.skills).overview;
}

/** How a skill is identified beside its name: its own logo or a neutral concept icon. */
export type SkillVisualKind = "logo" | "icon";

/** A skill with the public path of its logo or icon, or null for text only. */
export interface SkillWithLogo {
  name: string;
  logoSrc: string | null;
  /** "logo": the technology's own logo. "icon": a neutral concept icon. Null: text only. */
  kind: SkillVisualKind | null;
  /** The project home page the logo links to, where its owner allows the logo only as a link. */
  link: string | null;
  /** The trademark symbol its owner requires beside the logo (™ or ®), if any. */
  symbol: string | null;
}

/** A résumé skill category, each skill with its logo or icon when one is configured. */
export interface SkillGroup {
  id: string;
  label: string;
  icon: ResumeIcon;
  skills: SkillWithLogo[];
}

/** The categories of one résumé card, and the one selected when the page opens. */
export interface ResumeCategories<Category> {
  categories: Category[];
  /** Always the id of one of the categories. */
  defaultCategoryId: string;
}

/** Technology logos live here, as public/images/technologies/<logo>.svg. */
export const TECHNOLOGY_LOGO_DIRECTORY = "/images/technologies";
/** Neutral concept icons live here, as public/images/technologies/icons/<icon>.svg. */
export const TECHNOLOGY_ICON_DIRECTORY = "/images/technologies/icons";
const MAX_LOGO_BYTES = 32 * 1024;

// A logo must be a plain drawing. Anything that can run code, load another file
// or reach the network is rejected, even though browsers do not run scripts in
// an SVG shown with <img>: the file is also served on its own, where they would.
const UNSAFE_SVG_PATTERNS: [RegExp, string][] = [
  [/<script/i, "a <script> element"],
  [/<foreignObject/i, "a <foreignObject> element"],
  [/<(?:iframe|embed|object|image|audio|video|a)\b/i, "an embedded or linked element"],
  [/\son[a-z]+\s*=/i, "an event handler attribute (on…=)"],
  // A reference inside the same file ("#id", quoted or not) is allowed; the
  // lookahead covers the optional quote, so it cannot be skipped by backtracking.
  [/(?:href|src)\s*=(?!\s*["']?#)/i, "a reference to another file or URL"],
  [/url\((?!\s*["']?#)/i, "a url() reference to another file or URL"],
  [/@import/i, "an @import rule"],
  [/javascript:/i, "a javascript: URL"],
  [/<!(?:DOCTYPE|ENTITY)/i, "a DOCTYPE or ENTITY declaration"],
];

/** Why an SVG source is not a safe, static logo, or null when it is. */
export function findUnsafeSvgContent(source: string): string | null {
  // An XML declaration and comments (an editor's "Created with …" line) may come
  // first; they cannot run or load anything.
  if (!/^\s*(?:<\?xml[^>]*\?>\s*)?(?:<!--(?:(?!-->)[\s\S])*-->\s*)*<svg[\s>]/.test(source)) {
    return "it does not start with an <svg> element";
  }
  for (const [pattern, description] of UNSAFE_SVG_PATTERNS) {
    if (pattern.test(source)) return `it contains ${description}`;
  }
  return null;
}

/**
 * The public path of a configured technology logo (or, with kind "icon", a
 * neutral concept icon). A file that is missing, too large or not a safe,
 * static SVG fails the build with the reason.
 */
export function checkTechnologyLogo(
  skill: string,
  logo: string,
  kind: SkillVisualKind = "logo",
): string {
  const directory = kind === "logo" ? TECHNOLOGY_LOGO_DIRECTORY : TECHNOLOGY_ICON_DIRECTORY;
  const logoSrc = `${directory}/${logo}.svg`;
  const field = kind === "logo" ? "logos" : "icons";
  const source = `content/${CONTENT_FILES.skills.path}: ${field}["${skill}"] "${logo}"`;
  if (!isPublicFile(logoSrc)) {
    throw new ContentError(`${source}: public${logoSrc} does not exist (add the SVG file first)`);
  }
  const svg = readFileSync(path.join(PUBLIC_DIRECTORY, logoSrc), "utf8");
  if (Buffer.byteLength(svg) > MAX_LOGO_BYTES) {
    throw new ContentError(`${source}: public${logoSrc} is larger than 32 KB`);
  }
  const problem = findUnsafeSvgContent(svg);
  if (problem) {
    throw new ContentError(`${source}: public${logoSrc} is not a safe static SVG (${problem})`);
  }
  return logoSrc;
}

// The one place a skill name is matched to its logo or icon, so the overview
// and the résumé always show the same visual for the same skill.
function withLogo(name: string, { logos = {}, icons = {} }: Skills): SkillWithLogo {
  const logo = logos[name];
  if (logo) {
    return {
      name,
      logoSrc: checkTechnologyLogo(name, logo.file),
      kind: "logo",
      link: logo.link ?? null,
      symbol: logo.symbol ?? null,
    };
  }
  const icon = icons[name];
  if (icon) {
    return {
      name,
      logoSrc: checkTechnologyLogo(name, icon, "icon"),
      kind: "icon",
      link: null,
      symbol: null,
    };
  }
  return { name, logoSrc: null, kind: null, link: null, symbol: null };
}

/** The overview's skills selection, each with its logo or icon when one is configured. */
export function getOverviewSkills(): SkillWithLogo[] {
  const skills = readContentFile(CONTENT_FILES.skills);
  return skills.overview.map((name) => withLogo(name, skills));
}

/** Every skill, in its groups, for the résumé, each with its logo or icon when one is configured. */
export function getSkillGroups(): SkillGroup[] {
  const skills = readContentFile(CONTENT_FILES.skills);
  return skills.groups.map((group) => ({
    ...group,
    skills: group.skills.map((name) => withLogo(name, skills)),
  }));
}

/**
 * The preferred default category when it is one of the categories, otherwise the
 * first category. The schemas reject an unknown id; this covers a default
 * category that has nothing to show and so is left out.
 */
export function chooseDefaultCategory(categories: { id: string }[], preferredId: string): string {
  const preferred = categories.find((category) => category.id === preferredId);
  return preferred?.id ?? categories[0]?.id ?? preferredId;
}

/**
 * The résumé's Technical skills categories: Core stack first, when configured
 * (skills that are also in their own groups), then every group, each skill with
 * its logo or icon. coreStackId says which category only repeats the others.
 */
export function getSkillCategories(): ResumeCategories<SkillGroup> & {
  coreStackId: string | null;
} {
  const skills = readContentFile(CONTENT_FILES.skills);
  const coreStack = skills.coreStack
    ? [
        {
          ...skills.coreStack,
          skills: skills.coreStack.skills.map((name) => withLogo(name, skills)),
        },
      ]
    : [];
  const categories = [...coreStack, ...getSkillGroups()];
  return {
    categories,
    defaultCategoryId: chooseDefaultCategory(categories, skills.defaultCategory),
    coreStackId: skills.coreStack?.id ?? null,
  };
}

/** The résumé's Engineering practices: the records, and the topics that arrange them. */
export interface EngineeringPracticesView {
  /** Every practice record in its category, for the printed résumé. Empty categories are left out. */
  categories: PracticeCategory[];
  /** The topic buttons and their rows, for the screen (REVAMP_07.1). */
  topics: PracticeTopicView[];
  /** Always the id of one of the topics. */
  defaultTopicId: string;
}

/**
 * The résumé's Engineering practices: the practice records in their categories,
 * and the topics that present them three groups at a time on screen.
 */
export function getEngineeringPractices(): EngineeringPracticesView {
  const content = readContentFile(CONTENT_FILES.engineeringPractices);
  const topics = resolvePracticeTopics(content);
  return {
    categories: content.categories.filter((category) => category.practices.length > 0),
    topics,
    defaultTopicId: chooseDefaultCategory(topics, content.defaultTopic),
  };
}

/** The attribution and trademark notices for the configured logos, if any. */
export function getLogoCredits(): string[] {
  return readContentFile(CONTENT_FILES.skills).logoCredits ?? [];
}

/** The complete employment history, for the résumé. */
export function getExperience(): Experience {
  return readContentFile(CONTENT_FILES.experience);
}

/** The short selection of positions shown on the overview, in its own order. */
export function getOverviewPositions(): ExperiencePosition[] {
  const { overview, positions } = getExperience();
  return overview.flatMap((id) => positions.filter((position) => position.id === id));
}

export function getProjectsCopy(): ProjectsCopy {
  return readContentFile(CONTENT_FILES.projectsCopy);
}

export interface ProjectCatalog {
  categories: ProjectCategory[];
  projects: Project[];
  featuredProject: Project;
  additionalProjects: Project[];
}

/** Every project (without private evidence notes), split into the featured one and the rest. */
export function getProjects(): ProjectCatalog {
  const { categories, projects: storedProjects } = readContentFile(CONTENT_FILES.projects);
  const projects = storedProjects.map(withoutPrivateEvidence);
  const featuredProject = projects.find((project) => project.isFeatured);
  // The schema requires exactly one featured project, so this only guards the type.
  if (!featuredProject) {
    throw new ContentError(`content/${CONTENT_FILES.projects.path}: no featured project`);
  }
  return {
    categories,
    projects,
    featuredProject,
    additionalProjects: projects.filter((project) => !project.isFeatured),
  };
}

/** The supporting projects shown on the overview beside the featured one, in their own order. */
export function getOverviewProjects(): Project[] {
  const { overview } = readContentFile(CONTENT_FILES.projects);
  const { projects } = getProjects();
  return overview.flatMap((slug) => projects.filter((project) => project.slug === slug));
}

/** One project by its slug, or undefined when no project has that slug. */
export function getProject(slug: string): Project | undefined {
  return getProjects().projects.find((project) => project.slug === slug);
}

export function getDemosCopy(): DemosCopy {
  return readContentFile(CONTENT_FILES.demosCopy);
}

/** Every public file a demonstration refers to: its video, captions, poster, GIF and still. */
function getDemoMediaFiles(demo: Demo): string[] {
  if (!demo.media) return [];
  if (demo.media.type === "gif") return [demo.media.src, demo.media.still];
  return [
    ...demo.media.sources,
    ...(demo.media.poster ? [demo.media.poster] : []),
    ...(demo.media.captions ? [demo.media.captions.src] : []),
  ];
}

/** One message per media file that a demonstration names but public/ does not contain. */
export function findMissingDemoMedia(demos: Demo[]): string[] {
  return demos.flatMap((demo, index) =>
    getDemoMediaFiles(demo)
      .filter((publicPath) => !isPublicFile(publicPath))
      .map(
        (publicPath) =>
          `content/${CONTENT_FILES.demos.path}: demos[${index}] refers to "${publicPath}", which is not in public/`,
      ),
  );
}

/**
 * Every demonstration, in content order. The build fails if an available
 * recording names a file that is missing from public/, so a broken player is
 * never published. Planned recordings have no media, so they never block development.
 */
export function getDemos(): Demo[] {
  const { demos } = readContentFile(CONTENT_FILES.demos);
  const missingMedia = findMissingDemoMedia(demos);
  if (missingMedia.length > 0) throw new ContentError(missingMedia.join("\n"));
  return demos;
}

/** One demonstration by its slug, or undefined when no demonstration has that slug. */
export function getDemo(slug: string): Demo | undefined {
  return getDemos().find((demo) => demo.slug === slug);
}

/** The first demonstration of a project, used for the project's "demo" link. */
export function getDemoForProject(projectSlug: string): Demo | undefined {
  return getDemos().find((demo) => demo.project === projectSlug);
}

/**
 * One message per broken reference in a project's feature previews: a screenshot
 * that is not in public/, or a demo that is unknown or shows another project.
 * Unconfirmed previews are checked too, so they are ready when confirmed.
 */
export function findShowcaseReferenceErrors(project: Project, demos: Demo[]): string[] {
  const source = `content/${CONTENT_FILES.projects.path}: "${project.slug}" showcase`;
  return (project.showcase ?? []).flatMap((feature) => {
    const errors: string[] = [];
    if (feature.image && !isPublicFile(feature.image.src)) {
      errors.push(
        `${source} "${feature.id}" refers to "${feature.image.src}", which is not in public/`,
      );
    }
    if (feature.demo) {
      const demo = demos.find((candidate) => candidate.slug === feature.demo);
      if (!demo) {
        errors.push(
          `${source} "${feature.id}": demo "${feature.demo}" is not a demonstration slug`,
        );
      } else if (demo.project !== project.slug) {
        errors.push(
          `${source} "${feature.id}": demo "${feature.demo}" shows the project "${demo.project}"`,
        );
      }
    }
    return errors;
  });
}

/**
 * The feature previews a project's card may show: only those the owner has
 * confirmed, in content order, each with its recording's address once that
 * recording is available. A broken screenshot or demo reference fails the build,
 * so a broken image or link is never published.
 */
export function getShowcasePreviews(project: Project): ShowcasePreview[] {
  const demos = getDemos();
  const errors = findShowcaseReferenceErrors(project, demos);
  if (errors.length > 0) throw new ContentError(errors.join("\n"));

  return (project.showcase ?? [])
    .filter((feature) => feature.availability === "confirmed")
    .map((feature) => {
      const demo = demos.find((candidate) => candidate.slug === feature.demo);
      return {
        id: feature.id,
        label: feature.label,
        description: feature.description,
        image: feature.image ?? null,
        recordingHref: demo?.availability === "available" ? getDemoPath(demo.slug) : null,
      };
    });
}

export function getWritingCopy(): WritingCopy {
  return readContentFile(CONTENT_FILES.writingCopy);
}

export interface ArticleCatalog {
  topics: ArticleTopic[];
  articles: Article[];
  featuredArticle: Article;
  additionalArticles: Article[];
}

/** Every article, drafts included, split into the featured one and the rest. */
export function getArticles(): ArticleCatalog {
  const { topics, articles } = readContentFile(CONTENT_FILES.articles);
  const featuredArticle = articles.find((article) => article.isFeatured);
  // The schema requires exactly one featured article, so this only guards the type.
  if (!featuredArticle) {
    throw new ContentError(`content/${CONTENT_FILES.articles.path}: no featured article`);
  }
  return {
    topics,
    articles,
    featuredArticle,
    additionalArticles: articles.filter((article) => !article.isFeatured),
  };
}

/** One article by its slug, or undefined when no article has that slug. */
export function getArticle(slug: string): Article | undefined {
  return getArticles().articles.find((article) => article.slug === slug);
}

export function getQualifications(): Qualifications {
  return readContentFile(CONTENT_FILES.qualifications);
}

export function getResumeCopy(): ResumeCopy {
  return readContentFile(CONTENT_FILES.resumeCopy);
}

export function getContactCopy(): ContactCopy {
  return readContentFile(CONTENT_FILES.contactCopy);
}

export function getErrorsCopy(): ErrorsCopy {
  return readContentFile(CONTENT_FILES.errorsCopy);
}

/**
 * The public path of the résumé PDF, or null when none is configured, in which
 * case no download action is shown. A configured file that is missing from
 * public/ fails the build, so a broken download link is never published.
 */
export function getResumeFile(): string | null {
  return checkResumeFile(getProfile().resumeFile);
}

// Every PDF file starts with these bytes. Checking them catches another file
// renamed to .pdf; it is not a full check of the PDF's structure or safety.
const PDF_SIGNATURE = "%PDF-";

function startsWithPdfSignature(filePath: string): boolean {
  const header = Buffer.alloc(PDF_SIGNATURE.length);
  const file = openSync(filePath, "r");
  try {
    readSync(file, header, 0, header.length, 0);
  } finally {
    closeSync(file);
  }
  return header.toString("latin1") === PDF_SIGNATURE;
}

/**
 * The configured résumé path if it is a regular file in public/ that starts with
 * the PDF signature; null when none is configured. The schema has already
 * limited the path to public/resume/<kebab-case>.pdf.
 */
export function checkResumeFile(resumeFile: string | undefined): string | null {
  if (!resumeFile) return null;
  const source = `content/${CONTENT_FILES.profile.path}: resumeFile "${resumeFile}"`;
  if (!isPublicFile(resumeFile)) {
    throw new ContentError(`${source} is not in public/`);
  }
  if (!startsWithPdfSignature(path.join(PUBLIC_DIRECTORY, resumeFile))) {
    throw new ContentError(`${source} is not a PDF file (it does not start with %PDF-)`);
  }
  return resumeFile;
}
