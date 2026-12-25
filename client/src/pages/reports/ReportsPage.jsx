import { useEffect, useState } from 'react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

import {
  IndianRupee,
  TrendingUp,
  Receipt,
  Wallet,
  Users,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  Percent,
} from 'lucide-react';

import api from '../../services/api';

const STATUS_COLORS = {
  Paid: '#15803D',
  Unpaid: '#2563EB',
  'Partially Paid': '#B45309',
  Overdue: '#DC2626',
  Cancelled: '#64748B',
};

const PAYMENT_COLORS = [
  '#2563EB',
  '#15803D',
  '#B45309',
  '#7C3AED',
  '#64748B',
];

const ReportsPage = () => {
  const [stats, setStats] = useState(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [invoiceStatus, setInvoiceStatus] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [
          statsResponse,
          revenueResponse,
          statusResponse,
          paymentsResponse,
        ] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/monthly-revenue'),
          api.get('/dashboard/invoice-status'),
          api.get('/payments'),
        ]);

        setStats(statsResponse.data.stats || {});

        const revenueData = (
          revenueResponse.data.monthlyRevenue || []
        ).map((item) => ({
          month: new Date(
            item._id.year,
            item._id.month - 1
          ).toLocaleString('en-IN', {
            month: 'short',
            year: 'numeric',
          }),
          revenue: item.revenue,
        }));

        setMonthlyRevenue(revenueData);

        setInvoiceStatus(
          statusResponse.data.invoiceStats || []
        );

        setPayments(
          paymentsResponse.data.payments || []
        );

      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load reports. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const formatCurrency = (amount = 0) =>
    `₹${Number(amount).toLocaleString('en-IN')}`;

  // Payment Method Analysis
  const paymentMethods = Object.values(
    payments.reduce((result, payment) => {
      const method = payment.paymentMethod || 'Other';

      if (!result[method]) {
        result[method] = {
          method,
          amount: 0,
          count: 0,
        };
      }

      result[method].amount += Number(payment.amount || 0);
      result[method].count += 1;

      return result;
    }, {})
  );

  // Invoice Status Summary
  const getInvoiceCount = (status) =>
    invoiceStatus.find((item) => item._id === status)?.count || 0;

  const collectionRate =
    stats?.totalRevenue > 0
      ? ((stats.totalReceived / stats.totalRevenue) * 100).toFixed(1)
      : '0.0';

  const cards = stats
    ? [
        {
          title: 'Total Revenue',
          value: formatCurrency(stats.totalRevenue),
          icon: IndianRupee,
          color: 'text-blue-600',
          bg: 'bg-blue-50',
        },
        {
          title: 'Amount Received',
          value: formatCurrency(stats.totalReceived),
          icon: TrendingUp,
          color: 'text-green-600',
          bg: 'bg-green-50',
        },
        {
          title: 'Outstanding Payments',
          value: formatCurrency(stats.outstandingPayments),
          icon: Wallet,
          color: 'text-amber-600',
          bg: 'bg-amber-50',
        },
        {
          title: 'Total Customers',
          value: stats.totalCustomers,
          icon: Users,
          color: 'text-purple-600',
          bg: 'bg-purple-50',
        },
        {
          title: 'Total Invoices',
          value: stats.totalInvoices,
          icon: FileText,
          color: 'text-indigo-600',
          bg: 'bg-indigo-50',
        },
        {
          title: 'Paid Invoices',
          value: stats.paidInvoices,
          icon: Receipt,
          color: 'text-emerald-600',
          bg: 'bg-emerald-50',
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-slate-500">
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-3 font-semibold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Reports & Analytics
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor your business performance and financial activity.
        </p>
      </div>

      {/* Financial Summary */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Financial Overview
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    {card.title}
                  </p>

                  <div className={`${card.bg} ${card.color} rounded-lg p-3`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  {card.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* Performance Indicators */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Business Performance
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Collection Rate</p>
              <Percent className="text-green-600" size={21} />
            </div>

            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              {collectionRate}%
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Revenue collected against total invoiced amount
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Paid Invoices</p>
              <CheckCircle className="text-green-600" size={21} />
            </div>

            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              {getInvoiceCount('Paid')}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Fully settled invoices
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Pending Invoices</p>
              <Clock className="text-amber-600" size={21} />
            </div>

            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              {getInvoiceCount('Unpaid') + getInvoiceCount('Partially Paid')}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Unpaid and partially paid invoices
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Overdue Invoices</p>
              <AlertTriangle className="text-red-600" size={21} />
            </div>

            <h3 className="mt-3 text-2xl font-bold text-slate-900">
              {stats?.overdueInvoices || 0}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Invoices requiring payment follow-up
            </p>
          </div>

        </div>
      </section>

      {/* Revenue and Invoice Charts */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Financial Analytics
        </h2>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* Monthly Revenue */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Monthly Revenue
            </h3>

            <p className="mb-6 mt-1 text-sm text-slate-500">
              Payments received over time.
            </p>

            {monthlyRevenue.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-slate-400">
                No revenue data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis dataKey="month" />

                  <YAxis
                    tickFormatter={(value) =>
                      value >= 1000 ? `₹${value / 1000}k` : `₹${value}`
                    }
                  />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />

                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#2563EB"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Invoice Status */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Invoice Status Distribution
            </h3>

            <p className="mb-6 mt-1 text-sm text-slate-500">
              Breakdown of invoice statuses.
            </p>

            {invoiceStatus.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-slate-400">
                No invoice data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={invoiceStatus}
                    dataKey="count"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {invoiceStatus.map((entry, index) => (
                      <Cell
                        key={entry._id}
                        fill={STATUS_COLORS[entry._id] || PAYMENT_COLORS[index % PAYMENT_COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

        </div>
      </section>

      {/* Payment Method Analysis */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Payment Method Analysis
        </h2>

        <p className="mb-6 mt-1 text-sm text-slate-500">
          Understand how customers are paying your business.
        </p>

        {paymentMethods.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-slate-400">
            No payment records available.
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2">

            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={paymentMethods}
                  dataKey="amount"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {paymentMethods.map((entry, index) => (
                    <Cell
                      key={entry.method}
                      fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-3">
              {paymentMethods.map((method, index) => (
                <div
                  key={method.method}
                  className="flex items-center justify-between rounded-lg bg-slate-50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: PAYMENT_COLORS[index % PAYMENT_COLORS.length],
                      }}
                    />

                    <div>
                      <p className="font-medium text-slate-800">
                        {method.method}
                      </p>

                      <p className="text-xs text-slate-500">
                        {method.count} transactions
                      </p>
                    </div>
                  </div>

                  <p className="font-semibold text-slate-900">
                    {formatCurrency(method.amount)}
                  </p>
                </div>
              ))}
            </div>

          </div>
        )}
      </section>

      {/* Invoice Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Invoice Performance Summary
        </h2>

        <p className="mb-5 mt-1 text-sm text-slate-500">
          Overview of all invoice categories.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="py-3 font-medium">Invoice Status</th>
                <th className="py-3 font-medium">Number of Invoices</th>
                <th className="py-3 font-medium">Description</th>
              </tr>
            </thead>

            <tbody>
              {[
                ['Paid', 'Fully paid invoices'],
                ['Partially Paid', 'Invoices with remaining balance'],
                ['Unpaid', 'Invoices awaiting payment'],
                ['Overdue', 'Invoices past their due date'],
                ['Cancelled', 'Cancelled invoices'],
              ].map(([status, description]) => (
                <tr
                  key={status}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="py-4">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        color: STATUS_COLORS[status],
                        backgroundColor: `${STATUS_COLORS[status]}15`,
                      }}
                    >
                      {status}
                    </span>
                  </td>

                  <td className="py-4 font-semibold text-slate-800">
                    {getInvoiceCount(status)}
                  </td>

                  <td className="py-4 text-sm text-slate-500">
                    {description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};

export default ReportsPage;