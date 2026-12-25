import { useEffect, useState } from 'react';
import {
    User,
    Building2,
    Lock,
    Save,
    Loader2,
    CheckCircle,
    AlertCircle,
    Bell,
    BellRing
} from 'lucide-react';

import api from '../../services/api';

import {
    requestNotificationPermission,
    listenForNotifications
} from '../../firebase/notificationService';

const SettingsPage = () => {
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        businessName: '',
        gstin: '',
        address: ''
    });

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [message, setMessage] = useState({
        type: '',
        text: ''
    });

    const [passwordMessage, setPasswordMessage] = useState({
        type: '',
        text: ''
    });

    // Notification states
    const [enablingNotifications, setEnablingNotifications] = useState(false);
    const [testingNotification, setTestingNotification] = useState(false);

    const [notificationMessage, setNotificationMessage] = useState({
        type: '',
        text: ''
    });

    const [notificationsEnabled, setNotificationsEnabled] = useState(
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
    );

    useEffect(() => {
        fetchProfile();
    }, []);

    // Listen for foreground notifications
    useEffect(() => {
        let unsubscribe;

        try {
            unsubscribe = listenForNotifications((payload) => {
                const title =
                    payload.notification?.title || 'PayTrack Notification';

                const body =
                    payload.notification?.body || 'You have a new notification.';

                if (
                    'Notification' in window &&
                    Notification.permission === 'granted'
                ) {
                    new Notification(title, { body });
                }
            });
        } catch (error) {
            console.error('Notification listener error:', error);
        }

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get('/auth/profile');
            const user = response.data.user;

            setProfile({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                businessName: user.businessName || '',
                gstin: user.gstin || '',
                address: user.address || ''
            });
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Unable to load profile.'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleProfileChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswords({
            ...passwords,
            [e.target.name]: e.target.value
        });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            await api.put('/auth/profile', profile);

            setMessage({
                type: 'success',
                text: 'Profile updated successfully!'
            });
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Failed to update profile.'
            });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordMessage({
                type: 'error',
                text: 'New password and confirm password do not match.'
            });
            return;
        }

        if (passwords.newPassword.length < 6) {
            setPasswordMessage({
                type: 'error',
                text: 'Password must contain at least 6 characters.'
            });
            return;
        }

        setChangingPassword(true);
        setPasswordMessage({ type: '', text: '' });

        try {
            const response = await api.put('/auth/change-password', {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            });

            setPasswordMessage({
                type: 'success',
                text: response.data.message
            });

            setPasswords({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            setPasswordMessage({
                type: 'error',
                text: error.response?.data?.message || 'Unable to change password.'
            });
        } finally {
            setChangingPassword(false);
        }
    };

    // Enable Firebase notifications
    const handleEnableNotifications = async () => {
        setEnablingNotifications(true);

        setNotificationMessage({
            type: '',
            text: ''
        });

        try {
            const token = await requestNotificationPermission();

            if (!token) {
                throw new Error(
                    'Unable to generate notification token. Check browser permission and Firebase configuration.'
                );
            }

            await api.post('/notifications/token', { token });

            setNotificationsEnabled(true);

            setNotificationMessage({
                type: 'success',
                text: 'Browser notifications enabled successfully!'
            });

        } catch (error) {
            setNotificationMessage({
                type: 'error',
                text: error.response?.data?.message ||
                    error.message ||
                    'Unable to enable notifications.'
            });
        } finally {
            setEnablingNotifications(false);
        }
    };

    // Send test notification
    const handleTestNotification = async () => {
        setTestingNotification(true);

        setNotificationMessage({
            type: '',
            text: ''
        });

        try {
            const response = await api.post('/notifications/test');

            setNotificationMessage({
                type: 'success',
                text: response.data.message || 'Test notification sent.'
            });

        } catch (error) {
            setNotificationMessage({
                type: 'error',
                text: error.response?.data?.message ||
                    'Failed to send test notification.'
            });
        } finally {
            setTestingNotification(false);
        }
    };

    const inputClass =
        "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const labelClass =
        "mb-2 block text-sm font-medium text-slate-700";

    const Message = ({ data }) => {
        if (!data.text) return null;

        return (
            <div className={`mb-5 flex items-center gap-2 rounded-lg p-3 text-sm ${
                data.type === 'success'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
            }`}>
                {data.type === 'success'
                    ? <CheckCircle size={18} />
                    : <AlertCircle size={18} />
                }
                {data.text}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={30} />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6 pb-10">

            {/* Page Heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Settings
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Manage your personal information, business details and account security.
                </p>
            </div>

            {/* Personal and Business Information */}
            <form onSubmit={handleProfileSubmit} className="space-y-6">

                {/* Personal Information */}
                <section className="rounded-xl border border-slate-200 bg-white p-6">

                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                            <User size={21} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Personal Information
                            </h2>

                            <p className="text-sm text-slate-500">
                                Update your account details.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>Full Name</label>

                            <input
                                type="text"
                                name="name"
                                value={profile.name}
                                onChange={handleProfileChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Email Address</label>

                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleProfileChange}
                                className={inputClass}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Phone Number</label>

                            <input
                                type="tel"
                                name="phone"
                                value={profile.phone}
                                onChange={handleProfileChange}
                                className={inputClass}
                            />
                        </div>

                    </div>
                </section>

                {/* Business Information */}
                <section className="rounded-xl border border-slate-200 bg-white p-6">

                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                            <Building2 size={21} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Business Information
                            </h2>

                            <p className="text-sm text-slate-500">
                                Manage your business details.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>Business Name</label>

                            <input
                                type="text"
                                name="businessName"
                                value={profile.businessName}
                                onChange={handleProfileChange}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>GSTIN</label>

                            <input
                                type="text"
                                name="gstin"
                                value={profile.gstin}
                                onChange={handleProfileChange}
                                className={inputClass}
                                maxLength={15}
                                placeholder="Enter GSTIN"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>Business Address</label>

                            <textarea
                                name="address"
                                value={profile.address}
                                onChange={handleProfileChange}
                                rows={3}
                                className={inputClass}
                                placeholder="Enter your business address"
                            />
                        </div>

                    </div>
                </section>

                <Message data={message} />

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                        {saving
                            ? <Loader2 size={18} className="animate-spin" />
                            : <Save size={18} />
                        }

                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>

            {/* Notification Settings */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">

                <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                        <Bell size={21} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Notification Settings
                        </h2>

                        <p className="text-sm text-slate-500">
                            Enable browser notifications for PayTrack updates.
                        </p>
                    </div>
                </div>

                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">

                    <div className="flex items-start gap-3">

                        <BellRing
                            size={22}
                            className="mt-1 text-blue-600"
                        />

                        <div className="flex-1">

                            <h3 className="font-medium text-slate-900">
                                Browser Push Notifications
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Receive payment and invoice alerts directly in your browser.
                            </p>

                            <div className="mt-4 flex flex-wrap gap-3">

                                <button
                                    type="button"
                                    onClick={handleEnableNotifications}
                                    disabled={enablingNotifications}
                                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {enablingNotifications
                                        ? <Loader2 size={17} className="animate-spin" />
                                        : <Bell size={17} />
                                    }

                                    {enablingNotifications
                                        ? 'Enabling...'
                                        : notificationsEnabled
                                            ? 'Register This Browser'
                                            : 'Enable Notifications'
                                    }
                                </button>

                                <button
                                    type="button"
                                    onClick={handleTestNotification}
                                    disabled={
                                        !notificationsEnabled ||
                                        testingNotification
                                    }
                                    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {testingNotification
                                        ? <Loader2 size={17} className="animate-spin" />
                                        : <BellRing size={17} />
                                    }

                                    {testingNotification
                                        ? 'Sending...'
                                        : 'Send Test Notification'
                                    }
                                </button>

                            </div>

                            {notificationsEnabled && (
                                <p className="mt-3 text-sm font-medium text-green-700">
                                    ✓ Browser notification permission is granted.
                                </p>
                            )}

                        </div>
                    </div>
                </div>

                <div className="mt-4">
                    <Message data={notificationMessage} />
                </div>

                <p className="mt-3 text-xs text-slate-500">
                    Notifications are delivered to the shop owner's registered browser.
                    Customers do not receive these notifications.
                </p>

            </section>

            {/* Change Password */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">

                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
                        <Lock size={21} />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Account Security
                        </h2>

                        <p className="text-sm text-slate-500">
                            Change your account password.
                        </p>
                    </div>
                </div>

                <Message data={passwordMessage} />

                <form
                    onSubmit={handlePasswordSubmit}
                    className="space-y-5"
                >

                    <div>
                        <label className={labelClass}>
                            Current Password
                        </label>

                        <input
                            type="password"
                            name="currentPassword"
                            value={passwords.currentPassword}
                            onChange={handlePasswordChange}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                New Password
                            </label>

                            <input
                                type="password"
                                name="newPassword"
                                value={passwords.newPassword}
                                onChange={handlePasswordChange}
                                className={inputClass}
                                minLength={6}
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                name="confirmPassword"
                                value={passwords.confirmPassword}
                                onChange={handlePasswordChange}
                                className={inputClass}
                                minLength={6}
                                required
                            />
                        </div>

                    </div>

                    <div className="flex justify-end">

                        <button
                            type="submit"
                            disabled={changingPassword}
                            className="flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                        >
                            {changingPassword
                                ? <Loader2 size={18} className="animate-spin" />
                                : <Lock size={18} />
                            }

                            {changingPassword
                                ? 'Updating...'
                                : 'Change Password'
                            }
                        </button>

                    </div>

                </form>
            </section>

        </div>
    );
};

export default SettingsPage;