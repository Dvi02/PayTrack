import { useEffect, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';

import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
  ReceiptText,
  ChevronDown,
  HelpCircle,
  LogOut,
  User,
  Mail,
  Building2,
  Phone,
  X,
  Menu,
  MessageCircle,
  ChevronDown as ChevronIcon,
} from 'lucide-react';

import api from '../../services/api';

const navigation = [
  { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Customers', path: '/customers', icon: Users },
  { name: 'Invoices', path: '/invoices', icon: FileText },
  { name: 'Payments', path: '/payments', icon: CreditCard },
  { name: 'Reminders', path: '/reminders', icon: Bell },
  { name: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
];

const faqs = [
  {
    question: 'How do I add a new customer?',
    answer: 'Open Customers, click Add Customer, enter the customer details, and save.',
  },
  {
    question: 'How do I create an invoice?',
    answer: 'Open Invoices, click Create Invoice, select a customer, add invoice items, and save.',
  },
  {
    question: 'How do I record a payment?',
    answer: 'Open Payments, select Record Payment, choose an outstanding invoice, enter the amount and payment method, and submit.',
  },
  {
    question: 'How can I check outstanding payments?',
    answer: 'Visit the Dashboard or Reports & Analytics to view total outstanding payments and invoice performance.',
  },
  {
    question: 'How do payment reminders work?',
    answer: 'Open Reminders to create and track payment reminder records. Actual email, SMS, and WhatsApp delivery is not currently enabled.',
  },
  {
    question: 'How do I update my business information?',
    answer: 'Open Settings to update your personal details, business name, GSTIN, address, and password.',
  },
];

function Sidebar() {
  const navigate = useNavigate();

  const location = useLocation();

const [pendingReminders, setPendingReminders] = useState(0);

  const [user, setUser] = useState({
    name: '',
    email: '',
    businessName: '',
    phone: '',
  });

  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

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

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const response = await api.get('/reminders');
  
        const reminders = response.data.reminders || [];
  
        const pendingCount = reminders.filter(
          (reminder) => reminder.status === 'Pending'
        ).length;
  
        setPendingReminders(pendingCount);
      } catch (error) {
        console.error('Unable to fetch reminders:', error);
      }
    };
  
    fetchReminders();
  }, [location.pathname]);

  const handleNavigation = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const initials = (user.name || 'PT')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const openProfile = () => {
    handleNavigation();
    navigate('/profile');
  };

  const openSettings = () => {
    handleNavigation();
    navigate('/settings');
  };

  const openHelp = () => {
    setMobileOpen(false);
    setProfileOpen(false);
    setHelpOpen(true);
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-700 bg-primary px-5 text-white md:hidden">
        <div className="flex items-center gap-2">
          <ReceiptText size={23} className="text-blue-400" />
          <h1 className="text-lg font-bold">PayTrack</h1>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 transition hover:bg-slate-800"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-primary text-white transition-transform duration-300 md:sticky md:z-20 md:w-64 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between gap-3 border-b border-slate-700 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
              <ReceiptText size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">PayTrack</h1>
              <p className="text-xs text-slate-400">Financial Management</p>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={handleNavigation}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-secondary text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon size={19} />
                  <span>{item.name}</span>
                </div>

                {item.name === 'Reminders' && pendingReminders > 0 && (
  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
    {pendingReminders}
  </span>
)}
              </NavLink>
            );
          })}

          <div className="my-6 border-t border-slate-700" />

          <NavLink
            to="/settings"
            onClick={handleNavigation}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-secondary text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>
        </nav>

        {/* Bottom Section */}
        <div className="shrink-0 border-t border-slate-700 p-4">
          <button
            onClick={openHelp}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-300 hover:bg-slate-800"
          >
            <HelpCircle size={19} />
            Help & Support
          </button>

          {/* Profile */}
          <div className="relative mt-3">
            {profileOpen && (
              <div className="absolute bottom-full left-0 z-50 mb-3 max-h-[65vh] w-full overflow-y-auto rounded-xl border border-slate-700 bg-slate-800 p-4 shadow-xl">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Account Information
                </p>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <User size={16} className="mt-0.5 shrink-0 text-blue-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Full Name</p>
                      <p className="break-words text-sm text-white">{user.name || 'Loading...'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail size={16} className="mt-0.5 shrink-0 text-blue-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Email Address</p>
                      <p className="break-all text-sm text-white">{user.email || 'Not available'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Building2 size={16} className="mt-0.5 shrink-0 text-blue-400" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Business Name</p>
                      <p className="break-words text-sm text-white">{user.businessName || 'Not provided'}</p>
                    </div>
                  </div>

                  {user.phone && (
                    <div className="flex items-start gap-3">
                      <Phone size={16} className="mt-0.5 shrink-0 text-blue-400" />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Phone</p>
                        <p className="text-sm text-white">{user.phone}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="my-4 border-t border-slate-700" />

                <button onClick={openProfile} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white">
                  <User size={17} />
                  View Profile
                </button>

                <button onClick={openSettings} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white">
                  <Settings size={17} />
                  Settings
                </button>

                <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 hover:text-red-400">
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}

            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className={`flex w-full items-center justify-between rounded-lg p-3 text-left transition-colors ${
                profileOpen ? 'bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold">
                  {initials}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user.name || 'Loading...'}</p>
                  <p className="truncate text-xs text-slate-400">{user.businessName || 'Business Account'}</p>
                </div>
              </div>

              <ChevronDown
                size={17}
                className={`shrink-0 text-slate-400 transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Help & Support Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between rounded-t-2xl bg-primary p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/20 p-3">
                  <HelpCircle size={26} className="text-blue-300" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Help & Support</h2>
                  <p className="text-sm text-slate-300">How can we help you?</p>
                </div>
              </div>

              <button
                onClick={() => setHelpOpen(false)}
                className="rounded-lg p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900">
                  Welcome to PayTrack
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  Manage customers, create invoices, record payments, track outstanding balances, and monitor your business finances from one place.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  Frequently Asked Questions
                </h3>

                <div className="space-y-2">
                  {faqs.map((faq, index) => (
                    <div key={index} className="overflow-hidden rounded-xl border border-slate-200">
                      <button
                        onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
                      >
                        {faq.question}
                        <ChevronIcon
                          size={18}
                          className={`shrink-0 transition-transform ${
                            activeFaq === index ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {activeFaq === index && (
                        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <MessageCircle size={21} className="mt-0.5 shrink-0 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-slate-900">Need more help?</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      For assistance, contact your PayTrack project administrator.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setHelpOpen(false)}
                  className="rounded-lg bg-secondary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;