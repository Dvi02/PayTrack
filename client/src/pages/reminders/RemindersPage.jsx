import { useEffect, useState } from 'react';
import { Plus, Bell, Calendar, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const RemindersPage = () => {
  const navigate = useNavigate();

  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const response = await api.get('/reminders');
        setReminders(response.data.reminders);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load reminders.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReminders();
  }, []);

  return (
    <div className="space-y-6">
  
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Payment Reminders
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track and manage customer payment reminders.
          </p>
        </div>
  
        <button
          onClick={() => navigate('/reminders/create')}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Reminder
        </button>
      </div>
  
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
  
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Total Reminders</p>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">
            {reminders.length}
          </h2>
        </div>
  
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Pending</p>
          <h2 className="text-2xl font-bold text-amber-600 mt-2">
            {reminders.filter((r) => r.status === 'Pending').length}
          </h2>
        </div>
  
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Sent</p>
          <h2 className="text-2xl font-bold text-green-600 mt-2">
            {reminders.filter((r) => r.status === 'Sent').length}
          </h2>
        </div>
  
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Failed</p>
          <h2 className="text-2xl font-bold text-red-600 mt-2">
            {reminders.filter((r) => r.status === 'Failed').length}
          </h2>
        </div>
  
      </div>
  
      {/* Reminder List - Coming Next */}
        {/* Reminder List */}
<div className="bg-white border border-slate-200 rounded-xl">

<div className="p-5 border-b border-slate-200">
  <h2 className="text-lg font-semibold text-slate-900">
    Reminder History
  </h2>
  <p className="text-sm text-slate-500 mt-1">
    View all payment reminders created for your customers.
  </p>
</div>

{loading ? (
  <div className="p-8 text-center text-slate-500">
    Loading reminders...
  </div>
) : error ? (
  <div className="p-5 text-red-600">
    {error}
  </div>
) : reminders.length === 0 ? (
  <div className="p-10 text-center">
    <Bell size={32} className="mx-auto text-slate-400 mb-3" />
    <p className="font-medium text-slate-700">
      No reminders found
    </p>
    <p className="text-sm text-slate-500 mt-1">
      Create your first payment reminder.
    </p>
  </div>
) : (
  <div className="overflow-x-auto">
    <table className="w-full text-sm text-left">

      <thead className="bg-slate-50 text-slate-500">
        <tr>
          <th className="px-5 py-4">Customer</th>
          <th className="px-5 py-4">Invoice</th>
          <th className="px-5 py-4">Reminder Type</th>
          <th className="px-5 py-4">Message</th>
          <th className="px-5 py-4">Status</th>
          <th className="px-5 py-4">Date</th>
        </tr>
      </thead>

      <tbody>
        {reminders.map((reminder) => (
          <tr key={reminder._id} className="border-b border-slate-100">

            <td className="px-5 py-4 font-medium text-slate-800">
              {reminder.customer?.name || 'Unknown Customer'}
            </td>

            <td className="px-5 py-4 text-slate-600">
              {reminder.invoice?.invoiceNumber || '-'}
            </td>

            <td className="px-5 py-4 text-slate-600">
              {reminder.reminderType}
            </td>

            <td className="px-5 py-4 text-slate-600 max-w-xs truncate">
              {reminder.message || '-'}
            </td>

            <td className="px-5 py-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                reminder.status === 'Sent'
                  ? 'bg-green-100 text-green-700'
                  : reminder.status === 'Failed'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-amber-100 text-amber-700'
              }`}>
                {reminder.status}
              </span>
            </td>

            <td className="px-5 py-4 text-slate-600">
              {reminder.sentAt
                ? new Date(reminder.sentAt).toLocaleDateString('en-IN')
                : new Date(reminder.createdAt).toLocaleDateString('en-IN')}
            </td>

          </tr>
        ))}
      </tbody>

    </table>
  </div>
)}

</div>
    </div>
  );
};

export default RemindersPage;