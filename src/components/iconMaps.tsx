import {
  BarChart3,
  BookOpen,
  Bot,
  Boxes,
  Clapperboard,
  Feather,
  FileText,
  Gem,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Megaphone,
  PenLine,
  Search,
  Table2,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type {
  OutputTypeId,
  SectionId,
  ToolId,
} from "@/types/prompt";

/** One place to change icons for tools, deliverable types and prompt sections. */

export const TOOL_ICONS: Record<ToolId, LucideIcon> = {
  chatgpt: Bot,
  claude: Feather,
  gemini: Gem,
  notebooklm: BookOpen,
  image: ImageIcon,
  other: Boxes,
};

export const OUTPUT_ICONS: Record<OutputTypeId, LucideIcon> = {
  text: FileText,
  plan: ListChecks,
  table: Table2,
  analysis: BarChart3,
  image: ImageIcon,
  script: Clapperboard,
  research: Search,
  ad: Megaphone,
  content: PenLine,
};

export const SECTION_ICONS: Record<SectionId, LucideIcon> = {
  short: Zap,
  medium: FileText,
  advanced: Layers,
  chatgpt: Bot,
  claude: Feather,
  gemini: Gem,
  final: Trophy,
  questions: HelpCircle,
};
