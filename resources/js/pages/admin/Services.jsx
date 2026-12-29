import { useState, useEffect, useMemo } from 'react';
import api from '../../api';

const TABS = [
    { key: 'charges', label: 'Service Charges', icon: 'bi-receipt' },
    { key: 'treatments', label: 'Treatment Fees', icon: 'bi-heart-pulse' },
    { key: 'drugs', label: 'Drugs & Prices', icon: 'bi-capsule' },
];

const CHARGE_TYPES = ['consultation', 'procedure', 'emergency', 'follow_up', 'laboratory', 'radiology', 'penalty', 'misc'];
const TREATMENT_CATEGORIES = ['Examination', 'Restorative', 'Endodontics', 'Periodontics', 'Prosthodontics', 'Orthodontics', 'Oral Surgery', 'Implants', 'Cosmetic', 'Pediatric', 'Radiology', 'Other'];
const DRUG_FORMS = ['Tablet', 'Capsule', 'Syrup', 'Suspension', 'Injection', 'Cream', 'Gel', 'Ointment', 'Drops', 'Mouthwash', 'Solution', 'Powder'];
const DRUG_CATEGORIES = ['Antibiotic', 'Analgesic', 'Anti-inflammatory', 'Antiseptic', 'Anaesthetic', 'Antifungal', 'Antiviral', 'Supplement', 'Other'];

const titleCase = v => (v ? v.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : v);

