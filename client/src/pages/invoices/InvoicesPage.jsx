import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, FileText } from 'lucide-react';
import api from '../../services/api';

function InvoicesPage() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await api.get('/invoices');
      setInvoices(response.data.invoices || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load invoices.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusStyle = (status) => {
    const styles = {
      Paid: 'bg-success-bg text-success',
      Unpaid: 'bg-error-bg text-error',
      'Partially Paid': 'bg-warning-bg text-warning',
      Overdue: 'bg-red-100 text-red-700',
      Cancelled: 'bg-slate-100 text-slate-600',
    };

    return styles[status] || 'bg-slate-100 text-slate-600';
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const customerName =
      invoice.customer?.name || '';

    const matchesSearch =
      invoice.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
      customerName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' || invoice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statuses = [
    'All',
    'Paid',
    'Unpaid',
    'Partially Paid',
    'Overdue',
    'Cancelled',
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track all your business invoices.
          </p>
        </div>

        <button
          onClick={() => navigate('/invoices/create')}
          className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Invoice
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-sm text-slate-500">Total Invoices</p>
          <h2 className="mt-2 text-2xl font-bold text-primary">
            {invoices.length}
          </h2>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-sm text-slate-500">Paid Invoices</p>
          <h2 className="mt-2 text-2xl font-bold text-success">
            {invoices.filter((item) => item.status === 'Paid').length}
          </h2>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-sm text-slate-500">Pending Invoices</p>
          <h2 className="mt-2 text-2xl font-bold text-warning">
            {invoices.filter((item) =>
              ['Unpaid', 'Partially Paid', 'Overdue'].includes(item.status)
            ).length}
          </h2>
        </div>

      </div>

      {/* Invoice Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-white">

        {/* Search and Filter */}
        <div className="flex flex-col justify-between gap-4 border-b border-border p-5 lg:flex-row">

          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search invoice or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-secondary"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-border px-4 py-2.5 text-sm outline-none focus:border-secondary"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Statuses' : status}
              </option>
            ))}
          </select>

        </div>

        {error && (
          <div className="p-5 text-sm text-error">
            {error}
            <button
              onClick={fetchInvoices}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading invoices...
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-surface-low text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Invoice</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Issue Date</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Balance Due</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">

                {filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice._id}
                    className="hover:bg-surface-low/50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-primary">
                      {invoice.invoiceNumber}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      {invoice.customer?.name || 'Unknown Customer'}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(invoice.invoiceDate)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(invoice.dueDate)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium">
                      {formatCurrency(invoice.totalAmount)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium">
                      {formatCurrency(invoice.balanceDue)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => navigate(`/invoices/${invoice._id}`)}
                        title="View Invoice"
                        className="rounded-lg p-2 text-slate-500 hover:bg-secondary-container hover:text-secondary"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <FileText
                        size={32}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-medium text-slate-600">
                        No invoices found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try changing your search or filter.
                      </p>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>
        )}

      </div>
    </div>
  );
}

export default InvoicesPage;