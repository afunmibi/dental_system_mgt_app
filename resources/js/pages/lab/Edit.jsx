import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../api';

export default function LabEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get(`/dental-lab/${id}`).then(r => {
            const c = r.data.data;
            setPatient(c.patient);
            setForm({
                case_type: c.case_type || '',
                description: c.description || '',
                tooth_number: c.tooth_number ?? '',
                quadrant: c.quadrant || '',
                material: c.material || '',
                shade: c.shade || '',
                due_date: c.due_date ? String(c.due_date).substring(0, 10) : '',
                notes: c.notes || '',
            });
        });
    }, [id]);

    const set = (key, value) => setForm(f => ({ ...f, [key]: value }));

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put(`/dental-lab/${id}`, form);
            navigate(`/lab/${id}`);
        } catch (err) {
            alert(err.response?.data?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    if (!form) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Edit Lab Case {patient && `– ${patient.first_name} ${patient.last_name}`}</h4>
                <Link to={`/lab/${id}`} className="btn btn-sm btn-outline-secondary"><i className="bi-arrow-left"></i> Back</Link>
            </div>
            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6"><label className="form-label">Case Type *</label><input className="form-control" value={form.case_type} onChange={e => set('case_type', e.target.value)} required placeholder="e.g. Crown, Bridge, Denture" /></div>
                <div className="col-md-3"><label className="form-label">Tooth #</label><input type="number" min="1" max="32" className="form-control" value={form.tooth_number} onChange={e => set('tooth_number', e.target.value)} /></div>
                <div className="col-md-3"><label className="form-label">Quadrant</label><select className="form-select" value={form.quadrant} onChange={e => set('quadrant', e.target.value)}><option value="">Select</option><option value="UR">Upper Right</option><option value="UL">Upper Left</option><option value="LL">Lower Left</option><option value="LR">Lower Right</option></select></div>
                <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows="2" value={form.description} onChange={e => set('description', e.target.value)}></textarea></div>
                <div className="col-md-3"><label className="form-label">Material</label><input className="form-control" value={form.material} onChange={e => set('material', e.target.value)} /></div>
                <div className="col-md-3"><label className="form-label">Shade</label><input className="form-control" value={form.shade} onChange={e => set('shade', e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label">Due Date</label><input type="date" className="form-control" value={form.due_date} onChange={e => set('due_date', e.target.value)} /></div>
                <div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows="2" value={form.notes} onChange={e => set('notes', e.target.value)}></textarea></div>
                <div className="col-12"><button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button></div>
            </form>
        </div>
    );
}
