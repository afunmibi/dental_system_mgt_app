import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';
import { downloadFile } from '../../utils/download';

export default function PatientShow() {
    const { formatMoney } = useSettings();
    const { id } = useParams();
    const [patient, setPatient] = useState(null);
    const [activeTab, setActiveTab] = useState('info');
    const [emailOpen, setEmailOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [emailMsg, setEmailMsg] = useState('');
    const [emailErr, setEmailErr] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => { api.get(`/patients/${id}`).then(r => { setPatient(r.data.data); setEmail(r.data.data?.email || ''); }); }, [id]);

    const sendReport = async e => {
        e.preventDefault();
        setSending(true); setEmailMsg(''); setEmailErr('');
        try {
            const r = await api.post(`/patients/${id}/report/email`, { email: email || undefined });
            setEmailMsg(r.data.message || 'Report sent.');
            setEmailOpen(false);
        } catch (err) {
            setEmailErr(err.response?.data?.message || 'Could not send the report.');
        } finally {
            setSending(false);
        }
    };

    if (!patient) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">{patient.first_name} {patient.last_name} <small className="text-muted fs-6">({patient.hospital_id})</small></h4>
                <div className="d-flex flex-wrap gap-1">
                    <div className="btn-group btn-group-sm">
                        <button className="btn btn-outline-danger" onClick={() => downloadFile(`/patients/${id}/report?format=pdf`, `patient-${patient.hospital_id}.pdf`)}><i className="bi bi-file-earmark-pdf me-1"></i>PDF</button>
                        <button className="btn btn-outline-success" onClick={() => downloadFile(`/patients/${id}/report?format=csv`, `patient-${patient.hospital_id}.csv`)}><i className="bi bi-filetype-csv me-1"></i>CSV</button>
                    </div>
                    <button className="btn btn-outline-dark btn-sm" onClick={() => { setEmailOpen(o => !o); setEmailErr(''); }}><i className="bi bi-envelope me-1"></i>Email Report</button>
                    <Link to={`/patients/${id}/edit`} className="btn btn-outline-primary btn-sm"><i className="bi-pencil"></i> Edit</Link>
                    <Link to={`/patients/${id}/dental-chart`} className="btn btn-outline-info btn-sm"><i className="bi-grid-3x3-gap"></i> Dental Chart</Link>
                </div>
            </div>

            {emailMsg && <div className="alert alert-success py-2"><i className="bi bi-check-circle me-1"></i>{emailMsg}</div>}
            {emailErr && <div className="alert alert-danger py-2"><i className="bi bi-exclamation-triangle me-1"></i>{emailErr}</div>}

            {emailOpen && (
                <div className="card mb-3">
                    <div className="card-body">
                        <h6 className="mb-2">Email this patient's report</h6>
                        <p className="text-muted small">The full clinical record is attached as a PDF. Leave blank to use the patient's email on file.</p>
                        <form className="row g-2 align-items-end" onSubmit={sendReport}>
                            <div className="col-sm-6 col-md-5">
                                <label className="form-label small">Recipient email</label>
                                <input type="email" className="form-control form-control-sm" value={email} onChange={e => setEmail(e.target.value)} placeholder="patient@example.com" />
                            </div>
                            <div className="col-sm-6 col-md-4">
                                <button className="btn btn-sm btn-primary" disabled={sending}>
                                    {sending ? 'Sending…' : 'Send Report'}
                                </button>
                                <button type="button" className="btn btn-sm btn-outline-secondary ms-1" onClick={() => setEmailOpen(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ul className="nav nav-tabs mb-3">
                <li className="nav-item"><button className={`nav-link ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>Info</button></li>
                <li className="nav-item"><button className={`nav-link ${activeTab === 'visits' ? 'active' : ''}`} onClick={() => setActiveTab('visits')}>Visits</button></li>
                <li className="nav-item"><button className={`nav-link ${activeTab === 'treatment' ? 'active' : ''}`} onClick={() => setActiveTab('treatment')}>Treatment Plans</button></li>
                <li className="nav-item"><button className={`nav-link ${activeTab === 'billing' ? 'active' : ''}`} onClick={() => setActiveTab('billing')}>Billing</button></li>
            </ul>

            {activeTab === 'info' && (
                <div className="row">
                    <div className="col-md-6">
                        <table className="table table-sm">
                            <tbody>
                                <tr><th>Phone</th><td>{patient.phone}</td></tr>
                                <tr><th>Email</th><td>{patient.email || '-'}</td></tr>
                                <tr><th>Gender</th><td>{patient.gender}</td></tr>
                                <tr><th>Date of Birth</th><td>{patient.date_of_birth?.split('T')[0] || '-'}</td></tr>
                                <tr><th>Blood Group</th><td>{patient.blood_group || '-'}</td></tr>
                                <tr><th>Address</th><td>{patient.address || '-'}</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div className="col-md-6">
                        <h6>Emergency Contact</h6>
                        <table className="table table-sm">
                            <tbody>
                                <tr><th>Name</th><td>{patient.emergency_contact_name || '-'}</td></tr>
                                <tr><th>Phone</th><td>{patient.emergency_contact_phone || '-'}</td></tr>
                            </tbody>
                        </table>
                        <h6 className="mt-3">Medical</h6>
                        <p><strong>Conditions:</strong> {patient.medical_history || 'None'}</p>
                        <p><strong>Allergies:</strong> {patient.allergies || 'None'}</p>
                    </div>
                </div>
            )}

            {activeTab === 'visits' && (
                <div>{patient.visits?.length ? (
                    <table className="table table-sm"><thead><tr><th>Date</th><th>Complaint</th><th>Status</th></tr></thead>
                        <tbody>{patient.visits.map(v => (
                            <tr key={v.id}><td>{(v.arrival_time || '').substring(0, 10)}</td><td>{v.complaint}</td><td>{v.status}</td></tr>
                        ))}</tbody></table>
                ) : <p className="text-muted">No visits recorded.</p>}</div>
            )}

            {activeTab === 'treatment' && (
                <div>{patient.treatmentPlans?.length ? (
                    <table className="table table-sm"><thead><tr><th>Plan #</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>{patient.treatmentPlans.map(tp => (
                            <tr key={tp.id}><td>{tp.plan_number}</td><td>{tp.created_at?.split('T')[0]}</td><td>{tp.status}</td><td><Link to={`/treatment-plans/${tp.id}`} className="btn btn-sm btn-outline-info"><i className="bi-eye"></i></Link></td></tr>
                        ))}</tbody></table>
                ) : <p className="text-muted">No treatment plans.</p>}</div>
            )}

            {activeTab === 'billing' && (
                <div>{patient.invoices?.length ? (
                    <table className="table table-sm"><thead><tr><th>Invoice #</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                        <tbody>{patient.invoices.map(inv => (
                            <tr key={inv.id}><td>{inv.invoice_number}</td><td>{inv.created_at?.split('T')[0]}</td><td>{formatMoney(inv.total)}</td><td>{inv.payment_status}</td></tr>
                        ))}</tbody></table>
                ) : <p className="text-muted">No invoices.</p>}</div>
            )}
        </div>
    );
}
