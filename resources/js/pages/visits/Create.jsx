import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';


export default function VisitCreate() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [form, setForm] = useState({ patient_id: '', chief_complaint: '', history_presenting_illness: '', clinical_findings: '', diagnosis: '', treatment_notes: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => { api.get('/patients?per_page=100').then(r => setPatients(r.data.data?.data ?? r.data.data ?? [])); }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/visits', { ...form, complaint: form.chief_complaint });
            navigate('/visits');
        } catch (err) {
            alert(err.response?.data?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h4 className="mb-3">New Visit</h4>
            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6"><label className="form-label">Patient *</label><select className="form-select" value={form.patient_id} onChange={e => setForm({...form, patient_id: e.target.value})} required><option value="">Select patient</option>{patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.hospital_id})</option>)}</select></div>
                <div className="col-12"><label className="form-label">Chief Complaint *</label><textarea className="form-control" rows="2" value={form.chief_complaint} onChange={e => setForm({ ...form, chief_complaint: e.target.value, complaint: e.target.value })} required></textarea></div>
                <div className="col-12"><label className="form-label">History of Presenting Illness</label><textarea className="form-control" rows="2" value={form.history_presenting_illness} onChange={e => setForm({...form, history_presenting_illness: e.target.value})}></textarea></div>
                <div className="col-12"><label className="form-label">Clinical Findings</label><textarea className="form-control" rows="2" value={form.clinical_findings} onChange={e => setForm({...form, clinical_findings: e.target.value})}></textarea></div>
                <div className="col-12"><label className="form-label">Diagnosis</label><textarea className="form-control" rows="2" value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})}></textarea></div>
                <div className="col-12"><label className="form-label">Treatment Notes</label><textarea className="form-control" rows="2" value={form.treatment_notes} onChange={e => setForm({...form, treatment_notes: e.target.value})}></textarea></div>
                <div className="col-12"><button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Visit'}</button></div>
            </form>
        </div>
    );
}
