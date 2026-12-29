import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../contexts/AuthContext';

const STATUS_BADGE = { pending: 'secondary', in_progress: 'primary', completed: 'success', cancelled: 'danger' };
const STATUS_LABEL = { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

const fmtDate = v => (v ? String(v).substring(0, 10) : '-');

function Field({ label, value }) {
    return (
        <div className="col-sm-6 col-lg-4">
            <div className="text-muted small">{label}</div>
            <div className="fw-semibold">{value ?? '-'}</div>
        </div>
    );
}

export default function LabShow() {
    const { id } = useParams();
    const { user } = useAuth();
    const canEdit = ['admin', 'dentist'].includes(user?.role?.slug);
    const [labCase, setLabCase] = useState(null);
    const [technicians, setTechnicians] = useState([]);

    const load = () => api.get(`/dental-lab/${id}`).then(r => setLabCase(r.data.data));

    useEffect(() => {
        load();
        api.get('/dental-lab/technicians').then(r => setTechnicians(r.data.data ?? []));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const updateStatus = async status => {
        const { data: res } = await api.put(`/dental-lab/${id}/status`, { status });
        setLabCase(prev => ({ ...prev, ...res.data }));
    };

    const assignTechnician = async technicianId => {
        const { data: res } = await api.put(`/dental-lab/${id}/status`, {
            status: labCase.status,
            lab_technician_id: technicianId || null,
        });
        setLabCase(prev => ({ ...prev, ...res.data }));
    };

    if (!labCase) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h4 className="mb-0">Lab Case {labCase.case_number}</h4>
                <div className="d-flex align-items-center gap-2">
                    <span className={`badge bg-${STATUS_BADGE[labCase.status] || 'secondary'} fs-6`}>{STATUS_LABEL[labCase.status] || labCase.status}</span>
                    {canEdit && <Link to={`/lab/${id}/edit`} className="btn btn-sm btn-outline-primary"><i className="bi-pencil"></i> Edit</Link>}
                    <Link to="/lab" className="btn btn-sm btn-outline-secondary"><i className="bi-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="card mb-3">
                <div className="card-body">
                    <div className="row g-3">
                        <Field label="Patient" value={<Link to={`/patients/${labCase.patient?.id}`}>{labCase.patient?.first_name} {labCase.patient?.last_name}</Link>} />
                        <Field label="Case Type" value={labCase.case_type} />
                        <Field label="Tooth" value={labCase.tooth_number} />
                        <Field label="Quadrant" value={labCase.quadrant} />
                        <Field label="Material" value={labCase.material} />
                        <Field label="Shade" value={labCase.shade} />
                        <Field label="Dentist" value={labCase.dentist?.name} />
                        <Field label="Received" value={fmtDate(labCase.received_date)} />
                        <Field label="Due" value={fmtDate(labCase.due_date)} />
                        <Field label="Completed" value={fmtDate(labCase.completed_date)} />
                    </div>
                    <hr />
                    <div className="mb-2">
                        <div className="text-muted small">Description</div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{labCase.description || '-'}</div>
                    </div>
                    <div>
                        <div className="text-muted small">Notes</div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{labCase.notes || '-'}</div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-body">
                    <h6 className="mb-3">Lab Workflow</h6>
                    <div className="row g-3 align-items-end">
                        <div className="col-sm-6 col-md-4">
                            <label className="form-label">Lab Technician</label>
                            <select className="form-select" value={labCase.lab_technician_id || ''} onChange={e => assignTechnician(e.target.value)}>
                                <option value="">Unassigned</option>
                                {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div className="col-sm-6 col-md-4">
                            <label className="form-label d-block">Status</label>
                            <div className="d-flex flex-wrap gap-1">
                                {labCase.status === 'pending' && <button className="btn btn-sm btn-outline-primary" onClick={() => updateStatus('in_progress')}>Start</button>}
                                {labCase.status === 'in_progress' && <button className="btn btn-sm btn-outline-success" onClick={() => updateStatus('completed')}>Complete</button>}
                                {labCase.status === 'completed' && <button className="btn btn-sm btn-outline-warning" onClick={() => updateStatus('in_progress')}>Reopen</button>}
                                {labCase.status !== 'completed' && labCase.status !== 'cancelled' && <button className="btn btn-sm btn-outline-danger" onClick={() => updateStatus('cancelled')}>Cancel</button>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
