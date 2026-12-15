import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MASCOT_ASSETS } from '../../data/mockWorkspaceData';
import { MascotImage } from '../common/MascotImage';

export type WorkspaceSection = 'home' | 'categories' | 'manuals' | 'systems';

interface HeaderProps {
  systemIconSrc?: string;
  activeSection: WorkspaceSection;
  onNavigate: (section: WorkspaceSection) => void;
  onOpenAdminLogin: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceSection; label: string }> = [
  { id: 'home', label: 'หน้าแรก' },
  { id: 'categories', label: 'หมวดหมู่งาน' },
  { id: 'manuals', label: 'คู่มือ' },
  { id: 'systems', label: 'เว็บไซต์ที่เกี่ยวข้อง' },
];

export function Header({
  systemIconSrc,
  activeSection,
  onNavigate,
  onOpenAdminLogin,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (section: WorkspaceSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E3E5F3]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Brand Icon (Admin Login Entry) + Wordmark */}
        <div className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
          <button
            type="button"
            onClick={onOpenAdminLogin}
            aria-label="เข้าสู่ระบบผู้ดูแล (Admin Login)"
            title="เข้าสู่ระบบผู้ดูแล (Admin Login)"
            className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-xl hover:bg-[#F1EDFF]/70 active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#685DA8]"
          >
            <span className="w-8 h-8 inline-flex items-center justify-center">
              <MascotImage
                src={systemIconSrc || MASCOT_ASSETS.avatar}
                alt="ไอคอนระบบ AIYARINTHON WORK SPACE"
                animated
                variant="avatar"
                className="w-full h-full object-contain"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="inline-flex items-baseline gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#685DA8] rounded-md"
          >
            <span className="font-heading text-lg sm:text-xl font-bold tracking-tight text-[#45465C]">
              AIYARINTHON
            </span>
            <span className="font-sans text-xs sm:text-sm font-light tracking-[0.14em] text-[#85869F]">
              WORK SPACE
            </span>
          </button>
        </div>

        {/* Concise single-line navigation links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#45465C]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[2px] after:bg-[#A69BD8] after:transition-transform after:duration-150 after:origin-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#685DA8] rounded-sm ${
                  isActive
                    ? 'text-[#5B5091] after:scale-x-100'
                    : 'text-[#45465C] hover:text-[#5B5091] after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border border-[#E3E5F3] bg-white text-[#45465C] hover:bg-[#F1EDFF] transition-colors cursor-pointer shrink-0"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E3E5F3] bg-white px-4 py-4">
          <nav aria-label="เมนูหลักบนมือถือ" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`min-h-[44px] flex items-center px-3 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#F1EDFF] text-[#5B5091]'
                      : 'text-[#45465C] hover:bg-[#F1EDFF] hover:text-[#5B5091]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
