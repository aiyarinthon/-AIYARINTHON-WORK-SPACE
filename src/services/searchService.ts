import {
  CATEGORIES,
  SAMPLE_DOCUMENTS,
  SAMPLE_QUICK_ACCESS_SYSTEMS,
  SAMPLE_WORKFLOWS,
} from '../data/mockWorkspaceData';
import type { SearchResultGroups } from '../types/workspace';

const SYNONYM_GROUPS: string[][] = [
  ['506', 'digital 506', 'ดิจิทัล', 'ดิจิตอล', 'รายงานโรค', 'เฝ้าระวัง', 'ระบาด', 'epidemiology'],
  ['ไข้เลือดออก', 'dengue', 'ยุงลาย', 'srrt', 'สอบสวนโรค', 'สอบสวน', 'active case', 'ควบคุมโรค', 'ระบาด'],
  ['วัคซีน', 'วัคซิน', 'immunization', 'cold chain', 'โคลด์เชน', 'ตู้เย็น', 'อุณหภูมิ', 'นัดหมาย', 'ฉีด'],
  ['จิตอาสา', 'อาสาสมัคร', 'ubu', 'volunteer', 'ชั่วโมงจิตอาสา', 'ลงทะเบียน'],
  ['แบบฟอร์ม', 'ฟอร์ม', 'form', 'รายงานผล', 'เอกสาร', 'checklist', 'เช็คลิสต์', 'คู่มือ'],
  ['สื่อ', 'ประชาสัมพันธ์', 'สุขศึกษา', 'รณรงค์', 'health literacy', 'ความรอบรู้'],
  ['looker', 'sheets', 'forms', 'dashboard', 'แดชบอร์ด', 'digital tools', 'ระบบงาน', 'เว็บไซต์'],
];

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ');
}

function getBigrams(str: string): Set<string> {
  const clean = str.replace(/\s+/g, '');
  const set = new Set<string>();
  if (clean.length < 2) {
    if (clean.length === 1) set.add(clean);
    return set;
  }
  for (let i = 0; i < clean.length - 1; i++) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

function diceSimilarity(a: string, b: string): number {
  const setA = getBigrams(a);
  const setB = getBigrams(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let overlap = 0;
  setA.forEach((gram) => {
    if (setB.has(gram)) overlap++;
  });
  return (2 * overlap) / (setA.size + setB.size);
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function expandTermsWithSynonyms(terms: string[]): string[] {
  const expanded = new Set<string>(terms);
  for (const term of terms) {
    for (const group of SYNONYM_GROUPS) {
      const matched = group.some(
        (syn) => syn.includes(term) || term.includes(syn) || (term.length >= 4 && levenshteinDistance(term, syn) <= 1)
      );
      if (matched) {
        group.forEach((syn) => expanded.add(syn));
      }
    }
  }
  return Array.from(expanded);
}

function scoreMatch(rawQuery: string, fields: string[]): number {
  const normQuery = normalizeText(rawQuery);
  if (!normQuery) return 0;

  const haystack = normalizeText(fields.join(' '));
  const haystackCompact = haystack.replace(/\s+/g, '');
  const queryCompact = normQuery.replace(/\s+/g, '');

  let score = 0;

  // Exact or substring match on full query
  if (haystack.includes(normQuery) || haystackCompact.includes(queryCompact)) {
    score += 100;
  }

  const rawTerms = normQuery.split(' ').filter((t) => t.length >= 2);
  const queryTokens = rawTerms.length > 0 ? rawTerms : [normQuery];
  const expandedTerms = expandTermsWithSynonyms(queryTokens);

  const haystackWords = haystack.split(' ').filter(Boolean);

  for (const term of queryTokens) {
    if (haystack.includes(term)) {
      score += 32;
      continue;
    }

    // Fuzzy substring / edit distance check against words & sliding windows in haystack
    let bestFuzzy = 0;
    for (const word of haystackWords) {
      if (word.includes(term) || term.includes(word)) {
        bestFuzzy = Math.max(bestFuzzy, 24);
      } else if (term.length >= 3) {
        const dist = levenshteinDistance(term, word);
        const maxAllowed = term.length >= 6 ? 2 : 1;
        if (dist <= maxAllowed) {
          bestFuzzy = Math.max(bestFuzzy, 22 - dist * 5);
        }
        const sim = diceSimilarity(term, word);
        if (sim >= 0.48) {
          bestFuzzy = Math.max(bestFuzzy, Math.round(sim * 26));
        }
      }
    }
    // Also check compact similarity for Thai unspaced phrases
    if (bestFuzzy === 0 && term.length >= 3) {
      for (let i = 0; i <= Math.max(0, haystackCompact.length - term.length); i++) {
        const slice = haystackCompact.slice(i, i + term.length);
        const sim = diceSimilarity(term, slice);
        if (sim >= 0.58) {
          bestFuzzy = Math.max(bestFuzzy, Math.round(sim * 24));
        }
      }
    }
    score += bestFuzzy;
  }

  // Synonym bonus
  for (const syn of expandedTerms) {
    if (!queryTokens.includes(syn) && haystack.includes(syn)) {
      score += 14;
    }
  }

  // Whole-query character-level similarity fallback for noisy Thai typing
  if (score === 0 && queryCompact.length >= 3) {
    const overallSim = diceSimilarity(queryCompact, haystackCompact.slice(0, Math.max(queryCompact.length * 3, 60)));
    if (overallSim >= 0.35) {
      score += Math.round(overallSim * 20);
    }
  }

  return score;
}

export function searchWorkspaceSampleData(rawQuery: string): SearchResultGroups {
  const query = rawQuery.trim();
  if (!query) {
    return {
      workflows: [],
      documents: [],
      systems: [],
      categories: [],
    };
  }

  const workflows = SAMPLE_WORKFLOWS.map((wf) => ({
    item: wf,
    score: scoreMatch(query, [
      wf.title,
      wf.categoryLabel,
      wf.objective,
      wf.scope,
      wf.troubleshooting,
      ...wf.tags,
      ...wf.requiredDocuments,
      ...wf.steps.map((s) => `${s.title} ${s.summary}`),
    ]),
  }))
    .filter((entry) => entry.score >= 14)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const documents = SAMPLE_DOCUMENTS.filter((doc) => doc.isPublicSafe)
    .map((doc) => ({
      item: doc,
      score: scoreMatch(query, [
        doc.title,
        doc.description,
        doc.kind,
        doc.categoryLabel,
        ...doc.tags,
      ]),
    }))
    .filter((entry) => entry.score >= 14)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const systems = SAMPLE_QUICK_ACCESS_SYSTEMS.map((sys) => ({
    item: sys,
    score: scoreMatch(query, [sys.name, sys.description, sys.categoryLabel]),
  }))
    .filter((entry) => entry.score >= 14)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const categories = CATEGORIES.map((cat) => ({
    item: cat,
    score: scoreMatch(query, [
      cat.titleTh,
      cat.titleEn,
      cat.shortDesc,
      ...cat.topics,
    ]),
  }))
    .filter((entry) => entry.score >= 14)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  return {
    workflows,
    documents,
    systems,
    categories,
  };
}

export function countSearchResults(results: SearchResultGroups): number {
  return (
    results.workflows.length +
    results.documents.length +
    results.systems.length +
    results.categories.length
  );
}
