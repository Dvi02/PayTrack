import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  Clock,
  Users,
  Plus,
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

import api from '../../services/api';

const COLORS = ['#15803D', '#2563EB', '#D97706', '#DC2626'];

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [invoiceStats, setInvoiceStats] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [
        statsRes,
        revenueRes,
        invoiceRes,
        invoicesRes,
        paymentsRes
      ] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/monthly-revenue'),
        api.get('/dashboard/invoice-status'),
        api.get('/invoices'),
        api.get('/payments')
      ]);

      setStats(statsRes.data.stats || {});
      setMonthlyRevenue(revenueRes.data.monthlyRevenue || []);
      setInvoiceStats(invoiceRes.data.invoiceStats || []);

      setInvoices(
        Array.isArray(invoicesRes.data.invoices)
          ? invoicesRes.data.invoices
          : []
      );

      setPayments(
        Array.isArray(paymentsRes.data.payments)
          ? paymentsRes.data.payments
          : []
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusStyle = (status) => {
    const styles = {
      Paid: 'bg-green-50 text-green-700',
      'Partially Paid': 'bg-blue-50 text-blue-700',
      Unpaid: 'bg-amber-50 text-amber-700',
      Overdue: 'bg-red-50 text-red-700',
      Cancelled: 'bg-slate-100 text-slate-600'
    };

    return styles[status] || 'bg-slate-100 text-slate-600';
  };

  const summaryCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue),
      description: 'Total invoice value',
      icon: Wallet,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Amount Received',
      value: formatCurrency(stats?.totalReceived),
      description: 'Payments collected',
      icon: TrendingUp,
      color: 'bg-green-50 text-green-600'
    },
    {
      title: 'Outstanding',
      value: formatCurrency(stats?.outstandingPayments),
      description: 'Pending collections',
      icon: Clock,
      color: 'bg-amber-50 text-amber-600'
    },
    {
      title: 'Total Customers',
      value: stats?.totalCustomers ?? 0,
      description: 'Registered customers',
      icon: Users,
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  const revenueData = monthlyRevenue.map((item) => ({
    month: new Date(
      item._id.year,
      item._id.month - 1
    ).toLocaleString('en-IN', {
      month: 'short',
      year: '2-digit'
    }),
    revenue: item.revenue
  }));

  const statusData = ['Paid', 'Partially Paid', 'Unpaid', 'Overdue']
    .map((status) => ({
      name: status,
      value: invoiceStats.find((item) => item._id === status)?.count || 0
    }))
    .filter((item) => item.value > 0);

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentPayments = [...payments]
    .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
    .slice(0, 5);

  const outstandingInvoices = invoices
    .filter((invoice) => invoice.balanceDue > 0 && invoice.status !== 'Cancelled')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={30} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-sm font-medium text-red-700">{error}</p>

        <button
          onClick={fetchDashboardData}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's your business financial overview.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/invoices/create"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Invoice
          </Link>

          <Link
            to="/payments/create"
            className="flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-primary hover:bg-slate-50"
          >
            <Plus size={18} />
            Record Payment
          </Link>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-border bg-white p-5 transition hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <div className={`rounded-lg p-3 ${card.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-primary">
                {card.value}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Revenue Chart */}
        <div className="rounded-xl border border-border bg-white p-6 xl:col-span-2">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-primary">
              Revenue Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Monthly payments collected
            </p>
          </div>

          {revenueData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No revenue data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    `₹${value >= 1000 ? `${value / 1000}k` : value}`
                  }
                />

                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                />

                <Bar
                  dataKey="revenue"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  barSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Invoice Distribution */}
        <div className="rounded-xl border border-border bg-white p-6">
          <h2 className="text-lg font-bold text-primary">
            Invoice Distribution
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Invoices by payment status
          </p>

          {statusData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No invoice data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />

                <Legend
                  verticalAlign="bottom"
                  height={40}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="rounded-xl border border-border bg-white">

        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="font-bold text-primary">Recent Invoices</h2>
            <p className="mt-1 text-xs text-slate-500">
              Your latest invoice activity
            </p>
          </div>

          <Link
            to="/invoices"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View All
          </Link>
        </div>

        {recentInvoices.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">
            No invoices created yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Invoice</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {recentInvoices.map((invoice) => (
                  <tr key={invoice._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <Link
                        to={`/invoices/${invoice._id}`}
                        className="font-semibold text-blue-600 hover:underline"
                      >
                        {invoice.invoiceNumber}
                      </Link>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {invoice.customer?.name || 'Customer'}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(invoice.invoiceDate)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-primary">
                      {formatCurrency(invoice.totalAmount)}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Payments and Outstanding Invoices */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Recent Payments */}
        <div className="rounded-xl border border-border bg-white">

          <div className="flex items-center justify-between border-b border-border p-5">
            <div>
              <h2 className="font-bold text-primary">Recent Payments</h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest received payments
              </p>
            </div>

            <Link
              to="/payments"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>

          <div className="divide-y divide-border">
            {recentPayments.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">
                No payments recorded yet.
              </p>
            ) : (
              recentPayments.map((payment) => (
                <div
                  key={payment._id}
                  className="flex items-center justify-between gap-3 p-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-green-50 p-3 text-green-600">
                      <ArrowDownLeft size={19} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-primary">
                        {payment.customer?.name || 'Customer'}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {payment.paymentMethod} · {formatDate(payment.paymentDate)}
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-green-600">
                    +{formatCurrency(payment.amount)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Outstanding Invoices */}
        <div className="rounded-xl border border-border bg-white">

          <div className="flex items-center justify-between border-b border-border p-5">
            <div>
              <h2 className="font-bold text-primary">Outstanding Invoices</h2>
              <p className="mt-1 text-xs text-slate-500">
                Payments awaiting collection
              </p>
            </div>

            <Link
              to="/invoices"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>

          <div className="divide-y divide-border">
            {outstandingInvoices.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-400">
                No outstanding invoices.
              </p>
            ) : (
              outstandingInvoices.map((invoice) => (
                <div
                  key={invoice._id}
                  className="flex items-center justify-between gap-3 p-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
                      <FileText size={19} />
                    </div>

                    <div className="min-w-0">
                      <Link
                        to={`/invoices/${invoice._id}`}
                        className="text-sm font-semibold text-primary hover:text-blue-600"
                      >
                        {invoice.invoiceNumber}
                      </Link>

                      <p className="mt-1 text-xs text-slate-400">
                        Due: {formatDate(invoice.dueDate)}
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-amber-600">
                    {formatCurrency(invoice.balanceDue)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}

export default DashboardPage;