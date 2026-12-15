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

export async function fetchAdminStatus(): Promise<AdminStatusResponse> {
  const res = await fetch('/api/admin/status');
  if (!res.ok) {
    throw new Error('ไม่สามารถตรวจสอบสถานะผู้ดูแลระบบได้');
  }
  return (await res.json()) as AdminStatusResponse;
}

export async function setupAdminPasscode(password: string): Promise<AdminAuthSuccess> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = (await res.json()) as Partial<AdminAuthSuccess> & { error?: string };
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
  const data = (await res.json()) as Partial<AdminAuthSuccess> & { error?: string };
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
  const data = (await res.json()) as Partial<AdminDashboardSummary> & { error?: string };
  if (!res.ok || !data.stats || !data.admin) {
    throw new Error(data.error || 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
  }
  return data as AdminDashboardSummary;
}
