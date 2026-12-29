import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api';

export default function PatientEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => { api.get(`/patients/${id}`).then(r => setForm(r.data.data)).finally(() => setLoading(false)); }, [id]);

    const handleSubmit = async e => {
        e.preventDefault();
        setSaving(true);
        try {
            // Send only the editable fields; the API validates this payload strictly.
            const payload = {
                first_name: form.first_name,
                last_name: form.last_name,
                date_of_birth: (form.date_of_birth || '').split('T')[0],
                gender: form.gender,
                phone: form.phone,
                email: form.email,
                address: form.address,
                emergency_contact_name: form.emergency_contact_name,
                emergency_contact_phone: form.emergency_contact_phone,
                blood_group: form.blood_group,
                medical_history: form.medical_history,
                allergies: form.allergies,
            };
            await api.put(`/patients/${id}`, payload);
            navigate(`/patients/${id}`);
        } catch (err) {
            alert(err.response?.data?.message || 'Error updating patient');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;
    if (!form) return <div className="alert alert-danger">Patient not found</div>;

    const update = (k, v) => setForm({...form, [k]: v});

    return (
        <div>
            <h4 className="mb-3">Edit Patient: {form.first_name} {form.last_name}</h4>
            <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-6"><label className="form-label">First Name *</label><input className="form-control" value={form.first_name} onChange={e => update('first_name', e.target.value)} required /></div>
                <div className="col-md-6"><label className="form-label">Last Name *</label><input className="form-control" value={form.last_name} onChange={e => update('last_name', e.target.value)} required /></div>
                <div className="col-md-4"><label className="form-label">Date of Birth</label><input type="date" className="form-control" value={form.date_of_birth?.split('T')[0]} onChange={e => update('date_of_birth', e.target.value)} /></div>
                <div className="col-md-4"><label className="form-label">Gender</label><select className="form-select" value={form.gender} onChange={e => update('gender', e.target.value)}><option value="male">Male</option><option value="female">Female</option></select></div>
                <div className="col-md-4"><label className="form-label">Blood Group</label><select className="form-select" value={form.blood_group} onChange={e => update('blood_group', e.target.value)}><option value="">Select</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select></div>
                <div className="col-md-6"><label className="form-label">Phone *</label><input className="form-control" value={form.phone} onChange={e => update('phone', e.target.value)} required /></div>
                <div className="col-md-6"><label className="form-label">Email</label><input type="email" className="form-control" value={form.email} onChange={e => update('email', e.target.value)} /></div>
                <div className="col-12"><label className="form-label">Address</label><textarea className="form-control" rows="2" value={form.address} onChange={e => update('address', e.target.value)}></textarea></div>
                <div className="col-md-6"><label className="form-label">Emergency Contact Name</label><input className="form-control" value={form.emergency_contact_name} onChange={e => update('emergency_contact_name', e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label">Emergency Contact Phone</label><input className="form-control" value={form.emergency_contact_phone} onChange={e => update('emergency_contact_phone', e.target.value)} /></div>
                <div className="col-12"><label className="form-label">Medical History</label><textarea className="form-control" rows="2" value={form.medical_history || ''} onChange={e => update('medical_history', e.target.value)}></textarea></div>
                <div className="col-12"><label className="form-label">Allergies</label><textarea className="form-control" rows="2" value={form.allergies} onChange={e => update('allergies', e.target.value)}></textarea></div>
                <div className="col-12"><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Update Patient'}</button></div>
            </form>
        </div>
    );
}
