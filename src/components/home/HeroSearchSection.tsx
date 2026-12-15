import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FolderKanban,
  GitBranch,
  Globe,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { MASCOT_ASSETS, SUGGESTED_SEARCH_QUERIES } from '../../data/mockWorkspaceData';
import {
  askAiAssistant,
  type AiAssistantResolvedResult,
} from '../../services/aiAssistantService';
import { countSearchResults } from '../../services/searchService';
import type {
  CategoryItem,
  DocumentResourceItem,
  QuickAccessSystemItem,
  SearchResultGroups,
  WorkflowItem,
} from '../../types/workspace';
import { MascotImage } from '../common/MascotImage';

interface HeroSearchSectionProps {
  avatarMascotSrc: string;
  query: string;
  onQueryChange: (value: string) => void;
  searchResults: SearchResultGroups;
  onSelectWorkflow: (wf: WorkflowItem) => void;
  onSelectDocument: (doc: DocumentResourceItem) => void;
  onSelectSystem: (sys: QuickAccessSystemItem) => void;
  onSelectCategory: (cat: CategoryItem) => void;
}

export function HeroSearchSection({
  avatarMascotSrc,
  query,
  onQueryChange,
  searchResults,
  onSelectWorkflow,
  onSelectDocument,
  onSelectSystem,
  onSelectCategory,
}: HeroSearchSectionProps) {
  const trimmedQuery = query.trim();
  const hasSearched = trimmedQuery.length > 0;
  const totalCount = countSearchResults(searchResults);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiAssistantResolvedResult | null>(null);
  const [lastAiQuery, setLastAiQuery] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!trimmedQuery) {
      abortRef.current?.abort();
      setAiLoading(false);
      setAiError(null);
      setAiResult(null);
      setLastAiQuery('');
    }
  }, [trimmedQuery]);

  const runAiAssistant = async (targetQuery: string) => {
    const clean = targetQuery.trim();
    if (!clean) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAiLoading(true);
    setAiError(null);
    setLastAiQuery(clean);

    try {
      const result = await askAiAssistant(clean, controller.signal);
      setAiResult(result);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setAiResult(null);
      setAiError(
        err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อผู้ช่วย AI ได้ในขณะนี้'
      );
    } finally {
      if (!controller.signal.aborted) {
        setAiLoading(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedQuery) return;
    runAiAssistant(trimmedQuery);
    const target = document.getElementById('search-results-panel');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    onQueryChange('');
    setAiResult(null);
    setAiError(null);
    setLastAiQuery('');
  };

  return (
    <section
      id="home"
      className="pastel-hero-surface flex-1 flex flex-col justify-center py-14 sm:py-20"
    >
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-7 text-center">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm font-medium text-[#5B5091]">
              งานเดินต่อได้ แม้ในวันที่ตังนอนอยู่บ้าน
            </p>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.28] text-[#45465C] text-balance">
              สวัสดีค่ะ ฉันคือ AIYARINTHON
            </h1>

            <p className="text-lg sm:text-xl font-semibold text-[#5B5091] text-balance">
              อยากถามอะไรตังมั้ยคะ?
            </p>
          </div>

          {/* Search & AI Assistant Input */}
          <form onSubmit={handleSubmit} role="search" aria-label="ค้นหาองค์ความรู้หรือถามผู้ช่วย AI">
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5 p-2 rounded-2xl bg-white border border-[#D4D9EE] soft-card-shadow focus-within:border-[#A69BD8] transition-colors text-left">
              <div className="flex items-center flex-1 gap-3 px-3 min-h-[48px]">
                <Search className="w-5 h-5 text-[#85869F] shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="พิมพ์คำค้น ขั้นตอน เอกสาร หรือถามปัญหาที่ต้องการแก้ไข..."
                  aria-label="ค้นหาขั้นตอนการทำงาน คู่มือ เอกสาร หรือถามผู้ช่วย AI"
                  className="w-full bg-transparent text-sm sm:text-base text-[#45465C] placeholder:text-[#85869F] focus:outline-none"
                />
                {hasSearched && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="ล้างคำค้นหา"
                    className="p-1.5 rounded-lg text-[#85869F] hover:text-[#45465C] hover:bg-[#F1EDFF] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={aiLoading}
                className="min-h-[48px] px-5 py-2.5 rounded-xl text-sm sm:text-base font-medium text-white pastel-cta-gradient hover:opacity-95 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#685DA8]"
              >
                {aiLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                <span>ค้นหาและถาม AI</span>
              </button>
            </div>
          </form>

          {/* Suggested Search Queries */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#85869F]">
              ตัวอย่างคำค้นหายอดนิยม (คลิกเพื่อค้นหาหรือให้ผู้ช่วย AI แนะนำขั้นตอน):
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SUGGESTED_SEARCH_QUERIES.map((suggestion) => {
                const isActive = query.trim() === suggestion;
                return (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      onQueryChange(suggestion);
                      runAiAssistant(suggestion);
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#F1EDFF] border-[#A69BD8] text-[#45465C]'
                        : 'bg-white border-[#E1E5F4] text-[#45465C] hover:bg-[#EAF3FF] hover:border-[#A9C9ED]'
                    }`}
                  >
                    {suggestion}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Grouped Live Search Results + AI Assistant Panel */}
        {hasSearched && (
          <div
            id="search-results-panel"
            aria-live="polite"
            className="mt-10 rounded-[24px] bg-white border border-[#DCE3F5] soft-card-shadow p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#ECEEF8]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 shrink-0">
                  <MascotImage
                    src={avatarMascotSrc || MASCOT_ASSETS.avatar}
                    alt="ไอคอนผู้ช่วยค้นหา AIYARINTHON"
                    animated
                    variant="avatar"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#45465C]">
                    ผลการค้นหาสำหรับ “{trimmedQuery}”
                  </h2>
                  <p className="text-xs sm:text-sm text-[#85869F] tabular-nums">
                    พบที่ตรงหรือใกล้เคียง {totalCount} รายการจากคลังตัวอย่าง · รองรับคำพิมพ์ผิด/ไม่ครบถ้วน
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                {lastAiQuery !== trimmedQuery && !aiLoading && (
                  <button
                    type="button"
                    onClick={() => runAiAssistant(trimmedQuery)}
                    className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-white pastel-cta-gradient hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ให้ผู้ช่วย AI วิเคราะห์คำถามนี้</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DCE3F5] text-xs sm:text-sm font-medium text-[#45465C] hover:bg-[#F8F9FF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  ปิดผลการค้นหา
                </button>
              </div>
            </div>

            {/* AI Assistant Answer Box */}
            {(aiLoading || aiError || aiResult) && (
              <div className="rounded-2xl bg-[#F8F9FF] border border-[#DCE3F5] p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#5B5091]">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ผู้ช่วยตังเม (AI ช่วยค้นหางานและแก้ปัญหา)</span>
                </div>

                {aiLoading && (
                  <div className="space-y-2 py-1">
                    <div className="flex items-center gap-2 text-sm text-[#85869F]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#5B5091]" aria-hidden="true" />
                      <span>กำลังวิเคราะห์คำถามและค้นหาขั้นตอนหรือเอกสารที่เกี่ยวข้อง...</span>
                    </div>
                  </div>
                )}

                {aiError && !aiLoading && (
                  <p className="text-sm text-[#9B2C2C]">{aiError}</p>
                )}

                {aiResult && !aiLoading && (
                  <div className="space-y-4">
                    <p className="text-sm sm:text-base text-[#45465C] leading-relaxed">
                      {aiResult.answer}
                    </p>

                    {aiResult.actionSteps.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[#E3E5F3]">
                        <p className="text-xs font-semibold text-[#5B5091]">
                          แนวทางดำเนินการเบื้องต้น:
                        </p>
                        <ul className="space-y-1 text-sm text-[#45465C]">
                          {aiResult.actionSteps.map((step, i) => (
                            <li key={i} className="flex items-baseline gap-2">
                              <span className="text-xs font-semibold text-[#5B5091] tabular-nums">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(aiResult.workflows.length > 0 ||
                      aiResult.documents.length > 0 ||
                      aiResult.systems.length > 0 ||
                      aiResult.categories.length > 0) && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E3E5F3]">
                        {aiResult.workflows.map((wf) => (
                          <button
                            key={wf.id}
                            type="button"
                            onClick={() => onSelectWorkflow(wf)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#EAF3FF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <GitBranch className="w-3.5 h-3.5 text-[#5B5091]" aria-hidden="true" />
                            <span>{wf.title}</span>
                          </button>
                        ))}
                        {aiResult.documents.map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => onSelectDocument(doc)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#5B5091]" aria-hidden="true" />
                            <span>{doc.title}</span>
                          </button>
                        ))}
                        {aiResult.systems.map((sys) => (
                          <button
                            key={sys.id}
                            type="button"
                            onClick={() => onSelectSystem(sys)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#EAF3FF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Globe className="w-3.5 h-3.5 text-[#5B5091]" aria-hidden="true" />
                            <span>{sys.name}</span>
                          </button>
                        ))}
                        {aiResult.categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => onSelectCategory(cat)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <FolderKanban className="w-3.5 h-3.5 text-[#5B5091]" aria-hidden="true" />
                            <span>หมวด {cat.titleTh}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {totalCount === 0 && !aiResult && !aiLoading ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-base font-semibold text-[#45465C]">
                  ยังไม่พบรายการที่ตรงกับคำค้นหา “{trimmedQuery}” ในคลังตัวอย่าง
                </p>
                <p className="text-sm text-[#85869F] max-w-lg mx-auto">
                  กดปุ่ม “ค้นหาและถาม AI” เพื่อให้ผู้ช่วย AI ช่วยวิเคราะห์คำถามหรือแนะนำเอกสารและขั้นตอนที่ใกล้เคียงได้เลยค่ะ
                </p>
              </div>
            ) : totalCount > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Group 1: Workflows */}
                {searchResults.workflows.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#45465C]">
                      <GitBranch className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                      <span>1. Workflows ({searchResults.workflows.length})</span>
                    </div>
                    <div className="divide-y divide-[#ECEEF8] border border-[#ECEEF8] rounded-2xl bg-[#F8F9FF]">
                      {searchResults.workflows.map((wf) => (
                        <div key={wf.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold text-[#45465C]">{wf.title}</p>
                            <p className="text-xs text-[#85869F] line-clamp-2">{wf.objective}</p>
                            <p className="text-xs text-[#5B5091]">
                              {wf.categoryLabel} · {wf.updatedAt}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectWorkflow(wf)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            เปิดดูข้อมูล
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Group 2: Manuals & Documents */}
                {searchResults.documents.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#45465C]">
                      <BookOpen className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                      <span>2. Manuals &amp; Documents ({searchResults.documents.length})</span>
                    </div>
                    <div className="divide-y divide-[#ECEEF8] border border-[#ECEEF8] rounded-2xl bg-[#F8F9FF]">
                      {searchResults.documents.map((doc) => (
                        <div key={doc.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold text-[#45465C]">{doc.title}</p>
                            <p className="text-xs text-[#85869F] line-clamp-2">{doc.description}</p>
                            <p className="text-xs text-[#5B5091]">
                              {doc.kind} · {doc.categoryLabel} · {doc.fileFormat}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectDocument(doc)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            เปิดดูข้อมูล
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Group 3: External Systems */}
                {searchResults.systems.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#45465C]">
                      <Globe className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                      <span>3. External Systems ({searchResults.systems.length})</span>
                    </div>
                    <div className="divide-y divide-[#ECEEF8] border border-[#ECEEF8] rounded-2xl bg-[#F8F9FF]">
                      {searchResults.systems.map((sys) => (
                        <div key={sys.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold text-[#45465C]">{sys.name}</p>
                            <p className="text-xs text-[#85869F] line-clamp-2">{sys.description}</p>
                            <p className="text-xs text-[#5B5091]">
                              {sys.categoryLabel} · {sys.statusLabel}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectSystem(sys)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            เปิดดูข้อมูล
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Group 4: Related Categories */}
                {searchResults.categories.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#45465C]">
                      <FolderKanban className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                      <span>4. Related Categories ({searchResults.categories.length})</span>
                    </div>
                    <div className="divide-y divide-[#ECEEF8] border border-[#ECEEF8] rounded-2xl bg-[#F8F9FF]">
                      {searchResults.categories.map((cat) => (
                        <div key={cat.id} className="p-4 flex items-start justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold text-[#45465C]">
                              {cat.titleTh} ({cat.titleEn})
                            </p>
                            <p className="text-xs text-[#85869F] line-clamp-2">{cat.shortDesc}</p>
                            <p className="text-xs text-[#5B5091]">
                              {cat.topics.slice(0, 3).join(' · ')}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectCategory(cat)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F1EDFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>เปิดดู</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
