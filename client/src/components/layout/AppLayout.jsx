import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function AppLayout() {
  const location = useLocation();

  const pageTitles = {
    '/dashboard': 'Overview',
    '/customers': 'Customers',
    '/invoices': 'Invoices',
    '/payments': 'Payments',
    '/reminders': 'Reminders',
    '/reports': 'Reports & Analytics',
    '/settings': 'Settings',
    '/profile': 'My Profile',
  };

  const title = pageTitles[location.pathname] || 'Overview';

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden pt-16 md:pt-0">

        <Topbar title={title} />

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default AppLayout;