import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Users, Mail, Phone, Eye } from 'lucide-react';
import api from '../../services/api';

function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/customers');
      setCustomers(response.data.customers || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load customers.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) =>
    [
      customer.name,
      customer.email,
      customer.phone,
      customer.businessName,
    ]
      .filter(Boolean)
      .some((value) =>
        value.toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            Customers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your customers and their business information.
          </p>
        </div>

        <button
            onClick={() => navigate('/customers/add')}
            className="rounded-lg bg-secondary px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
            + Add Customer
        </button>
      </div>

      {/* Customer Summary */}
      <div className="rounded-xl border border-border bg-white p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-lg bg-secondary-container p-3 text-secondary">
            <Users size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Total Customers</p>
            <h2 className="text-2xl font-bold text-primary">
              {customers.length}
            </h2>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-border bg-white p-5">

        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="w-full rounded-lg border border-border py-3 pl-10 pr-4 text-sm outline-none focus:border-secondary"
          />
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto">

          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Loading customers...
            </p>
          ) : error ? (
            <div className="rounded-lg bg-error-bg p-4 text-sm text-error">
              {error}
              <button
                onClick={fetchCustomers}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : (
            <table className="w-full min-w-[700px] text-left">

              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-4 font-semibold">Customer</th>
                  <th className="px-4 py-4 font-semibold">Contact</th>
                  <th className="px-4 py-4 font-semibold">Business</th>
                  <th className="px-4 py-4 font-semibold">GSTIN</th>
                  <th className="px-4 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="border-b border-border transition hover:bg-surface-low"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-primary">
                        {customer.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Customer ID: {customer._id.slice(-6)}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail size={14} />
                        {customer.email || 'Not provided'}
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                        <Phone size={14} />
                        {customer.phone || 'Not provided'}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {customer.businessName || '—'}
                    </td>

                    <td className="px-4 py-4 font-mono text-xs text-slate-600">
                      {customer.gstin || '—'}
                    </td>

                    <td className="px-4 py-4">
                    <button
                        onClick={() => navigate(`/customers/${customer._id}`)}
                        title="View Customer"
                        className="rounded-lg p-2 text-slate-500 hover:bg-secondary-container hover:text-secondary"
                    >
                        <Eye size={18} />
                    </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}

          {!loading && !error && filteredCustomers.length === 0 && (
            <div className="py-12 text-center">
              <Users size={35} className="mx-auto text-slate-300" />
              <p className="mt-3 font-semibold text-primary">
                No customers found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try another search or add a new customer.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default CustomersPage;
