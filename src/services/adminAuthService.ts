export interface AdminProfile {
  id: string;
  name: string;
}

export interface AdminStatusResponse {
  needsSetup: boolean;
  configured: boolean;
}

export interface AdminAuthSuccess {
  token: string;
  expiresAt: number;
  admin: AdminProfile;
}

export interface AdminDashboardSummary {
  admin: AdminProfile;
  stats: {
    categories: number;
    workflows: number;
    documents: number;
    systems: number;
  };
  mode: string;
}

async function parseJsonSafely<T>(res: Response, fallbackError: string): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(fallbackError);
  }
}

export async function fetchAdminStatus(): Promise<AdminStatusResponse> {
  const res = await fetch('/api/admin/status');
  const data = await parseJsonSafely<Partial<AdminStatusResponse> & { error?: string }>(
    res,
    'เซิร์ฟเวอร์ตรวจสอบสิทธิ์ยังไม่พร้อมใช้งาน กรุณารีเฟรชหน้าหรือเปิดผ่าน Development URL ค่ะ'
  );
  if (!res.ok || typeof data.needsSetup !== 'boolean') {
    throw new Error(data.error || 'ไม่สามารถตรวจสอบสถานะผู้ดูแลระบบได้');
  }
  return data as AdminStatusResponse;
}

export async function setupAdminPasscode(password: string): Promise<AdminAuthSuccess> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJsonSafely<Partial<AdminAuthSuccess> & { error?: string }>(
    res,
    'ไม่สามารถเชื่อมต่อระบบตั้งรหัสผ่านได้ในขณะนี้'
  );
  if (!res.ok || !data.token || !data.admin) {
    throw new Error(data.error || 'ไม่สามารถตั้งค่ารหัสผ่านได้');
  }
  return data as AdminAuthSuccess;
}

export async function loginAdminWithPasscode(password: string): Promise<AdminAuthSuccess> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJsonSafely<Partial<AdminAuthSuccess> & { error?: string }>(
    res,
    'ไม่สามารถเชื่อมต่อระบบเข้าสู่ระบบได้ในขณะนี้ กรุณาลองใหม่อีกครั้งค่ะ'
  );
  if (!res.ok || !data.token || !data.admin) {
    throw new Error(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
  }
  return data as AdminAuthSuccess;
}

export async function fetchAdminDashboard(token: string): Promise<AdminDashboardSummary> {
  const res = await fetch('/api/admin/dashboard', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseJsonSafely<Partial<AdminDashboardSummary> & { error?: string }>(
    res,
    'ไม่สามารถโหลดข้อมูลผู้ดูแลระบบได้ในขณะนี้'
  );
  if (!res.ok || !data.stats || !data.admin) {
    throw new Error(data.error || 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
  }
  return data as AdminDashboardSummary;
}
