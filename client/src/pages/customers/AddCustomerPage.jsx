import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api from '../../services/api';

function AddCustomerPage() {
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

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/customers', formData);
      navigate('/customers');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to add customer.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Customer Name', required: true },
    { name: 'email', label: 'Email Address', type: 'email' },
    { name: 'phone', label: 'Phone Number', required: true },
    { name: 'businessName', label: 'Business Name' },
    { name: 'gstin', label: 'GSTIN', maxLength: 15 },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Heading */}
      <div>
        <Link
          to="/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-secondary"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        <h1 className="text-2xl font-bold text-primary">
          Add New Customer
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Enter customer details to add them to your business records.
        </p>
      </div>

      {/* Form */}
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
          Basic Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-primary">
                {field.label}
                {field.required && <span className="text-error"> *</span>}
              </label>

              <input
                type={field.type || 'text'}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                required={field.required}
                maxLength={field.maxLength}
                placeholder={`Enter ${field.label.toLowerCase()}`}
                className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-secondary"
              />
            </div>
          ))}

        </div>

        {/* Address */}
        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-primary">
            Address
          </label>

          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="3"
            placeholder="Enter customer address"
            className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-secondary"
          />
        </div>

        {/* Notes */}
        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-primary">
            Additional Notes
          </label>

          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows="3"
            placeholder="Add any additional information..."
            className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-secondary"
          />
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-border pt-6 sm:flex-row">

          <Link
            to="/customers"
            className="rounded-lg border border-border px-6 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-surface-low"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={17} />
            {loading ? 'Saving...' : 'Save Customer'}
          </button>

        </div>

      </form>
    </div>
  );
}

export default AddCustomerPage;