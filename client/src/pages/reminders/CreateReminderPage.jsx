import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, MessageCircle, FileText } from 'lucide-react';
import api from '../../services/api';

const CreateReminderPage = () => {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    invoice: '',
    reminderType: 'Manual',
    message: ''
  });

  const selectedInvoice = invoices.find(
    (invoice) => invoice._id === formData.invoice
  );

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await api.get('/invoices');

        const pendingInvoices = response.data.invoices.filter(
          (invoice) =>
            invoice.balanceDue > 0 &&
            invoice.status !== 'Cancelled'
        );

        setInvoices(pendingInvoices);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load invoices.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.invoice) {
      setError('Please select an invoice.');
      return;
    }

    if (formData.reminderType === 'WhatsApp') {
      if (!selectedInvoice?.customer?.phone) {
        setError('Customer phone number is missing.');
        return;
      }
    }

    try {
      setSubmitting(true);
      setError('');

      const response = await api.post('/reminders', {
        invoice: formData.invoice,
        reminderType: formData.reminderType,
        message: formData.message
      });

      navigate('/reminders', {
        state: {
          successMessage:
            response.data.message ||
            'Reminder created successfully.'
        }
      });

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to create reminder.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header */}
      <div>
        <button
          onClick={() => navigate('/reminders')}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-3"
        >
          <ArrowLeft size={18} />
          Back to Reminders
        </button>

        <h1 className="text-2xl font-bold text-slate-900">
          Create Payment Reminder
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Send payment reminders to customers with outstanding invoices.
        </p>
      </div>

      {loading ? (
        <div className="text-center p-8 text-slate-500">
          Loading invoices...
        </div>
      ) : (

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >

          {/* Section Header */}
          <div className="flex items-center gap-2">
            <Bell className="text-blue-600" size={22} />

            <h2 className="text-lg font-semibold text-slate-900">
              Reminder Information
            </h2>
          </div>

          {/* Invoice Selection */}
          <div className="space-y-2">

            <label className="block text-sm font-medium text-slate-700">
              Select Invoice *
            </label>

            <select
              value={formData.invoice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  invoice: e.target.value
                })
              }
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">
                Choose an outstanding invoice
              </option>

              {invoices.map((invoice) => (
                <option key={invoice._id} value={invoice._id}>
                  {invoice.invoiceNumber} - {invoice.customer?.name} - ₹{invoice.balanceDue}
                </option>
              ))}
            </select>

            {invoices.length === 0 && (
              <p className="text-sm text-amber-600">
                No outstanding invoices available.
              </p>
            )}

          </div>

          {/* Selected Invoice Details */}
          {selectedInvoice && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 space-y-3">

              <div className="flex items-center gap-2">
                <FileText size={18} className="text-blue-600" />

                <h3 className="font-semibold text-slate-800">
                  Selected Invoice Details
                </h3>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Customer</span>

                <span className="font-medium text-slate-800">
                  {selectedInvoice.customer?.name}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Invoice Amount</span>

                <span className="font-medium text-slate-800">
                  ₹{selectedInvoice.totalAmount}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Outstanding Balance</span>

                <span className="font-semibold text-red-600">
                  ₹{selectedInvoice.balanceDue}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Customer Phone</span>

                <span className="font-medium text-slate-800">
                  {selectedInvoice.customer?.phone || 'Not available'}
                </span>
              </div>

            </div>
          )}

          {/* Reminder Type */}
          <div className="space-y-2">

            <label className="block text-sm font-medium text-slate-700">
              Reminder Type *
            </label>

            <select
              value={formData.reminderType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  reminderType: e.target.value
                })
              }
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Manual">Manual</option>
              <option value="WhatsApp">WhatsApp</option>
            </select>

            <p className="text-xs text-slate-500">
              Manual reminders are recorded in PayTrack. WhatsApp reminders are sent through Twilio.
            </p>

          </div>

          {/* WhatsApp Information */}
          {formData.reminderType === 'WhatsApp' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">

              <div className="flex items-center gap-2 text-green-700 mb-2">
                <MessageCircle size={20} />

                <h3 className="font-semibold">
                  WhatsApp Notification
                </h3>
              </div>

              <p className="text-sm text-green-700">
                PayTrack will send a payment reminder to the selected customer's WhatsApp number using Twilio.
              </p>

              <p className="text-xs text-green-700 mt-2">
                For Sandbox testing, the recipient must have joined your Twilio WhatsApp Sandbox.
              </p>

            </div>
          )}

          {/* Reminder Message */}
          <div className="space-y-2">

            <label className="block text-sm font-medium text-slate-700">
              Reminder Message
            </label>

            <textarea
              rows={4}
              value={formData.message}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  message: e.target.value
                })
              }
              placeholder="Enter a payment reminder message..."
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

            <p className="text-xs text-slate-500">
              The current backend generates the WhatsApp message automatically from the customer and invoice details. The custom message field is not yet connected.
            </p>

          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">

            <button
              type="button"
              onClick={() => navigate('/reminders')}
              className="px-5 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || invoices.length === 0}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-50 ${
                formData.reminderType === 'WhatsApp'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {formData.reminderType === 'WhatsApp' && (
                <MessageCircle size={17} />
              )}

              {submitting
                ? 'Processing...'
                : formData.reminderType === 'WhatsApp'
                  ? 'Send WhatsApp Reminder'
                  : 'Create Reminder'
              }

            </button>

          </div>

        </form>
      )}

    </div>
  );
};

export default CreateReminderPage;