import { Outlet } from 'react-router-dom';
import Header from '../../shared/components/Header';
import Footer from '../../components/Footer';

export const GuestLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
