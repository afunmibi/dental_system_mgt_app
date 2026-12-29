import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

const blankItem = { drug_id: '', drug_name: '', dosage: '', frequency: '', duration: '', quantity: '', notes: '' };

export default function PrescriptionCreate() {
    const navigate = useNavigate();
    const { formatMoney } = useSettings();
    const [patients, setPatients] = useState([]);
    const [drugs, setDrugs] = useState([]);
    const [form, setForm] = useState({ patient_id: '', notes: '', items: [{ ...blankItem }] });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/patients?per_page=100').then(r => setPatients(r.data.data?.data ?? r.data.data ?? []));
        api.get('/drugs?active_only=1').then(r => setDrugs(r.data.data ?? []));
    }, []);

    const addItem = () => setForm({ ...form, items: [...form.items, { ...blankItem }] });
    const removeItem = i => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) });
    const updateItem = (i, k, v) => {
        const items = [...form.items];
        items[i] = { ...items[i], [k]: v };
        setForm({ ...form, items });
    };
    const pickDrug = (i, drugId) => {
        const drug = drugs.find(d => String(d.id) === String(drugId));
        const items = [...form.items];
        items[i] = { ...items[i], drug_id: drugId, drug_name: drug?.name ?? '' };
        setForm({ ...form, items });
    };

    const total = form.items.reduce((s, it) => {
        const drug = drugs.find(d => String(d.id) === String(it.drug_id));
        return s + (drug ? Number(drug.unit_price) * Math.max(1, parseInt(it.quantity, 10) || 0) : 0);
    }, 0);

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/prescriptions', form);
            navigate('/prescriptions');
        } catch (err) {
            alert(err.response?.data?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h4 className="mb-3">New Prescription</h4>
            <form onSubmit={handleSubmit}>
                <div className="row g-3 mb-3">
                    <div className="col-md-6"><label className="form-label">Patient *</label><select className="form-select" value={form.patient_id} onChange={e => setForm({ ...form, patient_id: e.target.value })} required><option value="">Select patient</option>{patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}</select></div>
                    <div className="col-md-6"><label className="form-label">Notes</label><input className="form-control" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></div>
                </div>
                <h6>Drugs</h6>
                {form.items.map((item, i) => (
                    <div key={i} className="row g-2 mb-2 align-items-end border-bottom pb-2">
                        <div className="col-md-4"><label className="form-label small mb-0">Drug *</label>
                            <select className="form-select form-select-sm" value={item.drug_id} onChange={e => pickDrug(i, e.target.value)} required>
                                <option value="">Select drug</option>
                                {drugs.map(d => <option key={d.id} value={d.id}>{d.name}{d.strength ? ` ${d.strength}` : ''} — {formatMoney(d.unit_price)}</option>)}
                            </select>
                        </div>
                        <div className="col-md-2"><label className="form-label small mb-0">Dosage</label><input className="form-control form-control-sm" placeholder="e.g. 1 tab" value={item.dosage} onChange={e => updateItem(i, 'dosage', e.target.value)} required /></div>
                        <div className="col-md-2"><label className="form-label small mb-0">Frequency</label><input className="form-control form-control-sm" placeholder="e.g. 8 hourly" value={item.frequency} onChange={e => updateItem(i, 'frequency', e.target.value)} required /></div>
                        <div className="col-md-1"><label className="form-label small mb-0">Qty</label><input className="form-control form-control-sm" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} required /></div>
                        <div className="col-md-1"><label className="form-label small mb-0">Days</label><input className="form-control form-control-sm" value={item.duration} onChange={e => updateItem(i, 'duration', e.target.value)} required /></div>
                        <div className="col-md-2">{form.items.length > 1 && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeItem(i)}><i className="bi-trash"></i></button>}</div>
                    </div>
                ))}
                <button type="button" className="btn btn-sm btn-outline-secondary mb-3 mt-2" onClick={addItem}><i className="bi-plus"></i> Add Drug</button>
                <div className="d-flex align-items-center gap-3">
                    <button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Prescription'}</button>
                    <span className="text-muted">Estimated drug cost: <strong>{formatMoney(total)}</strong></span>
                </div>
            </form>
        </div>
    );
}
