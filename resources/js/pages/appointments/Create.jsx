import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function AppointmentCreate() {
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState({ patient_id: '', doctor_id: '', appointment_date: '', start_time: '', end_time: '', type: 'consultation', notes: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/patients?per_page=100').then(r => setPatients(r.data.data?.data ?? r.data.data ?? []));
        api.get('/queue/doctors').then(r => setDoctors(r.data.data ?? []));
    }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/appointments', form);
            navigate('/appointments');
        } catch (err) {
            alert(err.response?.data?.message || 'Error creating appointment');
        } finally {
            setLoading(false);
        }
    };

    const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

    // Auto-fill end time 30 minutes after start time if not set.
    const handleStartTime = value => {
        if (!value) return update('start_time', '');
        const [h, m] = value.split(':').map(Number);
        const end = new Date(2000, 0, 1, h, m + 30);
        const endStr = `${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`;
        setForm(f => ({ ...f, start_time: value, end_time: f.end_time || endStr }));
    };

    return (
        <div>
            <h4 className="mb-3">New Appointment</h4>
            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6"><label className="form-label">Patient *</label><select className="form-select" value={form.patient_id} onChange={e => update('patient_id', e.target.value)} required><option value="">Select patient</option>{patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.hospital_id})</option>)}</select></div>
                <div className="col-md-6"><label className="form-label">Doctor *</label><select className="form-select" value={form.doctor_id} onChange={e => update('doctor_id', e.target.value)} required><option value="">Select doctor</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
                <div className="col-md-4"><label className="form-label">Date *</label><input type="date" className="form-control" value={form.appointment_date} onChange={e => update('appointment_date', e.target.value)} required /></div>
                <div className="col-md-4"><label className="form-label">Start Time *</label><input type="time" className="form-control" value={form.start_time} onChange={e => handleStartTime(e.target.value)} required /></div>
                <div className="col-md-4"><label className="form-label">End Time *</label><input type="time" className="form-control" value={form.end_time} onChange={e => update('end_time', e.target.value)} required /></div>
                <div className="col-md-4"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => update('type', e.target.value)}><option value="consultation">Consultation</option><option value="follow_up">Follow Up</option><option value="emergency">Emergency</option><option value="surgery">Surgery</option><option value="procedure">Procedure</option><option value="review">Review</option></select></div>
                <div className="col-12"><label className="form-label">Notes</label><textarea className="form-control" rows="2" value={form.notes} onChange={e => update('notes', e.target.value)}></textarea></div>
                <div className="col-12"><button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Appointment'}</button></div>
            </form>
        </div>
    );
}
