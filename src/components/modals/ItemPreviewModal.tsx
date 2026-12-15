import { useEffect } from 'react';
import {
  ArrowDown,
  BookOpen,
  CheckCircle2,
  CircleDot,
  Clock,
  FileText,
  GitBranch,
  Globe,
  HelpCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { SAMPLE_DOCUMENTS, SAMPLE_WORKFLOWS } from '../../data/mockWorkspaceData';
import type {
  CategoryItem,
  DocumentResourceItem,
  QuickAccessSystemItem,
  WorkflowItem,
  WorkflowNodeType,
} from '../../types/workspace';

export type PreviewTarget =
  | { type: 'category'; item: CategoryItem }
  | { type: 'workflow'; item: WorkflowItem }
  | { type: 'document'; item: DocumentResourceItem }
  | { type: 'system'; item: QuickAccessSystemItem }
  | null;

interface ItemPreviewModalProps {
  target: PreviewTarget;
  onClose: () => void;
  onSwitchTarget: (next: PreviewTarget) => void;
}

const NODE_TYPE_LABELS: Record<WorkflowNodeType, string> = {
  start: 'Start · จุดเริ่มต้น',
  process: 'Process · ขั้นตอนปฏิบัติงาน',
  decision: 'Decision · จุดตรวจสอบเงื่อนไข',
  document: 'Document · บันทึก/เอกสาร',
  end: 'End · สิ้นสุดกระบวนการ',
};

function renderNodeIcon(nodeType: WorkflowNodeType) {
  switch (nodeType) {
    case 'start':
      return <CircleDot className="w-4 h-4 text-[#3B669E]" aria-hidden="true" />;
    case 'process':
      return <GitBranch className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />;
    case 'decision':
      return <HelpCircle className="w-4 h-4 text-[#8A5A19]" aria-hidden="true" />;
    case 'document':
      return <FileText className="w-4 h-4 text-[#3B669E]" aria-hidden="true" />;
    case 'end':
      return <CheckCircle2 className="w-4 h-4 text-[#276749]" aria-hidden="true" />;
  }
}

export function ItemPreviewModal({ target, onClose, onSwitchTarget }: ItemPreviewModalProps) {
  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F3044]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="ตัวอย่างข้อมูลระบบ"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[24px] bg-white border border-[#DCE3F5] soft-card-shadow p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#ECEEF8]">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#5B5091]">
              ตัวอย่างการแสดงผลข้อมูล · Phase 1 Mock Preview
            </p>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#45465C]">
              {target.type === 'category' && `${target.item.titleTh} (${target.item.titleEn})`}
              {target.type === 'workflow' && target.item.title}
              {target.type === 'document' && target.item.title}
              {target.type === 'system' && target.item.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างตัวอย่าง"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-[#E3E5F3] flex items-center justify-center text-[#85869F] hover:text-[#45465C] hover:bg-[#F8F9FF] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Category Preview */}
        {target.type === 'category' && (() => {
          const catWorkflows = SAMPLE_WORKFLOWS.filter((w) => w.categoryId === target.item.id);
          const catDocs = SAMPLE_DOCUMENTS.filter((d) => d.categoryId === target.item.id);

          return (
            <div className="space-y-6">
              <p className="text-sm sm:text-base text-[#45465C]">{target.item.shortDesc}</p>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#45465C]">ขอบเขตหัวข้อในหมวดนี้</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#45465C]">
                  {target.item.topics.map((topic) => (
                    <li key={topic} className="flex items-baseline gap-2">
                      <span className="text-[#A69BD8]" aria-hidden="true">
                        ·
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#ECEEF8]">
                <h3 className="text-sm font-semibold text-[#45465C]">
                  รายการตัวอย่างในหมวดนี้ (Phase 1)
                </h3>

                {catWorkflows.length === 0 && catDocs.length === 0 ? (
                  <p className="text-sm text-[#85869F]">
                    หมวดหมู่นี้อยู่ในโครงสร้างพร้อมรับข้อมูลจริงจากแอดมินใน Phase ถัดไป
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {catWorkflows.map((wf) => (
                      <div
                        key={wf.id}
                        className="p-4 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] flex items-center justify-between gap-4"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-xs font-medium text-[#5B5091]">Workflow ตัวอย่าง</p>
                          <p className="text-sm font-semibold text-[#45465C]">{wf.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSwitchTarget({ type: 'workflow', item: wf })}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] whitespace-nowrap cursor-pointer"
                        >
                          ดูขั้นตอน
                        </button>
                      </div>
                    ))}

                    {catDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] flex items-center justify-between gap-4"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-xs font-medium text-[#5B5091]">
                            {doc.kind} · {doc.fileFormat}
                          </p>
                          <p className="text-sm font-semibold text-[#45465C]">{doc.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSwitchTarget({ type: 'document', item: doc })}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] whitespace-nowrap cursor-pointer"
                        >
                          ดูรายละเอียด
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Workflow Preview */}
        {target.type === 'workflow' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#F8F9FF] border border-[#ECEEF8] rounded-2xl p-4">
              <div className="space-y-1">
                <p className="text-xs text-[#85869F]">หมวดหมู่งาน</p>
                <p className="font-medium text-[#45465C]">{target.item.categoryLabel}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#85869F] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ระยะเวลาดำเนินงาน</span>
                </p>
                <p className="font-medium text-[#45465C]">{target.item.duration}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#85869F] flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ผู้รับผิดชอบ</span>
                </p>
                <p className="font-medium text-[#45465C]">{target.item.owner}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#85869F]">ผู้ประสานงาน</p>
                <p className="font-medium text-[#45465C]">{target.item.coordinator}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <h3 className="font-semibold text-[#45465C]">วัตถุประสงค์</h3>
                <p className="text-[#85869F] mt-1">{target.item.objective}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#45465C]">ขอบเขตและกลุ่มเป้าหมาย</h3>
                <p className="text-[#85869F] mt-1">
                  {target.item.scope} · กลุ่มเป้าหมาย: {target.item.targetGroup}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#ECEEF8]">
              <h3 className="font-semibold text-sm text-[#45465C]">
                ตัวอย่างลำดับขั้นตอนการทำงาน (Step-by-Step Preview)
              </h3>
              <div className="space-y-2">
                {target.item.steps.map((step, index) => (
                  <div key={step.id} className="space-y-2">
                    <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5B5091]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {renderNodeIcon(step.nodeType)}
                          <span>{NODE_TYPE_LABELS[step.nodeType]}</span>
                        </span>
                        <span className="tabular-nums text-[#85869F]">ขั้นที่ {step.order}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#45465C]">{step.title}</p>
                      <p className="text-xs sm:text-sm text-[#85869F]">{step.summary}</p>
                    </div>
                    {index < target.item.steps.length - 1 && (
                      <div className="flex justify-center text-[#A69BD8]" aria-hidden="true">
                        <ArrowDown className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EAF3FF]/60 border border-[#C8DDF8] text-sm space-y-1">
              <p className="font-semibold text-[#45465C]">แนวทางเมื่อเกิดปัญหา</p>
              <p className="text-[#45465C]/90">{target.item.troubleshooting}</p>
            </div>
          </div>
        )}

        {/* Document Preview */}
        {target.type === 'document' && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5091]">
              <span>{target.item.kind}</span>
              <span aria-hidden="true">·</span>
              <span>{target.item.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>รูปแบบไฟล์ {target.item.fileFormat}</span>
              <span aria-hidden="true">·</span>
              <span>{target.item.updatedAt}</span>
            </div>

            <p className="text-base text-[#45465C] leading-relaxed">{target.item.description}</p>

            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-[#5B5091] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[#45465C]">สถานะไฟล์เอกสารใน Phase 1</p>
                <p className="text-[#85869F]">
                  รายการนี้เป็นข้อมูลตัวอย่างเพื่อแสดงโครงสร้างคลังคู่มือและแบบฟอร์ม
                  ระบบอัปโหลดและดาวน์โหลดไฟล์จริงจะพัฒนาใน Phase 3 และเชื่อมต่อสิทธิ์ความปลอดภัยใน Phase 4–5
                </p>
              </div>
            </div>
          </div>
        )}

        {/* External System Preview */}
        {target.type === 'system' && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B5091]">
              <span>{target.item.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{target.item.statusLabel}</span>
            </div>

            <p className="text-base text-[#45465C] leading-relaxed">{target.item.description}</p>

            <div className="p-4 rounded-2xl bg-[#F1EDFF]/60 border border-[#D8CEFA] flex items-start gap-3">
              <Globe className="w-5 h-5 text-[#5B5091] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[#45465C]">ยังไม่มี URL ปลายทาง (ไม่มีการสร้าง URL สมมติ)</p>
                <p className="text-[#45465C]/85">
                  เพื่อความถูกต้องและปลอดภัยของข้อมูล ระบบจะเปิดให้ผู้ดูแลระบบ (Admin) เพิ่ม URL จริงของหน่วยงานในหลังบ้าน
                  โดยไม่สร้างลิงก์จำลองขึ้นมาใน Phase 1
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#ECEEF8] flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#85869F]">
            <ShieldCheck className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
            <span>ไม่มีข้อมูลส่วนบุคคลของผู้ป่วยในพื้นที่สาธารณะ</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-medium text-white pastel-cta-gradient hover:opacity-95 transition-opacity cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
