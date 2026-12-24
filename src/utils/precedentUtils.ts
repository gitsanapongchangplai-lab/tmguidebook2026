import type {
  EnrichedPrecedent,
  FilterState,
  PetitionType,
  PrecedentRecord,
  SourceBody,
} from '../types/precedent';
import { PETITIONS, SUBSECTION_MAP } from '../data/petitions';

export const DEFAULT_FILTERS: FilterState = {
  keyword: '',
  outcome: 'all',
  sourceBody: 'all',
  starredOnly: false,
  sortBy: 'year_desc',
};

export function detectSourceBody(caseNumber: string): SourceBody {
  if (/คณะกรรมการ|คำวินิจฉัยอุทธรณ์/.test(caseNumber)) {
    return 'dip_board';
  }
  return 'supreme_court';
}

export function getSourceBodyLabel(body: SourceBody): string {
  return body === 'supreme_court' ? 'คำพิพากษาศาลฎีกา' : 'คณะกรรมการเครื่องหมายการค้า';
}

export function getSourceBodyShortLabel(body: SourceBody): string {
  return body === 'supreme_court' ? 'ศาลฎีกา' : 'คณะกรรมการฯ';
}

export function parseNumericYear(year: string, caseNumber: string): number {
  const direct = Number(String(year || '').replace(/[^0-9]/g, ''));
  if (direct >= 2400 && direct <= 2650) return direct;
  const match = String(caseNumber || '').match(/(24\d{2}|25\d{2}|26\d{2})/);
  return match ? Number(match[1]) : 0;
}

export function extractNiceClasses(record: PrecedentRecord): number[] {
  const found = new Set<number>();
  if (Array.isArray(record.niceClasses)) {
    for (const c of record.niceClasses) {
      if (Number.isInteger(c) && c >= 1 && c <= 45) found.add(c);
    }
  }
  const haystack = [
    record.markName,
    record.issueSummary,
    record.goldenQuote,
    ...(record.keywords || []),
  ].join(' ');

  const thaiRegex = /จำพวก(?:ที่)?\s*(\d{1,2})/g;
  let m: RegExpExecArray | null;
  while ((m = thaiRegex.exec(haystack)) !== null) {
    const num = Number(m[1]);
    if (num >= 1 && num <= 45) found.add(num);
  }

  const engRegex = /\bclass\s*(\d{1,2})\b/gi;
  while ((m = engRegex.exec(haystack)) !== null) {
    const num = Number(m[1]);
    if (num >= 1 && num <= 45) found.add(num);
  }

  return Array.from(found).sort((a, b) => a - b);
}

export function getSafeExternalUrl(rawUrl: string | undefined): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/drive\.google\.com|docs\.google\.com/i.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function enrichPrecedent(record: PrecedentRecord): EnrichedPrecedent {
  return {
    ...record,
    year: String(record.year || '').trim(),
    sourceUrl: getSafeExternalUrl(record.sourceUrl),
    keywords: Array.isArray(record.keywords)
      ? record.keywords.map((k) => String(k).trim()).filter(Boolean)
      : [],
    numericYear: parseNumericYear(record.year, record.caseNumber),
    sourceBody: detectSourceBody(record.caseNumber),
    extractedNiceClasses: extractNiceClasses(record),
  };
}

export function getOutcomeDisplayTag(record: Pick<PrecedentRecord, 'petitionType' | 'outcome' | 'outcomeTag'>): string {
  if (record.outcomeTag && record.outcomeTag.trim()) return record.outcomeTag.trim();
  const cfg = PETITIONS[record.petitionType];
  return record.outcome === 'positive' ? cfg.positiveTag : cfg.negativeTag;
}

