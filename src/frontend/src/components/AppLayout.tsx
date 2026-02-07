import { Outlet } from '@tanstack/react-router';
import Header from './Header';
import Footer from './Footer';
import { useBootstrapCatalog } from '../hooks/useBootstrapCatalog';

export default function AppLayout() {
  // Automatically bootstrap catalog on app load (idempotent, works for anonymous users)
  useBootstrapCatalog();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
