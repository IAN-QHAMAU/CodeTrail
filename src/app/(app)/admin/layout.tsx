import { requireAdmin } from '@/lib/auth';
import { AdminTabs } from '@/components/admin/tabs';

export const metadata = { title: 'Admin' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-deep">Admin</p>
      <AdminTabs />
      {children}
    </div>
  );
}
