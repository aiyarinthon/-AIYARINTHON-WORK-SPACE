export type CategoryKey =
  | 'epidemiology'
  | 'disease-control'
  | 'immunization'
  | 'health-literacy'
  | 'ubu-volunteer'
  | 'digital-tools';

export type WorkflowNodeType = 'start' | 'process' | 'decision' | 'document' | 'end';

export interface CategoryItem {
  id: CategoryKey;
  order: number;
  titleTh: string;
  titleEn: string;
  shortDesc: string;
  topics: string[];
  accentBg: string;
  accentBorder: string;
  accentIconColor: string;
  cardTint: string;
  sampleItemCount: number;
}

export interface WorkflowStepPreview {
  id: string;
  order: number;
  title: string;
  nodeType: WorkflowNodeType;
  summary: string;
}

export interface WorkflowItem {
  id: string;
  title: string;
  categoryId: CategoryKey;
  categoryLabel: string;
  objective: string;
  scope: string;
  targetGroup: string;
  owner: string;
  duration: string;
  coordinator: string;
  troubleshooting: string;
  tags: string[];
  updatedAt: string;
  isSample: true;
  steps: WorkflowStepPreview[];
  requiredDocuments: string[];
}

export type DocumentKind =
  | 'คู่มือปฏิบัติงาน'
  | 'แบบฟอร์ม'
  | 'หนังสือราชการ'
  | 'Checklist'
  | 'Infographic'
  | 'เอกสารอ้างอิง';

export interface DocumentResourceItem {
  id: string;
  title: string;
  description: string;
  kind: DocumentKind;
  categoryId: CategoryKey;
  categoryLabel: string;
  fileFormat: string;
  updatedAt: string;
  tags: string[];
  isPublicSafe: boolean;
  isSample: true;
}

export interface QuickAccessSystemItem {
  id: string;
  name: string;
  description: string;
  categoryId: CategoryKey;
  categoryLabel: string;
  iconKey: 'database' | 'clipboard' | 'bar-chart' | 'shield' | 'heart' | 'file-spreadsheet';
  /**
   * ใน Phase 1 ไม่สร้าง URL สมมติ — แอดมินจะเป็นผู้กำหนด URL จริงใน Phase ถัดไป
   */
  configuredUrl: string | null;
  statusLabel: string;
  isSample: true;
}

export interface RecentlyUpdatedItem {
  id: string;
  refId: string;
  itemType: 'workflow' | 'document';
  title: string;
  summary: string;
  categoryLabel: string;
  updatedAt: string;
  updatedBy: string;
  isSample: true;
}

export interface SearchResultGroups {
  workflows: WorkflowItem[];
  documents: DocumentResourceItem[];
  systems: QuickAccessSystemItem[];
  categories: CategoryItem[];
}
