import { redirect } from 'next/navigation';
import { getAuthToken } from '../../../lib/auth-cookie';
import AdminNav from '../../../components/AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const token = await getAuthToken();
  if (!token) redirect('/admin/login');

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8">
      <AdminNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
