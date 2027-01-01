import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/jwt';
import StaffDashboardClient from '@/components/StaffDashboardClient';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const session = await getSessionUser();
  if (!session || (session.role !== 'staff' && session.role !== 'admin')) {
    redirect('/');
  }

  return (
    <StaffDashboardClient
      currentUser={{
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role
      }}
    />
  );
}
