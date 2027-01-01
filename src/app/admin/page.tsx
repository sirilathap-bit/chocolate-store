import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/jwt';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getSessionUser();
  if (!session || session.role !== 'admin') {
    redirect('/');
  }

  return (
    <AdminDashboardClient
      currentUser={{
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role
      }}
    />
  );
}
