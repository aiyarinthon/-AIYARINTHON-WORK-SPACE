import { ArrowRight, FileText, GitBranch } from 'lucide-react';
import { MASCOT_ASSETS, SAMPLE_RECENTLY_UPDATED } from '../../data/mockWorkspaceData';
import type { RecentlyUpdatedItem } from '../../types/workspace';
import { MascotImage } from '../common/MascotImage';

interface RecentlyUpdatedSectionProps {
  avatarMascotSrc: string;
  onSelectRecentItem: (item: RecentlyUpdatedItem) => void;
}

export function RecentlyUpdatedSection({
  avatarMascotSrc,
  onSelectRecentItem,
}: RecentlyUpdatedSectionProps) {
  return (
    <section id="recently-updated" className="py-14 sm:py-16 bg-[#F8F9FF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#5B5091]">
              Recently Updated · ข้อมูลตัวอย่างสำหรับแสดงผล Phase 1
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#45465C] text-balance">
              คู่มือและขั้นตอนที่ปรับปรุงล่าสุด
            </h2>
            <p className="text-sm sm:text-base text-[#85869F]">
              ติดตามรายการขั้นตอนการทำงานและเอกสารตัวอย่างที่มีการอัปเดตล่าสุด เพื่อให้ผู้ปฏิบัติงานแทนใช้เวอร์ชันปัจจุบันเสมอ
            </p>
          </div>
          <p className="text-xs text-[#85869F] whitespace-nowrap">
            ตัวอย่างรายการล่าสุด · 4 รายการ
          </p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#E3E5F3] soft-card-shadow divide-y divide-[#ECEEF8]">
          {SAMPLE_RECENTLY_UPDATED.map((item) => {
            const isWorkflow = item.itemType === 'workflow';
            return (
              <article
                key={item.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#EAF3FF] border border-[#C8DDF8] flex items-center justify-center shrink-0 mt-0.5">
                    {isWorkflow ? (
                      <GitBranch className="w-5 h-5 text-[#3B669E]" aria-hidden="true" />
                    ) : (
                      <FileText className="w-5 h-5 text-[#5D4F9C]" aria-hidden="true" />
                    )}
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#85869F]">
                      <span className="font-medium text-[#5B5091]">
                        {isWorkflow ? 'Workflow ตัวอย่าง' : 'เอกสาร/แบบฟอร์มตัวอย่าง'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">อัปเดต {item.updatedAt}</span>
                    </div>

                    <h3 className="font-heading text-base sm:text-lg font-bold text-[#45465C]">
                      {item.title}
                    </h3>

                    <p className="text-sm text-[#85869F]">{item.summary}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#ECEEF8] shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 shrink-0">
                      <MascotImage
                        src={avatarMascotSrc || MASCOT_ASSETS.avatar}
                        alt={item.updatedBy}
                        animated
                        variant="avatar"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-xs text-[#85869F] whitespace-nowrap">
                      {item.updatedBy}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectRecentItem(item)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F8F9FF] border border-[#DCE3F5] text-xs sm:text-sm font-medium text-[#45465C] hover:bg-[#F1EDFF] hover:border-[#C7B9EA] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>เปิดดูตัวอย่าง</span>
                    <ArrowRight className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
