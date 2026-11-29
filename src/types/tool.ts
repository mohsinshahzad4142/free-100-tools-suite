import type { ComponentType, LazyExoticComponent } from 'react';

export type CategorySlug =
  | 'image-tools'
  | 'pdf-tools'
  | 'text-writing-tools'
  | 'developer-code-tools'
  | 'seo-marketing-tools'
  | 'calculators-finance'
  | 'converters-units'
  | 'security-privacy-tools'
  | 'social-media-utilities'
  | 'productivity-data-tools';

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  seoIntro: string;
  iconName: string;
  toolRange: string;
}

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolExample {
  title: string;
  inputSummary: string;
  outputSummary: string;
  note?: string;
}

export interface ToolDefinition {
  id: number;
  slug: string;
  name: string;
  category: CategorySlug;
  description: string;
  keywords: string[];
  icon: string;
  isReady: boolean;
  popular?: boolean;
  recentlyAdded?: boolean;
  component: LazyExoticComponent<ComponentType<{ tool: ToolDefinition }>>;
  howToSteps: string[];
  example: ToolExample;
  limitations: string[];
  faqs: ToolFAQ[];
  relatedSlugs: string[];
}
