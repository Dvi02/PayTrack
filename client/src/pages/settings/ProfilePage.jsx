import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  FileText,
  ArrowLeft,
  Pencil,
} from 'lucide-react';

import api from '../../services/api';

function ProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/auth/profile');
        setUser(response.data.user);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load profile information.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const initials = (user?.name || 'PT')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const InfoCard = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
        <Icon size={20} />
      </div>

      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 break-words font-semibold text-slate-800">
          {value || 'Not provided'}
        </p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500">
        Loading profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="mb-3 flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <h1 className="text-2xl font-bold text-slate-900">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View your personal and business information.
          </p>
        </div>

        <button
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Pencil size={17} />
          Edit Profile
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
            {initials}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {user.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {user.email}
            </p>

            <span className="mt-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              PayTrack Account
            </span>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Personal Information
          </h2>
          <p className="text-sm text-slate-500">
            Your account contact details.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard icon={User} label="Full Name" value={user.name} />
          <InfoCard icon={Mail} label="Email Address" value={user.email} />
          <InfoCard icon={Phone} label="Phone Number" value={user.phone} />
        </div>
      </section>

      {/* Business Information */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Business Information
          </h2>
          <p className="text-sm text-slate-500">
            Your registered business details.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard
            icon={Building2}
            label="Business Name"
            value={user.businessName}
          />

          <InfoCard
            icon={FileText}
            label="GSTIN"
            value={user.gstin}
          />

          <InfoCard
            icon={MapPin}
            label="Business Address"
            value={user.address}
          />
        </div>
      </section>

    </div>
  );
}

export default ProfilePage;