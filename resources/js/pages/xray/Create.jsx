import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function XrayCreate() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [form, setForm] = useState({ patient_id: '', xray_type: '', tooth_number: '', quadrant: '', clinical_finding: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => { api.get('/patients?per_page=100').then(r => setPatients(r.data.data?.data ?? r.data.data)); }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/xrays', form);
            navigate('/xrays');
        } catch (err) {
            alert(err.response?.data?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h4 className="mb-3">New X-Ray Request</h4>
            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6"><label className="form-label">Patient *</label><select className="form-select" value={form.patient_id} onChange={e => setForm({...form, patient_id: e.target.value})} required><option value="">Select patient</option>{patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}</select></div>
                <div className="col-md-6"><label className="form-label">X-Ray Type *</label><input className="form-control" value={form.xray_type} onChange={e => setForm({...form, xray_type: e.target.value})} required placeholder="e.g. Periapical, Panoramic, CBCT, Bitewing" /></div>
                <div className="col-md-4"><label className="form-label">Tooth #</label><input type="number" min="1" max="32" className="form-control" value={form.tooth_number} onChange={e => setForm({...form, tooth_number: e.target.value})} /></div>
                <div className="col-md-4"><label className="form-label">Quadrant</label><select className="form-select" value={form.quadrant} onChange={e => setForm({...form, quadrant: e.target.value})}><option value="">Select</option><option value="UR">Upper Right</option><option value="UL">Upper Left</option><option value="LL">Lower Left</option><option value="LR">Lower Right</option></select></div>
                <div className="col-12"><label className="form-label">Clinical Finding</label><textarea className="form-control" rows="2" value={form.clinical_finding} onChange={e => setForm({...form, clinical_finding: e.target.value})}></textarea></div>
                <div className="col-12"><button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create X-Ray Request'}</button></div>
            </form>
        </div>
    );
}
