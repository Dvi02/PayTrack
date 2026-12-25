import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard } from 'lucide-react';
import api from '../../services/api';

const RecordPaymentPage = () => {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [invoice, setInvoice] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionId, setTransactionId] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await api.get('/invoices');

        const pendingInvoices = (
          response.data.invoices || []
        ).filter(
          (item) =>
            item.balanceDue > 0 &&
            item.status !== 'Cancelled'
        );

        setInvoices(pendingInvoices);
      } catch (error) {
        setError('Unable to load invoices.');
      } finally {
        setFetching(false);
      }
    };

    fetchInvoices();
  }, []);

  const selectedInvoice = invoices.find(
    (item) => item._id === invoice
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(value || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!invoice || !amount || !paymentMethod) {
      setError('Please fill in all required fields.');
      return;
    }

    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      setError('Payment amount must be greater than zero.');
      return;
    }

    if (paymentAmount > selectedInvoice.balanceDue) {
      setError('Payment cannot exceed the outstanding balance.');
      return;
    }

    try {
      setLoading(true);

      await api.post('/payments', {
        invoice,
        amount: paymentAmount,
        paymentMethod,
        transactionId,
        notes
      });

      navigate('/payments');
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to record payment.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      <button
        onClick={() => navigate('/payments')}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Payments
      </button>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Record Payment
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Record a payment received from your customer.
        </p>
      </div>

      {fetching ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Loading invoices...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Invoice Selection */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">

            <h2 className="text-lg font-semibold text-slate-900 mb-5">
              Invoice Information
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Select Invoice *
              </label>

              <select
                value={invoice}
                onChange={(e) => {
                  setInvoice(e.target.value);
                  setAmount('');
                }}
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose an invoice</option>

                {invoices.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.invoiceNumber} - {item.customer?.name} - Balance: {formatCurrency(item.balanceDue)}
                  </option>
                ))}
              </select>

              {invoices.length === 0 && (
                <p className="text-sm text-amber-600 mt-2">
                  No invoices with outstanding balances are available.
                </p>
              )}
            </div>

            {selectedInvoice && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">

                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500">
                    Customer
                  </p>

                  <p className="font-semibold text-slate-800 mt-2">
                    {selectedInvoice.customer?.name || '-'}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-xs text-slate-500">
                    Invoice Total
                  </p>

                  <p className="font-semibold text-slate-800 mt-2">
                    {formatCurrency(selectedInvoice.totalAmount)}
                  </p>
                </div>

                <div className="bg-amber-50 rounded-lg p-4">
                  <p className="text-xs text-amber-700">
                    Outstanding Balance
                  </p>

                  <p className="font-bold text-amber-800 mt-2">
                    {formatCurrency(selectedInvoice.balanceDue)}
                  </p>
                </div>

              </div>
            )}
          </div>

          {/* Payment Information */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">

            <div className="flex items-center gap-2 mb-5">
              <CreditCard size={20} className="text-blue-600" />

              <h2 className="text-lg font-semibold text-slate-900">
                Payment Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Payment Amount (₹) *
                </label>

                <input
                  type="number"
                  min="0.01"
                  max={selectedInvoice?.balanceDue}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                  disabled={!selectedInvoice}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                />

                {selectedInvoice && (
                  <p className="text-xs text-slate-500 mt-2">
                    Maximum payment: {formatCurrency(selectedInvoice.balanceDue)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Payment Method *
                </label>

                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Transaction ID
                </label>

                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter transaction reference (optional)"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Notes
                </label>

                <textarea
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add payment notes..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3">

            <button
              type="button"
              onClick={() => navigate('/payments')}
              className="px-5 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || invoices.length === 0}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Recording...' : 'Record Payment'}
            </button>

          </div>

        </form>
      )}

    </div>
  );
};

export default RecordPaymentPage;