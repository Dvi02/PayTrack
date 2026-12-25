import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Building2, MapPin, FileText, Trash2 } from 'lucide-react';
import api from '../../services/api';

function CustomerDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await api.get('/customers');

        const customers = response.data.customers || [];
        const foundCustomer = customers.find(
          (item) => item._id === id
        );

        if (!foundCustomer) {
          setError('Customer not found.');
          return;
        }

        setCustomer(foundCustomer);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load customer details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);
// Delete Customer Functionality
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}?`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await api.delete(`/customers/${id}`);

      navigate('/customers');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete customer.'
      );
      setDeleting(false);
    }
  };

  if (loading) {
    return <p className="text-slate-500">Loading customer details...</p>;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-error">{error}</p>
        <Link to="/customers" className="text-secondary hover:underline">
          Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      <Link
        to="/customers"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-secondary"
      >
        <ArrowLeft size={17} />
        Back to Customers
      </Link>

      {/* Customer Header */}
      <div className="rounded-xl border border-border bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-xl font-bold text-secondary">
              {customer.name?.charAt(0).toUpperCase()}
            </div>

            <h1 className="text-2xl font-bold text-primary">
              {customer.name}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Customer ID: {customer._id}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-success-bg px-4 py-2 text-sm font-semibold text-success">
             Customer
            </span>

            <Link
             to={`/customers/${customer._id}/edit`}
             className="rounded-lg bg-secondary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
             Edit Customer
            </Link>
            <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-error-bg px-5 py-2.5 text-sm font-semibold text-error hover:bg-red-100 disabled:opacity-60"
            >
                <Trash2 size={17} />
                {deleting ? 'Deleting...' : 'Delete Customer'}
            </button>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="rounded-xl border border-border bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-primary">
          Contact Information
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

          <div className="flex items-start gap-3">
            <Mail className="mt-1 text-slate-400" size={19} />
            <div>
              <p className="text-sm text-slate-500">Email Address</p>
              <p className="mt-1 font-medium text-primary">
                {customer.email || 'Not provided'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-1 text-slate-400" size={19} />
            <div>
              <p className="text-sm text-slate-500">Phone Number</p>
              <p className="mt-1 font-medium text-primary">
                {customer.phone || 'Not provided'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Building2 className="mt-1 text-slate-400" size={19} />
            <div>
              <p className="text-sm text-slate-500">Business Name</p>
              <p className="mt-1 font-medium text-primary">
                {customer.businessName || 'Not provided'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <FileText className="mt-1 text-slate-400" size={19} />
            <div>
              <p className="text-sm text-slate-500">GSTIN</p>
              <p className="mt-1 font-medium text-primary">
                {customer.gstin || 'Not provided'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 sm:col-span-2">
            <MapPin className="mt-1 text-slate-400" size={19} />
            <div>
              <p className="text-sm text-slate-500">Address</p>
              <p className="mt-1 font-medium text-primary">
                {customer.address || 'Not provided'}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Additional Notes */}
      <div className="rounded-xl border border-border bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold text-primary">
          Additional Notes
        </h2>

        <p className="text-sm leading-6 text-slate-600">
          {customer.notes || 'No additional notes available.'}
        </p>
      </div>

    </div>
  );
}




export default CustomerDetailsPage;