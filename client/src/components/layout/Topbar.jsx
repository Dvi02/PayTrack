import { useEffect, useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  X,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Topbar({ title = 'Overview' }) {
  const [user, setUser] = useState({
    name: '',
    businessName: ''
  });

  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const navigate = useNavigate();

  // Fetch User Profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/auth/profile');
        setUser(response.data.user);
      } catch (error) {
        console.error('Unable to fetch user profile:', error);
      }
    };

    fetchProfile();
  }, []);

  // Fetch Notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      setNotificationLoading(true);

      try {
        const response = await api.get('/reminders');

        const pendingReminders = (response.data.reminders || [])
          .filter((reminder) => reminder.status === 'Pending')
          .sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          );

        setNotifications(pendingReminders);
      } catch (error) {
        console.error('Unable to fetch notifications:', error);
      } finally {
        setNotificationLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  // Search Customers, Invoices and Payments
  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!search.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);

      try {
        const [
          customersResponse,
          invoicesResponse,
          paymentsResponse
        ] = await Promise.all([
          api.get('/customers'),
          api.get('/invoices'),
          api.get('/payments')
        ]);

        const query = search.toLowerCase();

        // Search Customers
        const customers = (customersResponse.data.customers || [])
          .filter((customer) =>
            [
              customer.name,
              customer.email,
              customer.phone,
              customer.businessName
            ].some((value) =>
              String(value || '').toLowerCase().includes(query)
            )
          )
          .map((customer) => ({
            id: customer._id,
            name: customer.name,
            type: 'Customer',
            path: `/customers/${customer._id}`
          }));

        // Search Invoices
        const invoices = (invoicesResponse.data.invoices || [])
          .filter((invoice) =>
            [
              invoice.invoiceNumber,
              invoice.customer?.name,
              invoice.status
            ].some((value) =>
              String(value || '').toLowerCase().includes(query)
            )
          )
          .map((invoice) => ({
            id: invoice._id,
            name: invoice.invoiceNumber,
            type: 'Invoice',
            path: `/invoices/${invoice._id}`
          }));

        // Search Payments
        const payments = (paymentsResponse.data.payments || [])
          .filter((payment) =>
            [
              payment.transactionId,
              payment.customer?.name,
              payment.paymentMethod
            ].some((value) =>
              String(value || '').toLowerCase().includes(query)
            )
          )
          .map((payment) => ({
            id: payment._id,
            name: payment.transactionId || `₹${payment.amount}`,
            type: 'Payment',
            path: '/payments'
          }));

        setResults(
          [...customers, ...invoices, ...payments].slice(0, 8)
        );
      } catch (error) {
        console.error('Search failed:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchSearchResults, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Generate User Initials
  const initials = (user.name || 'PT')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Handle Search Result Click
  const handleResultClick = (path) => {
    navigate(path);
    setSearch('');
    setResults([]);
    setMobileSearchOpen(false);
  };

  // Handle Notification Click
  const handleNotificationClick = () => {
    setNotificationOpen(false);
    navigate('/reminders');
  };

  // Search Results Component
  const SearchResults = () => {
    if (!search.trim()) return null;

    return (
      <div className="absolute right-0 top-14 z-50 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-white shadow-xl">

        <div className="border-b border-border px-4 py-3">
          <p className="text-xs font-semibold text-slate-500">
            SEARCH RESULTS
          </p>
        </div>

        {loading ? (
          <p className="p-4 text-sm text-slate-500">
            Searching...
          </p>
        ) : results.length > 0 ? (
          <div className="max-h-80 overflow-y-auto">
            {results.map((result) => (
              <button
                key={`${result.type}-${result.id}`}
                onClick={() => handleResultClick(result.path)}
                className="flex w-full items-center justify-between gap-3 border-b border-border px-4 py-3 text-left transition hover:bg-background"
              >
                <span className="truncate text-sm font-medium text-primary">
                  {result.name}
                </span>

                <span className="shrink-0 rounded-md bg-secondary-container px-2 py-1 text-xs text-secondary">
                  {result.type}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="p-4 text-sm text-slate-500">
            No matching results found.
          </p>
        )}
      </div>
    );
  };

  return (
    <header className="relative z-30 flex min-h-20 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-white px-4 py-3 sm:px-6 md:h-20 md:flex-nowrap md:px-8 md:py-0">

      {/* Page Title */}
      <div className="min-w-0">
        <p className="text-[11px] text-slate-400 sm:text-xs">
          PayTrack / <span className="text-primary">{title}</span>
        </p>

        <h2 className="mt-1 truncate text-lg font-bold text-primary sm:text-xl">
          {title}
        </h2>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4 md:gap-6">

        {/* Desktop Search */}
        <div className="relative hidden md:block">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers, invoices..."
            className="w-56 rounded-lg border border-border bg-background py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-secondary lg:w-72"
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
            >
              <X size={16} />
            </button>
          )}

          <SearchResults />
        </div>

        {/* Mobile Search Button */}
        <button
          onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-surface-low md:hidden"
          aria-label="Toggle search"
        >
          {mobileSearchOpen ? (
            <X size={21} />
          ) : (
            <Search size={21} />
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotificationOpen(!notificationOpen)}
            className="relative rounded-lg p-2 text-slate-500 transition hover:bg-surface-low"
            aria-label="Notifications"
          >
            <Bell size={21} />

            {notifications.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {notificationOpen && (
            <div className="absolute right-0 top-14 z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-white shadow-xl">

              {/* Notification Header */}
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <div>
                  <h3 className="font-semibold text-primary">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {notifications.length} pending reminders
                  </p>
                </div>

                <button
                  onClick={() => setNotificationOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-surface-low"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Notification List */}
              <div className="max-h-80 overflow-y-auto">
                {notificationLoading ? (
                  <p className="p-6 text-center text-sm text-slate-500">
                    Loading notifications...
                  </p>
                ) : notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      onClick={handleNotificationClick}
                      className="flex w-full gap-3 border-b border-border px-5 py-4 text-left transition hover:bg-background"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warning-bg text-warning">
                        <Clock size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-primary">
                          Payment Reminder
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {notification.customer?.name || 'Customer'}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Invoice: {notification.invoice?.invoiceNumber || 'N/A'}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                          {notification.message || 'Pending payment reminder'}
                        </p>

                        <p className="mt-2 text-[11px] text-secondary">
                          {notification.reminderType || 'Manual'} Reminder
                        </p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-5 py-10 text-center">
                    <Bell
                      size={30}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-primary">
                      No new notifications
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      You're all caught up!
                    </p>
                  </div>
                )}
              </div>

              {/* Notification Footer */}
              <button
                onClick={handleNotificationClick}
                className="flex w-full items-center justify-center gap-2 border-t border-border px-4 py-3 text-sm font-semibold text-secondary transition hover:bg-background"
              >
                View All Reminders
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container text-sm font-semibold text-secondary sm:h-10 sm:w-10">
            {initials}
          </div>

          <div className="hidden text-left lg:block">
            <p className="max-w-32 truncate text-sm font-semibold text-primary">
              {user.name || 'Loading...'}
            </p>

            <p className="max-w-32 truncate text-xs text-slate-400">
              {user.businessName || 'Business Account'}
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-slate-400 sm:block"
          />
        </div>
      </div>

      {/* Mobile Search Input */}
      {mobileSearchOpen && (
        <div className="relative order-3 w-full md:hidden">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers, invoices, payments..."
            className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-10 text-sm outline-none transition focus:border-secondary"
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
            >
              <X size={16} />
            </button>
          )}

          <SearchResults />
        </div>
      )}
    </header>
  );
}

export default Topbar;