import {
  CATEGORIES,
  SAMPLE_DOCUMENTS,
  SAMPLE_QUICK_ACCESS_SYSTEMS,
  SAMPLE_WORKFLOWS,
} from '../data/mockWorkspaceData';
import type {
  CategoryItem,
  DocumentResourceItem,
  QuickAccessSystemItem,
  WorkflowItem,
} from '../types/workspace';

export interface AiAssistantRawResponse {
  answer: string;
  actionSteps: string[];
  recommendedWorkflowIds: string[];
  recommendedDocumentIds: string[];
  recommendedSystemIds: string[];
  recommendedCategoryIds: string[];
}

export interface AiAssistantResolvedResult {
  answer: string;
  actionSteps: string[];
  workflows: WorkflowItem[];
  documents: DocumentResourceItem[];
  systems: QuickAccessSystemItem[];
  categories: CategoryItem[];
}

export async function askAiAssistant(
  query: string,
  signal?: AbortSignal
): Promise<AiAssistantResolvedResult> {
  const res = await fetch('/api/ai-assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    signal,
  });

  const text = await res.text();
  let payload: Partial<AiAssistantRawResponse> & { error?: string };
  try {
    payload = JSON.parse(text) as Partial<AiAssistantRawResponse> & { error?: string };
  } catch {
    throw new Error('ผู้ช่วย AI ยังไม่พร้อมใช้งานในโหมดนี้ กรุณาใช้ผลการค้นหาด้านล่างแทนค่ะ');
  }

  if (!res.ok) {
    throw new Error(payload.error || 'ไม่สามารถเชื่อมต่อผู้ช่วย AI ได้ในขณะนี้');
  }

  const wfIds = new Set(payload.recommendedWorkflowIds ?? []);
  const docIds = new Set(payload.recommendedDocumentIds ?? []);
  const sysIds = new Set(payload.recommendedSystemIds ?? []);
  const catIds = new Set(payload.recommendedCategoryIds ?? []);

  return {
    answer: payload.answer ?? '',
    actionSteps: Array.isArray(payload.actionSteps) ? payload.actionSteps : [],
    workflows: SAMPLE_WORKFLOWS.filter((w) => wfIds.has(w.id)),
    documents: SAMPLE_DOCUMENTS.filter((d) => d.isPublicSafe && docIds.has(d.id)),
    systems: SAMPLE_QUICK_ACCESS_SYSTEMS.filter((s) => sysIds.has(s.id)),
    categories: CATEGORIES.filter((c) => catIds.has(c.id)),
  };
}
