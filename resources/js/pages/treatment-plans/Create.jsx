import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

export default function TreatmentPlanCreate() {
    const { currencySymbol } = useSettings();
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [treatments, setTreatments] = useState([]);
    const [form, setForm] = useState({ patient_id: '', diagnosis: '', notes: '', items: [{ dental_treatment_id: '', tooth_number: '', quantity: 1 }] });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/patients?per_page=100').then(r => setPatients(r.data.data?.data ?? r.data.data ?? []));
        api.get('/treatments').then(r => setTreatments(r.data.data ?? []));
    }, []);

    const addItem = () => setForm({ ...form, items: [...form.items, { dental_treatment_id: '', tooth_number: '', quantity: 1 }] });
    const removeItem = i => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) });
    const updateItem = (i, k, v) => {
        const items = [...form.items];
        items[i] = { ...items[i], [k]: v };
        setForm({ ...form, items });
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/treatment-plans', form);
            navigate('/treatment-plans');
        } catch (err) {
            alert(err.response?.data?.message || 'Error creating plan');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h4 className="mb-3">New Treatment Plan</h4>
            <form onSubmit={handleSubmit}>
                <div className="row g-3 mb-3">
                    <div className="col-md-6"><label className="form-label">Patient *</label><select className="form-select" value={form.patient_id} onChange={e => setForm({...form, patient_id: e.target.value})} required><option value="">Select patient</option>{patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}</select></div>
                    <div className="col-md-6"><label className="form-label">Diagnosis</label><input className="form-control" value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} /></div>
                    <div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows="2" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}></textarea></div>
                </div>
                <h6>Treatment Items</h6>
                {form.items.map((item, i) => (
                    <div key={i} className="row g-2 mb-2 align-items-end">
                        <div className="col-md-5">
                            <select className="form-select form-select-sm" value={item.dental_treatment_id} onChange={e => updateItem(i, 'dental_treatment_id', e.target.value)} required>
                                <option value="">Select treatment</option>
                                {treatments.map(t => <option key={t.id} value={t.id}>{t.name} — {currencySymbol}{t.fee}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3"><input type="number" min="1" max="32" className="form-control form-control-sm" placeholder="Tooth # (optional)" value={item.tooth_number} onChange={e => updateItem(i, 'tooth_number', e.target.value)} /></div>
                        <div className="col-md-2"><input type="number" min="1" className="form-control form-control-sm" placeholder="Qty" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} required /></div>
                        <div className="col-md-2">{form.items.length > 1 && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeItem(i)}><i className="bi-trash"></i></button>}</div>
                    </div>
                ))}
                <button type="button" className="btn btn-sm btn-outline-secondary mb-3" onClick={addItem}><i className="bi-plus"></i> Add Item</button>
                <div><button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Plan'}</button></div>
            </form>
        </div>
    );
}
