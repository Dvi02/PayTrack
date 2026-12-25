import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ReceiptText } from 'lucide-react';
import api from '../../services/api';

function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    password: '',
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
      await api.post('/auth/register', formData);

      navigate('/login', {
        state: { message: 'Account created successfully. Please sign in.' },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: 'name', label: 'Full Name', placeholder: 'Enter your full name' },
    { name: 'businessName', label: 'Business Name', placeholder: 'Enter business name' },
    { name: 'email', label: 'Email Address', placeholder: 'Enter your email', type: 'email' },
    { name: 'phone', label: 'Phone Number', placeholder: 'Enter phone number', type: 'tel' },
    { name: 'password', label: 'Password', placeholder: 'Create a password', type: 'password' },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">

      <div className="w-full max-w-lg rounded-xl border border-border bg-white p-8 shadow-sm">

        {/* Logo */}
        <div className="mb-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-white">
            <ReceiptText size={28} />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-primary">
            Create Your Account
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Start managing your business finances with PayTrack.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg bg-error-bg p-3 text-sm text-error">
            {error}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-primary">
                {field.label}
              </label>

              <input
                type={field.type || 'text'}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required
                className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-secondary"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-secondary py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-secondary hover:underline"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}

export default RegisterPage;