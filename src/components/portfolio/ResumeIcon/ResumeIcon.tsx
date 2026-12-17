import {
  Accessibility,
  Activity,
  Bell,
  Blocks,
  Bot,
  Boxes,
  BrainCircuit,
  Braces,
  Bug,
  ChartColumn,
  ClipboardList,
  Cloud,
  CodeXml,
  Component,
  Database,
  FileText,
  FlaskConical,
  Gauge,
  InfinityIcon,
  Layers,
  ListChecks,
  MessagesSquare,
  Monitor,
  Network,
  RefreshCw,
  Rocket,
  Route,
  SearchCode,
  Server,
  Settings,
  ShieldCheck,
  Siren,
  Sparkles,
  Split,
  Timer,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import type { ResumeIcon as ResumeIconName } from "@/lib/content/schemas";

// Content picks an icon by name; the drawing belongs to presentation.
const RESUME_ICON_COMPONENTS: Record<ResumeIconName, LucideIcon> = {
  accessibility: Accessibility,
  activity: Activity,
  bell: Bell,
  blocks: Blocks,
  bot: Bot,
  boxes: Boxes,
  "brain-circuit": BrainCircuit,
  braces: Braces,
  bug: Bug,
  "chart-column": ChartColumn,
  "clipboard-list": ClipboardList,
  cloud: Cloud,
  "code-xml": CodeXml,
  component: Component,
  database: Database,
  "file-text": FileText,
  "flask-conical": FlaskConical,
  gauge: Gauge,
  infinity: InfinityIcon,
  layers: Layers,
  "list-checks": ListChecks,
  "messages-square": MessagesSquare,
  monitor: Monitor,
  network: Network,
  "refresh-cw": RefreshCw,
  rocket: Rocket,
  route: Route,
  "search-code": SearchCode,
  server: Server,
  settings: Settings,
  "shield-check": ShieldCheck,
  siren: Siren,
  sparkles: Sparkles,
  split: Split,
  timer: Timer,
  users: Users,
  workflow: Workflow,
};

interface ResumeIconProps {
  name: ResumeIconName;
  className?: string;
}

/** A decorative 16 px line icon for a résumé category or practice, named in content. */
export function ResumeIcon({ name, className }: ResumeIconProps) {
  const Icon = RESUME_ICON_COMPONENTS[name];
  return <Icon size={16} aria-hidden="true" className={className} />;
}
