import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';

const DEMO_ACCOUNTS = [
    { role: 'Administrator', username: 'admin', password: 'password' },
    { role: 'Dentist', username: 'drsmith', password: 'password' },
    { role: 'Receptionist', username: 'clara', password: 'password' },
    { role: 'Accountant', username: 'david', password: 'password' },
];

export default function Login() {
    const { login } = useAuth();
    const { settings } = useSettings();
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showAccounts, setShowAccounts] = useState(false);

    const fillAccount = account => {
        setForm({ username: account.username, password: account.password });
        setError('');
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(form.username, form.password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
            <div className="w-100" style={{ maxWidth: 420 }}>
                <div className="card shadow">
                    <div className="card-body p-4">
                        <h3 className="text-center mb-1">🦷 {settings.hospital_name}</h3>
                        {(settings.hospital_address || settings.hospital_phone) && (
                            <p className="text-center text-muted small mb-4">
                                {settings.hospital_address}
                                {settings.hospital_address && settings.hospital_phone && ' · '}
                                {settings.hospital_phone}
                            </p>
                        )}
                        {error && <div className="alert alert-danger py-2">{error}</div>}
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label">Username</label>
                                <input className="form-control" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Password</label>
                                <input type="password" className="form-control" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                            </div>
                            <button className="btn btn-primary w-100" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
                        </form>

                        <div className="text-center mt-3">
                            <button
                                type="button"
                                className="btn btn-link btn-sm text-decoration-none p-0"
                                onClick={() => setShowAccounts(v => !v)}
                            >
                                {showAccounts ? 'Hide demo login details' : 'Show demo login details'}
                            </button>
                        </div>

                        {showAccounts && (
                            <div className="border rounded bg-light p-2 mt-2">
                                <div className="small text-muted mb-2">
                                    Demo accounts — click one to fill the form:
                                </div>
                                <div className="list-group list-group-flush">
                                    {DEMO_ACCOUNTS.map(account => (
                                        <button
                                            key={account.username}
                                            type="button"
                                            className="list-group-item list-group-item-action d-flex justify-content-between align-items-center px-2 py-1 bg-transparent"
                                            onClick={() => fillAccount(account)}
                                        >
                                            <span className="small fw-semibold">{account.role}</span>
                                            <span className="small text-muted">
                                                {account.username} / {account.password}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                                <div className="small text-muted mt-2">
                                    Every demo user shares the password <code>password</code>.
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <p className="text-center text-muted small mt-3">Hospital Management System</p>
            </div>
        </div>
    );
}
