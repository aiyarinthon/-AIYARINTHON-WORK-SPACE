import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FolderKanban,
  FileText,
  GitBranch,
  Globe,
  Loader2,
  Lock,
  LogOut,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { MASCOT_ASSETS } from '../../data/mockWorkspaceData';
import {
  fetchAdminDashboard,
  fetchAdminStatus,
  loginAdminWithPasscode,
  setupAdminPasscode,
  type AdminDashboardSummary,
} from '../../services/adminAuthService';
import { MascotImage } from '../common/MascotImage';

interface AdminLoginEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  avatarMascotSrc: string;
  hasCustomMascot: boolean;
  onUploadCustomMascot: (dataUrl: string) => void;
  onResetCustomMascot: () => void;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
}

export function AdminLoginEntryModal({
  isOpen,
  onClose,
  avatarMascotSrc,
  hasCustomMascot,
  onUploadCustomMascot,
  onResetCustomMascot,
  adminToken,
  onSetAdminToken,
}: AdminLoginEntryModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [checkingStatus, setCheckingStatus] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<AdminDashboardSummary | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setPassword('');
      setConfirmPassword('');
      setErrorMsg(null);
      return;
    }

    let active = true;
    const init = async () => {
      setCheckingStatus(true);
      setErrorMsg(null);
      try {
        if (adminToken) {
          const summary = await fetchAdminDashboard(adminToken);
          if (active) {
            setDashboardData(summary);
            setNeedsSetup(false);
          }
          return;
        }
        const status = await fetchAdminStatus();
        if (active) {
          setNeedsSetup(status.needsSetup);
          setDashboardData(null);
        }
      } catch (err: unknown) {
        if (active) {
          onSetAdminToken(null);
          setDashboardData(null);
          try {
            const status = await fetchAdminStatus();
            if (active) setNeedsSetup(status.needsSetup);
          } catch (statusErr: unknown) {
            if (active) {
              setErrorMsg(
                statusErr instanceof Error
                  ? statusErr.message
                  : err instanceof Error
                  ? err.message
                  : 'ไม่สามารถเชื่อมต่อระบบเข้าสู่ระบบได้ในขณะนี้'
              );
            }
          }
        }
      } finally {
        if (active) setCheckingStatus(false);
      }
    };
    init();

    return () => {
      active = false;
    };
  }, [isOpen, adminToken, onSetAdminToken]);

  if (!isOpen) return null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadCustomMascot(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setErrorMsg('กรุณากรอกรหัสผ่าน');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const auth = await loginAdminWithPasscode(password);
      onSetAdminToken(auth.token);
      const summary = await fetchAdminDashboard(auth.token);
      setDashboardData(summary);
      setPassword('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'รหัสผ่านไม่ถูกต้อง');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 4) {
      setErrorMsg('กรุณากำหนดรหัสผ่านอย่างน้อย 4 ตัวอักษร');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const auth = await setupAdminPasscode(password);
      onSetAdminToken(auth.token);
      const summary = await fetchAdminDashboard(auth.token);
      setDashboardData(summary);
      setNeedsSetup(false);
      setPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถตั้งค่ารหัสผ่านได้');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    onSetAdminToken(null);
    setDashboardData(null);
    setPassword('');
    setConfirmPassword('');
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F3044]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="พื้นที่ผู้ดูแลระบบ AIYARINTHON WORK SPACE"
    >
      <div
        className="w-full max-w-md rounded-[26px] bg-white border border-[#DCE3F5] soft-card-shadow p-6 sm:p-7 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 shrink-0">
              <MascotImage
                src={avatarMascotSrc || MASCOT_ASSETS.avatar}
                alt="ภาพต้อนรับ Admin AIYARINTHON"
                animated
                variant="avatar"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-medium text-[#5B5091]">
                {dashboardData ? 'Admin Workspace · Logged In' : 'Admin Workspace Entry'}
              </p>
              <h2 className="font-heading text-xl font-bold text-[#45465C]">
                {dashboardData
                  ? 'สวัสดีค่ะ ตังเม'
                  : needsSetup
                  ? 'ตั้งรหัสผ่านผู้ดูแลครั้งแรก'
                  : 'เข้าสู่ระบบผู้ดูแล'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง Admin Login"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-[#E3E5F3] flex items-center justify-center text-[#85869F] hover:text-[#45465C] hover:bg-[#F8F9FF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {checkingStatus ? (
          <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#85869F]">
            <Loader2 className="w-4 h-4 animate-spin text-[#5B5091]" aria-hidden="true" />
            <span>กำลังตรวจสอบสถานะระบบ...</span>
          </div>
        ) : dashboardData ? (
          /* Authenticated Admin Workspace Preview */
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#EAF3FF]/60 border border-[#C8DDF8] flex items-center gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-[#276749] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-semibold text-[#45465C]">{dashboardData.admin.name}</p>
                <p className="text-xs text-[#85869F]">
                  Admin ID: <span className="font-mono">{dashboardData.admin.id}</span> ·{' '}
                  {dashboardData.mode}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] space-y-1">
                <div className="flex items-center justify-between text-xs text-[#85869F]">
                  <span>หมวดหมู่งาน</span>
                  <FolderKanban className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                </div>
                <p className="font-heading text-xl font-bold text-[#45465C] tabular-nums">
                  {dashboardData.stats.categories}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] space-y-1">
                <div className="flex items-center justify-between text-xs text-[#85869F]">
                  <span>Workflows ตัวอย่าง</span>
                  <GitBranch className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                </div>
                <p className="font-heading text-xl font-bold text-[#45465C] tabular-nums">
                  {dashboardData.stats.workflows}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] space-y-1">
                <div className="flex items-center justify-between text-xs text-[#85869F]">
                  <span>เอกสารตัวอย่าง</span>
                  <FileText className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                </div>
                <p className="font-heading text-xl font-bold text-[#45465C] tabular-nums">
                  {dashboardData.stats.documents}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] space-y-1">
                <div className="flex items-center justify-between text-xs text-[#85869F]">
                  <span>ลิงก์ระบบงาน</span>
                  <Globe className="w-4 h-4 text-[#5B5091]" aria-hidden="true" />
                </div>
                <p className="font-heading text-xl font-bold text-[#45465C] tabular-nums">
                  {dashboardData.stats.systems}
                </p>
              </div>
            </div>

            {/* Optional Local Mascot Preview Upload */}
            <div className="pt-4 border-t border-[#ECEEF8] space-y-3">
              <p className="text-xs font-medium text-[#85869F]">
                เปลี่ยนภาพไอคอน Mascot (แสดงผลเฉพาะในเบราว์เซอร์นี้)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EAF3FF] border border-[#C8DDF8] text-xs font-medium text-[#3B669E] hover:bg-[#DCEBFF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>อัปโหลดภาพไอคอน</span>
                </button>

                {hasCustomMascot && (
                  <button
                    type="button"
                    onClick={onResetCustomMascot}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DCE3F5] text-xs font-medium text-[#45465C] hover:bg-[#F8F9FF] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ใช้ภาพไอคอนเริ่มต้น</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#ECEEF8]">
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3F5] text-sm font-medium text-[#45465C] hover:bg-[#F8F9FF] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>ออกจากระบบ</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-medium text-white pastel-cta-gradient hover:opacity-95 transition-opacity cursor-pointer"
              >
                เสร็จสิ้น
              </button>
            </div>
          </div>
        ) : needsSetup ? (
          /* First-Run Setup Form (when ADMIN_PASSCODE is not yet configured in Secrets) */
          <form onSubmit={handleSetupSubmit} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] text-xs sm:text-sm text-[#45465C]">
              กรุณากำหนดรหัสผ่านสำหรับบัญชีผู้ดูแล (<strong>tm15078</strong>)
              รหัสผ่านจะถูกปกปิดและเก็บรักษาเฉพาะฝั่งเซิร์ฟเวอร์ค่ะ
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="admin-setup-pass" className="block text-xs font-medium text-[#45465C]">
                  กำหนดรหัสผ่านใหม่
                </label>
                <input
                  id="admin-setup-pass"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่าน..."
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-[#D4D9EE] text-sm text-[#45465C] focus:outline-none focus:border-[#A69BD8]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-setup-confirm" className="block text-xs font-medium text-[#45465C]">
                  ยืนยันรหัสผ่านอีกครั้ง
                </label>
                <input
                  id="admin-setup-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านซ้ำอีกครั้ง..."
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-[#D4D9EE] text-sm text-[#45465C] focus:outline-none focus:border-[#A69BD8]"
                  required
                />
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs sm:text-sm text-[#9B2C2C]">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3F5] text-sm font-medium text-[#45465C] hover:bg-[#F8F9FF] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-medium text-white pastel-cta-gradient hover:opacity-95 transition-opacity inline-flex items-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4" aria-hidden="true" />
                )}
                <span>บันทึกรหัสผ่านและเข้าสู่ระบบ</span>
              </button>
            </div>
          </form>
        ) : (
          /* Standard Password Login Form (never shows password or hint to visitors) */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#E3E5F3] flex items-center justify-between text-xs text-[#85869F]">
              <span>บัญชีผู้ดูแลระบบ</span>
              <span className="font-mono font-semibold text-[#45465C]">tm15078</span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-login-pass" className="block text-xs font-medium text-[#45465C]">
                รหัสผ่านผู้ดูแลระบบ
              </label>
              <input
                id="admin-login-pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน..."
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F9FF] border border-[#D4D9EE] text-sm text-[#45465C] focus:outline-none focus:border-[#A69BD8]"
                required
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs sm:text-sm text-[#9B2C2C]">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3F5] text-sm font-medium text-[#45465C] hover:bg-[#F8F9FF] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-medium text-white pastel-cta-gradient hover:opacity-95 transition-opacity inline-flex items-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4" aria-hidden="true" />
                )}
                <span>เข้าสู่ระบบ</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
