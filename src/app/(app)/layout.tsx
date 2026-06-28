import Navbar from '@/components/Navbar';
import ProfileSync from '@/components/ProfileSync';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileSync>
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, minHeight: 'calc(100vh - 64px)' }}>
        {children}
      </main>
    </ProfileSync>
  );
}
