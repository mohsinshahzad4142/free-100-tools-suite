import type { CategorySlug } from '@/src/types/tool';

export interface UpcomingToolSeed {
  id: number;
  slug: string;
  name: string;
  category: CategorySlug;
  description: string;
  keywords: string[];
  icon: string;
}

export const UPCOMING_TOOLS_SEED: UpcomingToolSeed[] = [];
