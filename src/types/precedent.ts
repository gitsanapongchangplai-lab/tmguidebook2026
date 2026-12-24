export type PetitionType = 'appeal' | 'cancellation' | 'opposition';
export type OutcomeType = 'positive' | 'negative';
export type SourceBody = 'supreme_court' | 'dip_board';
export type SortOption = 'year_desc' | 'year_asc' | 'court_first' | 'board_first';
export type ViewMode = 'list' | 'compare';
export type ActiveRoute = 'home' | 'petition' | 'search';
export type ThemeMode = 'light' | 'dark';

export interface SubsectionItem {
  id: string;
  code: string;
  label: string;
  statRef: string;
  desc: string;
}

export interface SectionGroup {
  id: string;
  code: string;
  title: string;
  summary: string;
  subsections: SubsectionItem[];
}

export interface PetitionConfig {
  id: PetitionType;
  code: string;
  title: string;
  subtitle: string;
  shortDesc: string;
  timeframe: string;
  positiveTag: string;
  negativeTag: string;
  positiveLabel: string;
  negativeLabel: string;
  groups: SectionGroup[];
}

export interface FlatSubsection extends SubsectionItem {
  petitionType: PetitionType;
  petitionTitle: string;
  groupId: string;
  groupTitle: string;
}

export interface PrecedentRecord {
  id: string;
  petitionType: PetitionType;
  sectionIds: string[];
  caseNumber: string;
  year: string;
  outcome: OutcomeType;
  outcomeTag: string;
  markName: string;
  issueSummary: string;
  goldenQuote: string;
  sourceTitle: string;
  sourceUrl: string;
  keywords: string[];
  niceClasses?: number[];
  isBuiltIn?: boolean;
  updatedAt?: string;
}

export interface EnrichedPrecedent extends PrecedentRecord {
  numericYear: number;
  sourceBody: SourceBody;
  extractedNiceClasses: number[];
}

export interface FilterState {
  keyword: string;
  outcome: 'all' | OutcomeType;
  sourceBody: 'all' | SourceBody;
  starredOnly: boolean;
  sortBy: SortOption;
}

export interface ToastItem {
  id: number;
  message: string;
  tone: 'default' | 'success' | 'error';
}
