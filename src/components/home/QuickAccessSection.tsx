import {
  ArrowUpRight,
  BarChart3,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { SAMPLE_QUICK_ACCESS_SYSTEMS } from '../../data/mockWorkspaceData';
import type { QuickAccessSystemItem } from '../../types/workspace';

interface QuickAccessSectionProps {
  onSelectSystem: (system: QuickAccessSystemItem) => void;
}

function renderSystemIcon(iconKey: QuickAccessSystemItem['iconKey']) {
  const cls = 'w-5 h-5 text-[#5B5091]';
  switch (iconKey) {
    case 'shield':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'bar-chart':
      return <BarChart3 className={cls} aria-hidden="true" />;
    case 'file-spreadsheet':
      return <FileSpreadsheet className={cls} aria-hidden="true" />;
    case 'heart':
      return <HeartHandshake className={cls} aria-hidden="true" />;
    case 'clipboard':
      return <ClipboardCheck className={cls} aria-hidden="true" />;
    case 'database':
      return <Database className={cls} aria-hidden="true" />;
  }
}

export function QuickAccessSection({ onSelectSystem }: QuickAccessSectionProps) {
  return (
    <section
      id="quick-access"
      className="py-14 sm:py-16 bg-white border-y border-[#E3E5F3]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#5B5091]">
              Quick Access · ช่องทางลัดสู่ระบบงานประจำวัน
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#45465C] text-balance">
              เว็บไซต์และระบบที่ใช้งานบ่อย
            </h2>
            <p className="text-sm sm:text-base text-[#85869F]">
              ส่วนรวมลิงก์ระบบภายนอก เช่น Google Sheets, Google Forms, Looker Studio และระบบรายงานข้อมูล
              (ตัวอย่างโครงสร้าง Phase 1 — แอดมินจะเป็นผู้เพิ่ม URL จริงผ่านระบบหลังบ้านโดยไม่สร้าง URL สมมติ)
            </p>
          </div>
          <p className="text-xs text-[#85869F] whitespace-nowrap">
            ตัวอย่างช่องทางระบบ · รอเชื่อมต่อ URL จริง
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SAMPLE_QUICK_ACCESS_SYSTEMS.map((system) => (
            <button
              key={system.id}
              type="button"
              onClick={() => onSelectSystem(system)}
              className="text-left flex flex-col justify-between rounded-[20px] bg-[#F8F9FF] border border-[#E3E5F3] p-5 hover:bg-[#F1EDFF]/60 hover:border-[#C7B9EA] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#685DA8]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#DCE3F5] flex items-center justify-center shrink-0">
                    {renderSystemIcon(system.iconKey)}
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#85869F]" aria-hidden="true" />
                </div>

                <h3 className="font-heading text-base font-bold text-[#45465C]">
                  {system.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#85869F] leading-relaxed">
                  {system.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E3E5F3] text-xs text-[#5B5091] font-medium">
                {system.categoryLabel} · ยังไม่กำหนด URL จริง
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
