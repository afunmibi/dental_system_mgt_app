import { useState, useEffect } from 'react';
import api from '../../api';

// Settings that drive global branding across the app (sidebar, login, invoices).
const SETTING_FIELDS = [
    { key: 'hospital_name', label: 'Hospital Name', placeholder: 'e.g. Dental Specialist Hospital', required: true },
    { key: 'hospital_address', label: 'Hospital Address', placeholder: 'Street, City, State' },
    { key: 'hospital_phone', label: 'Hospital Phone', placeholder: '+234 ...' },
    { key: 'hospital_email', label: 'Hospital Email', placeholder: 'info@...', type: 'email' },
];

const CURRENCIES = ['NGN', 'USD', 'EUR', 'GBP', 'GHS', 'KES', 'ZAR'];

export default function AdminSettings() {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savedMsg, setSavedMsg] = useState('');

    useEffect(() => { api.get('/admin/settings').then(r => setSettings(r.data.data)).finally(() => setLoading(false)); }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        setSaving(true);
        setSavedMsg('');
        try {
            await api.put('/admin/settings', { settings: Object.entries(settings).map(([key, value]) => ({ key, value })) });
            setSavedMsg('Settings saved — branding updated across the app.');
        } catch (err) { setSavedMsg(err.response?.data?.message || 'Error saving settings'); }
        finally { setSaving(false); }
    };

    const update = (k, v) => setSettings(s => ({ ...s, [k]: v }));

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div className="row g-3">
            <div className="col-12 col-lg-8">
                <h4 className="mb-3">Global Settings</h4>
                <form onSubmit={handleSubmit}>
                    <div className="card mb-3">
                        <div className="card-header">Hospital Branding <small className="text-muted d-block">Shown on the login page, sidebar and printed documents</small></div>
                        <div className="card-body">
                            {SETTING_FIELDS.map(f => (
                                <div className="mb-3" key={f.key}>
                                    <label className="form-label">{f.label}{f.required && ' *'}</label>
                                    <input
                                        type={f.type || 'text'}
                                        className="form-control"
                                        placeholder={f.placeholder}
                                        required={f.required}
                                        value={settings[f.key] ?? ''}
                                        onChange={e => update(f.key, e.target.value)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card mb-3">
                        <div className="card-header">Localization</div>
                        <div className="card-body">
                            <div className="mb-3" style={{ maxWidth: 280 }}>
                                <label className="form-label">Currency</label>
                                <select className="form-select" value={settings.currency ?? 'NGN'} onChange={e => update('currency', e.target.value)}>
                                    {CURRENCIES.map(c => <option key={c} value={c}>{c === 'NGN' ? 'NGN — Nigerian Naira (₦)' : c}</option>)}
                                </select>
                                <div className="form-text">All money amounts across the app use this currency.</div>
                            </div>
                        </div>
                    </div>

                    {savedMsg && <div className="alert alert-success py-2">{savedMsg}</div>}
                    <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
                </form>
            </div>
            <div className="col-12 col-lg-4">
                <h4 className="mb-3">Other Settings</h4>
                <div className="card">
                    <div className="card-header">Advanced (key/value)</div>
                    <div className="card-body">
                        {Object.entries(settings).filter(([k]) => !SETTING_FIELDS.some(f => f.key === k) && k !== 'currency').length === 0
                            ? <p className="text-muted small mb-0">No additional settings configured.</p>
                            : Object.entries(settings).filter(([k]) => !SETTING_FIELDS.some(f => f.key === k) && k !== 'currency').map(([key, value]) => (
                                <div key={key} className="mb-2">
                                    <label className="form-label text-capitalize small">{key.replace(/_/g, ' ')}</label>
                                    <input className="form-control form-control-sm" value={value ?? ''} onChange={e => update(key, e.target.value)} />
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
