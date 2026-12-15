import { MASCOT_ASSETS } from '../../data/mockWorkspaceData';
import { MascotImage } from '../common/MascotImage';
import type { WorkspaceSection } from './Header';

interface FooterProps {
  systemIconSrc?: string;
  onNavigate: (section: WorkspaceSection) => void;
  onOpenAdminLogin: () => void;
}

export function Footer({ systemIconSrc, onNavigate, onOpenAdminLogin }: FooterProps) {
  const handleNav = (section: WorkspaceSection) => {
    onNavigate(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-[#E3E5F3]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="inline-flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAdminLogin}
              aria-label="เข้าสู่ระบบผู้ดูแล (Admin Login)"
              title="เข้าสู่ระบบผู้ดูแล (Admin Login)"
              className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-xl hover:bg-[#F1EDFF]/70 active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#685DA8]"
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
            <div className="space-y-0.5">
              <div className="inline-flex items-baseline gap-1.5">
                <span className="font-heading text-base font-bold tracking-tight text-[#45465C]">
                  AIYARINTHON
                </span>
                <span className="font-sans text-xs font-light tracking-[0.14em] text-[#85869F]">
                  WORK SPACE
                </span>
              </div>
              <p className="text-xs text-[#85869F]">
                Created with care by AIYARINTHON · งานเดินต่อได้ แม้ในวันที่ตังนอนอยู่บ้าน
              </p>
            </div>
          </div>

          <nav
            aria-label="ลิงก์ท้ายเว็บไซต์"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#45465C]"
          >
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="hover:text-[#5B5091] transition-colors whitespace-nowrap cursor-pointer"
            >
              หน้าแรก
            </button>
            <button
              type="button"
              onClick={() => handleNav('categories')}
              className="hover:text-[#5B5091] transition-colors whitespace-nowrap cursor-pointer"
            >
              หมวดหมู่งาน
            </button>
            <button
              type="button"
              onClick={() => handleNav('manuals')}
              className="hover:text-[#5B5091] transition-colors whitespace-nowrap cursor-pointer"
            >
              คู่มือ
            </button>
            <button
              type="button"
              onClick={() => handleNav('systems')}
              className="hover:text-[#5B5091] transition-colors whitespace-nowrap cursor-pointer"
            >
              เว็บไซต์ที่เกี่ยวข้อง
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
