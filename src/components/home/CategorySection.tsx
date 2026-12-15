import {
  Activity,
  ArrowRight,
  BookHeart,
  HeartHandshake,
  Laptop,
  ShieldAlert,
  Syringe,
} from 'lucide-react';
import { CATEGORIES } from '../../data/mockWorkspaceData';
import type { CategoryItem, CategoryKey } from '../../types/workspace';

interface CategorySectionProps {
  onSelectCategory: (category: CategoryItem) => void;
}

function renderCategoryIcon(id: CategoryKey, color: string) {
  const props = { className: 'w-5 h-5', style: { color }, 'aria-hidden': true as const };
  switch (id) {
    case 'epidemiology':
      return <Activity {...props} />;
    case 'disease-control':
      return <ShieldAlert {...props} />;
    case 'immunization':
      return <Syringe {...props} />;
    case 'health-literacy':
      return <BookHeart {...props} />;
    case 'ubu-volunteer':
      return <HeartHandshake {...props} />;
    case 'digital-tools':
      return <Laptop {...props} />;
  }
}

export function CategorySection({ onSelectCategory }: CategorySectionProps) {
  return (
    <section id="categories" className="py-14 sm:py-16 bg-[#F8F9FF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#5B5091]">
              โครงสร้างองค์ความรู้หลัก · 6 หมวดหมู่งานสาธารณสุข
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#45465C] text-balance">
              หมวดหมู่งานทั้งหมด
            </h2>
            <p className="text-sm sm:text-base text-[#85869F]">
              เลือกดูขั้นตอนการทำงาน คู่มือ และเอกสารอ้างอิงแยกตามภารกิจหลักของนักวิชาการสาธารณสุข
            </p>
          </div>
          <p className="text-xs text-[#85869F] whitespace-nowrap">
            ตัวอย่างโครงสร้างข้อมูล · Phase 1
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((category) => (
            <article
              key={category.id}
              style={{
                backgroundColor: category.cardTint,
                borderColor: category.accentBorder,
              }}
              className="group flex flex-col justify-between rounded-[22px] border soft-card-shadow p-6 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="space-y-4">
                <div className="flex flex-col items-center text-center space-y-3">
                  <span className="text-xs font-medium text-[#85869F] tabular-nums">
                    0{category.order} · ตัวอย่าง {category.sampleItemCount} รายการ
                  </span>

                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: category.accentBg,
                      borderColor: category.accentBorder,
                    }}
                  >
                    {renderCategoryIcon(category.id, category.accentIconColor)}
                  </div>

                  <div className="space-y-1">
                    <h3
                      className="font-heading text-xl font-bold"
                      style={{ color: category.accentIconColor }}
                    >
                      {category.titleTh}
                    </h3>
                    <p className="text-xs font-medium text-[#85869F]">{category.titleEn}</p>
                  </div>

                  <p className="text-sm text-[#45465C]/85">{category.shortDesc}</p>
                </div>

                <ul
                  className="pt-3 border-t space-y-1.5 text-sm text-[#45465C]"
                  style={{ borderColor: category.accentBorder }}
                >
                  {category.topics.map((topic) => (
                    <li key={topic} className="flex items-baseline gap-2">
                      <span
                        className="font-bold"
                        style={{ color: category.accentIconColor }}
                        aria-hidden="true"
                      >
                        ·
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="mt-6 pt-4 border-t"
                style={{ borderColor: category.accentBorder }}
              >
                <button
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: category.accentBorder,
                    color: category.accentIconColor,
                  }}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl border text-sm font-medium hover:opacity-90 transition-opacity duration-150 inline-flex items-center justify-between cursor-pointer"
                >
                  <span>เปิดดูรายการตัวอย่างในหมวดนี้</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