export default function Services() {
    const [tab, setTab] = useState('charges');
    const [charges, setCharges] = useState([]);
    const [treatments, setTreatments] = useState([]);
    const [drugs, setDrugs] = useState([]);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

    const load = () => {
        api.get('/service-charges').then(r => setCharges(r.data.data ?? []));
        api.get('/treatments').then(r => setTreatments(r.data.data ?? []));
        api.get('/drugs').then(r => setDrugs(r.data.data ?? []));
    };
    useEffect(load, []);

    const flash = m => { setMsg(m); setErr(''); setTimeout(() => setMsg(''), 2500); };
    const fail = e => { setErr(e.response?.data?.message || 'Could not save.'); setMsg(''); };

    const createCharge = async (row) => {
        if (!row.name) return;
        try {
            await api.post('/service-charges', { name: row.name, type: row.type || 'misc', amount: row.amount || 0 });
            flash('Service charge added'); load();
        } catch (e) { fail(e); }
    };
    const updateCharge = async (row) => {
        try {
            await api.put(`/service-charges/${row.id}`, { amount: row.amount });
            flash('Service charge saved'); load();
        } catch (e) { fail(e); }
    };

    const createTreatment = async (row) => {
        if (!row.name) return;
        try {
            await api.post('/treatments', { name: row.name, category: row.category, description: row.description, fee: row.fee || 0 });
            flash('Treatment added'); load();
        } catch (e) { fail(e); }
    };
    const updateTreatment = async (row) => {
        try {
            await api.put(`/treatments/${row.id}`, { name: row.name, category: row.category, fee: row.fee, is_active: true });
            flash('Treatment fee updated'); load();
        } catch (e) { fail(e); }
    };
    const deactivateTreatment = async id => {
        try { await api.delete(`/treatments/${id}`); flash('Treatment deactivated'); load(); } catch (e) { fail(e); }
    };

    const createDrug = async (row) => {
        if (!row.name) return;
        try {
            await api.post('/drugs', { name: row.name, strength: row.strength, form: row.form, category: row.category, unit_price: row.unit_price || 0, is_active: true });
            flash('Drug added'); load();
        } catch (e) { fail(e); }
    };
    const updateDrug = async (row) => {
        try {
            await api.put(`/drugs/${row.id}`, { name: row.name, strength: row.strength, form: row.form, category: row.category, unit_price: row.unit_price, is_active: true });
            flash('Drug updated'); load();
        } catch (e) { fail(e); }
    };
    const removeDrug = async id => {
        try { await api.delete(`/drugs/${id}`); flash('Drug removed'); load(); } catch (e) { fail(e); }
    };

    return (
        <div>
            <h4 className="mb-1">Services &amp; Prices</h4>
            <p className="text-muted small">Set the fees charged for services, treatments and drugs. These prices feed billing and prescriptions.</p>
            {msg && <div className="alert alert-success py-2">{msg}</div>}
            {err && <div className="alert alert-danger py-2">{err}</div>}

            <ul className="nav nav-tabs mb-3">
                {TABS.map(t => (
                    <li key={t.key} className="nav-item">
                        <button className={`nav-link ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
                            <i className={`bi ${t.icon} me-1`}></i>{t.label}
                        </button>
                    </li>
                ))}
            </ul>

            {tab === 'charges' && <ChargesTab charges={charges} setCharges={setCharges} createCharge={createCharge} updateCharge={updateCharge} />}
            {tab === 'treatments' && <TreatmentsTab treatments={treatments} setTreatments={setTreatments} createTreatment={createTreatment} updateTreatment={updateTreatment} deactivateTreatment={deactivateTreatment} />}
            {tab === 'drugs' && <DrugsTab drugs={drugs} setDrugs={setDrugs} createDrug={createDrug} updateDrug={updateDrug} removeDrug={removeDrug} />}
        </div>
    );
}

function SearchBox({ value, onChange, placeholder }) {
    return (
        <div className="input-group input-group-sm mb-2" style={{ maxWidth: 320 }}>
            <span className="input-group-text"><i className="bi bi-search"></i></span>
            <input className="form-control" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
            {value && <button className="btn btn-outline-secondary" type="button" onClick={() => onChange('')}><i className="bi bi-x-lg"></i></button>}
        </div>
    );
}

const matches = (query, ...fields) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return fields.some(f => String(f ?? '').toLowerCase().includes(q));
};

function ChargesTab({ charges, setCharges, createCharge, updateCharge }) {
    const blank = { name: '', type: 'consultation', amount: '' };
    const [draft, setDraft] = useState(blank);
    const [query, setQuery] = useState('');
    const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));

    const rows = useMemo(() => charges.filter(c => matches(query, c.name, c.type)), [charges, query]);
    const patch = (id, patchObj) => setCharges(prev => prev.map(x => (x.id === id ? { ...x, ...patchObj } : x)));

    return (
        <div>
            <div className="card mb-3"><div className="card-body">
                <h6 className="mb-3">Add a service charge</h6>
                <div className="row g-2 align-items-end">
                    <div className="col-md-5"><label className="form-label small">Name *</label><input className="form-control form-control-sm" value={draft.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Consultation Fee" /></div>
                    <div className="col-md-3"><label className="form-label small">Type</label><select className="form-select form-select-sm" value={draft.type} onChange={e => set('type', e.target.value)}>{CHARGE_TYPES.map(t => <option key={t} value={t}>{titleCase(t)}</option>)}</select></div>
                    <div className="col-md-2"><label className="form-label small">Amount</label><input type="number" min="0" step="0.01" className="form-control form-control-sm" value={draft.amount} onChange={e => set('amount', e.target.value)} /></div>
                    <div className="col-md-2"><button className="btn btn-sm btn-primary w-100" onClick={async () => { await createCharge(draft); setDraft(blank); }}>Add</button></div>
                </div>
            </div></div>

            <SearchBox value={query} onChange={setQuery} placeholder="Search service charges by name or type…" />
            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead><tr><th>Name</th><th>Type</th><th style={{ width: 160 }}>Amount</th><th></th></tr></thead>
                    <tbody>
                        {rows.length === 0 && <tr><td colSpan="4" className="text-muted">{charges.length ? 'No match for your search.' : 'No service charges yet.'}</td></tr>}
                        {rows.map(c => (
                            <tr key={c.id}>
                                <td>{c.name}</td>
                                <td><span className="badge bg-light text-dark">{titleCase(c.type)}</span></td>
                                <td><input type="number" min="0" step="0.01" className="form-control form-control-sm" value={c.amount} onChange={e => patch(c.id, { amount: e.target.value })} /></td>
                                <td><button className="btn btn-sm btn-outline-primary" onClick={() => updateCharge(c)}>Save</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function TreatmentsTab({ treatments, setTreatments, createTreatment, updateTreatment, deactivateTreatment }) {
    const blank = { name: '', category: 'Restorative', description: '', fee: '' };
    const [draft, setDraft] = useState(blank);
    const [query, setQuery] = useState('');
    const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));

    const rows = useMemo(() => treatments.filter(t => matches(query, t.name, t.category)), [treatments, query]);
    const patch = (id, patchObj) => setTreatments(prev => prev.map(x => (x.id === id ? { ...x, ...patchObj } : x)));

    return (
        <div>
            <div className="card mb-3"><div className="card-body">
                <h6 className="mb-3">Add a treatment fee</h6>
                <div className="row g-2 align-items-end">
                    <div className="col-md-4"><label className="form-label small">Treatment *</label><input className="form-control form-control-sm" value={draft.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Composite Filling" /></div>
                    <div className="col-md-3"><label className="form-label small">Category</label><select className="form-select form-select-sm" value={draft.category} onChange={e => set('category', e.target.value)}>{TREATMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    <div className="col-md-2"><label className="form-label small">Fee</label><input type="number" min="0" step="0.01" className="form-control form-control-sm" value={draft.fee} onChange={e => set('fee', e.target.value)} /></div>
                    <div className="col-md-3"><label className="form-label small">Description</label><input className="form-control form-control-sm" value={draft.description} onChange={e => set('description', e.target.value)} /></div>
                    <div className="col-12 text-end"><button className="btn btn-sm btn-primary" onClick={async () => { await createTreatment(draft); setDraft(blank); }}>Add Treatment</button></div>
                </div>
            </div></div>

            <SearchBox value={query} onChange={setQuery} placeholder="Search treatments by name or category…" />
            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead><tr><th>Treatment</th><th style={{ width: 180 }}>Category</th><th style={{ width: 150 }}>Fee</th><th></th></tr></thead>
                    <tbody>
                        {rows.length === 0 && <tr><td colSpan="4" className="text-muted">{treatments.length ? 'No match for your search.' : 'No treatments yet.'}</td></tr>}
                        {rows.map(t => (
                            <tr key={t.id}>
                                <td><input className="form-control form-control-sm" value={t.name} onChange={e => patch(t.id, { name: e.target.value })} /></td>
                                <td>
                                    <select className="form-select form-select-sm" value={t.category} onChange={e => patch(t.id, { category: e.target.value })}>
                                        {!TREATMENT_CATEGORIES.includes(t.category) && t.category && <option value={t.category}>{t.category}</option>}
                                        {TREATMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </td>
                                <td><input type="number" min="0" step="0.01" className="form-control form-control-sm" value={t.fee} onChange={e => patch(t.id, { fee: e.target.value })} /></td>
                                <td className="text-nowrap">
                                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => updateTreatment(t)}>Save</button>
                                    <button className="btn btn-sm btn-outline-danger" title="Deactivate" onClick={() => deactivateTreatment(t.id)}><i className="bi bi-archive"></i></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function DrugsTab({ drugs, setDrugs, createDrug, updateDrug, removeDrug }) {
    const blank = { name: '', strength: '', form: 'Tablet', category: '', unit_price: '' };
    const [draft, setDraft] = useState(blank);
    const [query, setQuery] = useState('');
    const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));

    const rows = useMemo(() => drugs.filter(d => matches(query, d.name, d.strength, d.form, d.category)), [drugs, query]);
    const patch = (id, patchObj) => setDrugs(prev => prev.map(x => (x.id === id ? { ...x, ...patchObj } : x)));

    return (
        <div>
            <div className="card mb-3"><div className="card-body">
                <h6 className="mb-3">Add a drug</h6>
                <div className="row g-2 align-items-end">
                    <div className="col-md-3"><label className="form-label small">Name *</label><input className="form-control form-control-sm" value={draft.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Amoxicillin" /></div>
                    <div className="col-md-2"><label className="form-label small">Strength</label><input className="form-control form-control-sm" value={draft.strength} onChange={e => set('strength', e.target.value)} placeholder="500mg" /></div>
                    <div className="col-md-2"><label className="form-label small">Form</label><select className="form-select form-select-sm" value={draft.form} onChange={e => set('form', e.target.value)}>{DRUG_FORMS.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
                    <div className="col-md-2"><label className="form-label small">Category</label><select className="form-select form-select-sm" value={draft.category} onChange={e => set('category', e.target.value)}><option value="">Select</option>{DRUG_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    <div className="col-md-2"><label className="form-label small">Unit Price</label><input type="number" min="0" step="0.01" className="form-control form-control-sm" value={draft.unit_price} onChange={e => set('unit_price', e.target.value)} /></div>
                    <div className="col-md-1"><button className="btn btn-sm btn-primary w-100" onClick={async () => { await createDrug(draft); setDraft(blank); }}>Add</button></div>
                </div>
            </div></div>

            <SearchBox value={query} onChange={setQuery} placeholder="Search drugs by name, strength, form or category…" />
            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead><tr><th>Drug</th><th>Strength</th><th>Form</th><th>Category</th><th style={{ width: 150 }}>Unit Price</th><th></th></tr></thead>
                    <tbody>
                        {rows.length === 0 && <tr><td colSpan="6" className="text-muted">{drugs.length ? 'No match for your search.' : 'No drugs yet.'}</td></tr>}
                        {rows.map(d => (
                            <tr key={d.id}>
                                <td><input className="form-control form-control-sm" value={d.name} onChange={e => patch(d.id, { name: e.target.value })} /></td>
                                <td><input className="form-control form-control-sm" value={d.strength || ''} onChange={e => patch(d.id, { strength: e.target.value })} /></td>
                                <td><input className="form-control form-control-sm" value={d.form || ''} onChange={e => patch(d.id, { form: e.target.value })} /></td>
                                <td><input className="form-control form-control-sm" value={d.category || ''} onChange={e => patch(d.id, { category: e.target.value })} /></td>
                                <td><input type="number" min="0" step="0.01" className="form-control form-control-sm" value={d.unit_price} onChange={e => patch(d.id, { unit_price: e.target.value })} /></td>
                                <td className="text-nowrap">
                                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => updateDrug(d)}>Save</button>
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => removeDrug(d.id)}><i className="bi-trash"></i></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
