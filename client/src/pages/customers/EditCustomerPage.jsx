import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../../services/api';

function EditCustomerPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    businessName: '',
    gstin: '',
    address: '',
    notes: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await api.get('/customers');

        const customer = response.data.customers.find(
          (item) => item._id === id
        );

        if (!customer) {
          setError('Customer not found.');
          return;
        }

        setFormData({
          name: customer.name || '',
          email: customer.email || '',
          phone: customer.phone || '',
          businessName: customer.businessName || '',
          gstin: customer.gstin || '',
          address: customer.address || '',
          notes: customer.notes || '',
        });
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load customer.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await api.put(`/customers/${id}`, formData);
      navigate(`/customers/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update customer.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-slate-500">Loading customer...</p>;
  }

  const fields = [
    { name: 'name', label: 'Customer Name', required: true },
    { name: 'email', label: 'Email Address', type: 'email' },
    { name: 'phone', label: 'Phone Number', required: true },
    { name: 'businessName', label: 'Business Name' },
    { name: 'gstin', label: 'GSTIN', maxLength: 15 },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      <Link
        to={`/customers/${id}`}
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-secondary"
      >
        <ArrowLeft size={17} />
        Back to Customer Details
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-primary">
          Edit Customer
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update the customer's information.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border bg-white p-6 sm:p-8"
      >

        {error && (
          <div className="mb-6 rounded-lg bg-error-bg p-4 text-sm text-error">
            {error}
          </div>
        )}

        <h2 className="mb-6 text-lg font-semibold text-primary">
          Customer Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-primary">
                {field.label}
                {field.required && (
                  <span className="text-error"> *</span>
                )}
              </label>

              <input
                type={field.type || 'text'}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                required={field.required}
                maxLength={field.maxLength}
                className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-secondary"
              />
            </div>
          ))}
        </div>

        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-primary">
            Address
          </label>

          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="3"
            className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-secondary"
          />
        </div>

        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-primary">
            Additional Notes
          </label>

          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows="3"
            className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-secondary"
          />
        </div>

        <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-border pt-6 sm:flex-row">
          <Link
            to={`/customers/${id}`}
            className="rounded-lg border border-border px-6 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-surface-low"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? 'Updating...' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}

export default EditCustomerPage;