export function filterAndSortPrecedents(
  items: EnrichedPrecedent[],
  filters: FilterState,
  starredSet: Set<string>,
  query?: string
): EnrichedPrecedent[] {
  const combinedQuery = [query || '', filters.keyword || '']
    .join(' ')
    .trim()
    .toLowerCase()
    .replace(/#/g, '');
  const terms = combinedQuery ? combinedQuery.split(/\s+/).filter(Boolean) : [];

  const filtered = items.filter((item) => {
    if (filters.outcome !== 'all' && item.outcome !== filters.outcome) return false;
    if (filters.sourceBody !== 'all' && item.sourceBody !== filters.sourceBody) return false;
    if (filters.starredOnly && !starredSet.has(item.id)) return false;

    if (terms.length > 0) {
      const sectionLabels = item.sectionIds
        .map((id) => SUBSECTION_MAP[id]?.label || SUBSECTION_MAP[id]?.statRef || '')
        .join(' ');
      const searchable = [
        item.caseNumber,
        item.year,
        item.markName,
        item.issueSummary,
        item.goldenQuote,
        item.outcomeTag,
        item.sourceTitle,
        sectionLabels,
        ...item.keywords,
        ...item.extractedNiceClasses.map((c) => `จำพวก ${c}`),
      ]
        .join(' ')
        .toLowerCase();

      for (const term of terms) {
        if (!searchable.includes(term)) return false;
      }
    }

    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case 'year_asc':
        return (a.numericYear || 9999) - (b.numericYear || 9999);
      case 'court_first': {
        if (a.sourceBody !== b.sourceBody) {
          return a.sourceBody === 'supreme_court' ? -1 : 1;
        }
        return (b.numericYear || 0) - (a.numericYear || 0);
      }
      case 'board_first': {
        if (a.sourceBody !== b.sourceBody) {
          return a.sourceBody === 'dip_board' ? -1 : 1;
        }
        return (b.numericYear || 0) - (a.numericYear || 0);
      }
      case 'year_desc':
      default:
        return (b.numericYear || 0) - (a.numericYear || 0);
    }
  });
}

export interface PrecedentStats {
  total: number;
  positive: number;
  negative: number;
  positivePct: number;
  negativePct: number;
  supremeCourt: number;
  dipBoard: number;
  minYear: number | null;
  maxYear: number | null;
}

export function computePrecedentStats(items: EnrichedPrecedent[]): PrecedentStats {
  const total = items.length;
  let positive = 0;
  let negative = 0;
  let supremeCourt = 0;
  let dipBoard = 0;
  let minYear: number | null = null;
  let maxYear: number | null = null;

  for (const item of items) {
    if (item.outcome === 'positive') positive++;
    else negative++;

    if (item.sourceBody === 'supreme_court') supremeCourt++;
    else dipBoard++;

    if (item.numericYear >= 2400) {
      if (minYear === null || item.numericYear < minYear) minYear = item.numericYear;
      if (maxYear === null || item.numericYear > maxYear) maxYear = item.numericYear;
    }
  }

  const positivePct = total > 0 ? Math.round((positive / total) * 100) : 0;
  const negativePct = total > 0 ? 100 - positivePct : 0;

  return {
    total,
    positive,
    negative,
    positivePct,
    negativePct,
    supremeCourt,
    dipBoard,
    minYear,
    maxYear,
  };
}

export function formatSingleCitation(item: EnrichedPrecedent): string {
  const sections = item.sectionIds
    .map((id) => SUBSECTION_MAP[id]?.statRef || id)
    .join(', ');
  return `“${item.goldenQuote}”\n— ${item.caseNumber} (${item.markName}${sections ? ` · ${sections}` : ''})`;
}

export function formatBasketCitations(
  items: EnrichedPrecedent[],
  mode: 'concise' | 'detailed'
): string {
  const header = `ชุดอ้างอิงแนวบรรทัดฐานเครื่องหมายการค้า (${items.length} เรื่อง)\n${'─'.repeat(48)}\n\n`;
  const body = items
    .map((item, idx) => {
      const sections = item.sectionIds
        .map((id) => SUBSECTION_MAP[id]?.statRef || id)
        .join(', ');
      const tag = getOutcomeDisplayTag(item);
      if (mode === 'concise') {
        return `${idx + 1}. ${item.caseNumber} [${tag}]${sections ? ` (${sections})` : ''}\n   เครื่องหมาย: ${item.markName}\n   วรรคทอง: “${item.goldenQuote}”`;
      }
      const lines = [
        `${idx + 1}. ${item.caseNumber} [${tag}]`,
        `   มาตรา: ${sections || '-'} | ปี พ.ศ.: ${item.year || '-'} | เครื่องหมาย: ${item.markName}`,
        `   ประเด็นสำคัญ: ${item.issueSummary}`,
        `   วรรคทอง: “${item.goldenQuote}”`,
      ];
      if (item.sourceTitle) {
        lines.push(`   แหล่งอ้างอิง: ${item.sourceTitle}${item.sourceUrl ? ` (${item.sourceUrl})` : ''}`);
      }
      return lines.join('\n');
    })
    .join('\n\n');

  return header + body;
}

export function getPetitionAccentCode(type: PetitionType): string {
  return PETITIONS[type].code;
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.keyword.trim()) count++;
  if (filters.outcome !== 'all') count++;
  if (filters.sourceBody !== 'all') count++;
  if (filters.starredOnly) count++;
  return count;
}
