import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function LabCreate() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [form, setForm] = useState({ patient_id: '', case_type: '', description: '', tooth_number: '', quadrant: '', material: '', shade: '', due_date: '', notes: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => { api.get('/patients?per_page=100').then(r => setPatients(r.data.data?.data ?? r.data.data)); }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/dental-lab', form);
            navigate('/lab');
        } catch (err) {
            alert(err.response?.data?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h4 className="mb-3">New Lab Case</h4>
            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6"><label className="form-label">Patient *</label><select className="form-select" value={form.patient_id} onChange={e => setForm({...form, patient_id: e.target.value})} required><option value="">Select patient</option>{patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}</select></div>
                <div className="col-md-6"><label className="form-label">Case Type *</label><input className="form-control" value={form.case_type} onChange={e => setForm({...form, case_type: e.target.value})} required placeholder="e.g. Crown, Bridge, Denture" /></div>
                <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows="2" value={form.description} onChange={e => setForm({...form, description: e.target.value})}></textarea></div>
                <div className="col-md-3"><label className="form-label">Tooth #</label><input type="number" min="1" max="32" className="form-control" value={form.tooth_number} onChange={e => setForm({...form, tooth_number: e.target.value})} /></div>
                <div className="col-md-3"><label className="form-label">Quadrant</label><select className="form-select" value={form.quadrant} onChange={e => setForm({...form, quadrant: e.target.value})}><option value="">Select</option><option value="UR">Upper Right</option><option value="UL">Upper Left</option><option value="LL">Lower Left</option><option value="LR">Lower Right</option></select></div>
                <div className="col-md-3"><label className="form-label">Material</label><input className="form-control" value={form.material} onChange={e => setForm({...form, material: e.target.value})} /></div>
                <div className="col-md-3"><label className="form-label">Shade</label><input className="form-control" value={form.shade} onChange={e => setForm({...form, shade: e.target.value})} /></div>
                <div className="col-md-6"><label className="form-label">Due Date</label><input type="date" className="form-control" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} /></div>
                <div className="col-md-6"><label className="form-label">Notes</label><textarea className="form-control" rows="2" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}></textarea></div>
                <div className="col-12"><button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Lab Case'}</button></div>
            </form>
        </div>
    );
}
