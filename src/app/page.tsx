import VinterlysApp from '@/components/VinterlysApp';
import { getSessionUser } from '@/lib/jwt';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSessionUser();
  return <VinterlysApp initialUser={session ? { id: session.userId, name: session.name, email: session.email, role: session.role } : null} />;
}
