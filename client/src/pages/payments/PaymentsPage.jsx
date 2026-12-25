import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, CreditCard, Eye } from 'lucide-react';
import api from '../../services/api';

const PaymentsPage = () => {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);

      const response = await api.get('/payments');

      setPayments(response.data.payments || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to fetch payments.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredPayments = payments.filter((payment) => {
    const searchValue = search.toLowerCase();

    return (
      payment.customer?.name?.toLowerCase().includes(searchValue) ||
      payment.invoice?.invoiceNumber?.toLowerCase().includes(searchValue) ||
      payment.paymentMethod?.toLowerCase().includes(searchValue) ||
      payment.transactionId?.toLowerCase().includes(searchValue)
    );
  });

  const totalReceived = payments.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const paymentMethods = new Set(
    payments.map((payment) => payment.paymentMethod)
  ).size;

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Payments
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Track and manage all your customer payments.
          </p>
        </div>

        <button
          onClick={() => navigate('/payments/create')}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Payment
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Payments
            </p>

            <CreditCard className="text-blue-600" size={22} />
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mt-3">
            {payments.length}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Total Received
          </p>

          <h2 className="text-2xl font-bold text-green-700 mt-3">
            {formatCurrency(totalReceived)}
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">
            Payment Methods Used
          </p>

          <h2 className="text-2xl font-bold text-slate-900 mt-3">
            {paymentMethods}
          </h2>
        </div>

      </div>

      {/* Payment Table */}
      <div className="bg-white border border-slate-200 rounded-xl">

        <div className="p-5 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            Payment History
          </h2>

          <div className="relative mt-4 max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search customer, invoice or transaction..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading payments...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-red-600">
            {error}

            <button
              onClick={fetchPayments}
              className="block mx-auto mt-3 text-blue-600"
            >
              Try Again
            </button>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-10 text-center">
            <CreditCard
              size={35}
              className="mx-auto text-slate-300 mb-3"
            />

            <p className="text-slate-600 font-medium">
              No payments found
            </p>

            <p className="text-sm text-slate-400 mt-1">
              Your recorded payments will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4">Payment ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Invoice</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Amount</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      {payment._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {payment.customer?.name || '-'}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        {payment.customer?.email || ''}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-medium text-blue-600">
                      {payment.invoice?.invoiceNumber || '-'}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(payment.paymentDate || payment.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
                        {payment.paymentMethod}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-semibold text-green-700">
                      {formatCurrency(payment.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {!loading && !error && filteredPayments.length > 0 && (
          <div className="p-4 border-t border-slate-100 text-sm text-slate-500">
            Showing {filteredPayments.length} of {payments.length} payments
          </div>
        )}

      </div>

    </div>
  );
};

export default PaymentsPage;