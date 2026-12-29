import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../contexts/AuthContext';

const STAT = [
    { key: 'appointments_today', label: "Today's Appointments", icon: 'bi-calendar-check', color: 'primary', to: '/appointments' },
    { key: 'queue_waiting', label: 'Waiting in Queue', icon: 'bi-list-ol', color: 'info', to: '/queue' },
    { key: 'active_visits', label: 'Active Visits', icon: 'bi-journal-text', color: 'warning', to: '/visits' },
    { key: 'lab_pending', label: 'Lab Cases', icon: 'bi-tools', color: 'secondary', to: '/lab' },
    { key: 'xrays_pending', label: 'X-Ray Requests', icon: 'bi-x-ray', color: 'danger', to: '/xrays' },
    { key: 'treatment_plans', label: 'Treatment Plans', icon: 'bi-file-medical', color: 'success', to: '/treatment-plans' },
];

const ACTIONS = [
    { to: '/visits/create', label: 'New Visit', icon: 'bi-journal-plus' },
    { to: '/prescriptions/create', label: 'Prescribe', icon: 'bi-capsule' },
    { to: '/treatment-plans/create', label: 'Treatment Plan', icon: 'bi-file-medical' },
    { to: '/lab/create', label: 'Lab Case', icon: 'bi-tools' },
    { to: '/xrays/create', label: 'X-Ray', icon: 'bi-x-ray' },
];

// Horizontal clinical shortcuts so every clinical area is one click away.
const CLINICAL_LINKS = [
    { to: '/visits', label: 'Visits', icon: 'bi-journal-text' },
    { to: '/prescriptions', label: 'Prescriptions', icon: 'bi-capsule' },
    { to: '/treatment-plans', label: 'Treatment Plans', icon: 'bi-file-medical' },
    { to: '/lab', label: 'Lab Cases', icon: 'bi-tools' },
    { to: '/xrays', label: 'X-Rays', icon: 'bi-x-ray' },
    { to: '/patients', label: 'Patients', icon: 'bi-people' },
    { to: '/appointments', label: 'Appointments', icon: 'bi-calendar-check' },
    { to: '/queue', label: 'Queue', icon: 'bi-list-ol' },
];

const fmtDate = v => (v ? String(v).replace('T', ' ').substring(0, 16) : '-');
const patientName = p => (p ? `${p.first_name || ''} ${p.last_name || ''}`.trim() : '-');

export default function DentistWorkspace() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/dentist/workspace')
            .then(r => setData(r.data.data))
            .catch(() => setData(null))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-center py-5"><div className="spinner-border"></div></div>;

    const c = data?.counts || {};

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                <div>
                    <h4 className="mb-0">My Clinic</h4>
                    <small className="text-muted">
                        {data?.scope === 'mine' ? `Your clinical desk, ${user?.name}` : 'Whole-clinic clinical overview'}
                    </small>
                </div>
                <div className="d-flex flex-wrap gap-2">
                    {ACTIONS.map(a => (
                        <Link key={a.to} to={a.to} className="btn btn-sm btn-outline-primary">
                            <i className={`bi ${a.icon} me-1`}></i>{a.label}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="d-flex flex-nowrap gap-2 overflow-auto mb-3 pb-1">
                {CLINICAL_LINKS.map(l => (
                    <Link key={l.to} to={l.to} className="btn btn-sm btn-white border text-nowrap shadow-sm">
                        <i className={`bi ${l.icon} me-1 text-primary`}></i>{l.label}
                    </Link>
                ))}
            </div>

            <div className="row g-3 mb-4">
                {STAT.map(s => (
                    <div key={s.key} className="col-6 col-md-4 col-xl-2">
                        <Link to={s.to} className="text-decoration-none">
                            <div className={`card border-${s.color} border-start border-4 shadow-sm h-100`}>
                                <div className="card-body py-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 className="text-muted mb-1 small">{s.label}</h6>
                                            <h3 className="mb-0">{c[s.key] ?? 0}</h3>
                                        </div>
                                        <i className={`bi ${s.icon} fs-3 text-${s.color} opacity-50`}></i>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            <div className="row g-3">
                <div className="col-lg-7">
                    <div className="card shadow-sm h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span className="fw-semibold"><i className="bi bi-calendar-check me-1"></i>Today's Appointments</span>
                            <Link to="/appointments" className="small">View all</Link>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-sm table-hover mb-0 align-middle">
                                <thead><tr><th>Time</th><th>Patient</th><th>Type</th><th>Status</th></tr></thead>
                                <tbody>
                                    {(data?.appointments_today || []).map(a => (
                                        <tr key={a.id}>
                                            <td>{a.start_time || '-'}</td>
                                            <td><Link to={`/patients/${a.patient?.id}`}>{patientName(a.patient)}</Link></td>
                                            <td>{a.type || '-'}</td>
                                            <td><span className="badge bg-light text-dark">{a.status || '-'}</span></td>
                                        </tr>
                                    ))}
                                    {!data?.appointments_today?.length && <tr><td colSpan="4" className="text-center text-muted py-3">No appointments scheduled today.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-lg-5">
                    <div className="card shadow-sm h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span className="fw-semibold"><i className="bi bi-list-ol me-1"></i>Waiting in Queue</span>
                            <Link to="/queue" className="small">Manage</Link>
                        </div>
                        <ul className="list-group list-group-flush">
                            {(data?.queue_waiting || []).map(q => (
                                <li key={q.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <span>
                                        <span className={`badge me-2 bg-${q.priority === 'emergency' ? 'danger' : q.priority === 'urgent' ? 'warning text-dark' : 'secondary'}`}>{q.priority}</span>
                                        {patientName(q.patient)}
                                    </span>
                                    <span className="badge bg-light text-dark">{q.status}</span>
                                </li>
                            ))}
                            {!data?.queue_waiting?.length && <li className="list-group-item text-center text-muted py-3">Queue is empty.</li>}
                        </ul>
                    </div>
                </div>

                <div className="col-lg-7">
                    <div className="card shadow-sm h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span className="fw-semibold"><i className="bi bi-journal-text me-1"></i>Recent Visits</span>
                            <Link to="/visits" className="small">View all</Link>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-sm table-hover mb-0 align-middle">
                                <thead><tr><th>#</th><th>Patient</th><th>Date</th><th>Diagnosis</th></tr></thead>
                                <tbody>
                                    {(data?.recent_visits || []).map(v => (
                                        <tr key={v.id}>
                                            <td>{v.visit_number}</td>
                                            <td><Link to={`/patients/${v.patient?.id}`}>{patientName(v.patient)}</Link></td>
                                            <td>{fmtDate(v.arrival_time)}</td>
                                            <td className="text-truncate" style={{ maxWidth: 180 }} title={v.diagnosis || ''}>{v.diagnosis || '-'}</td>
                                        </tr>
                                    ))}
                                    {!data?.recent_visits?.length && <tr><td colSpan="4" className="text-center text-muted py-3">No recent visits.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-lg-5">
                    <div className="card shadow-sm h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span className="fw-semibold"><i className="bi bi-tools me-1"></i>Lab Cases &amp; X-Rays</span>
                        </div>
                        <ul className="list-group list-group-flush">
                            {(data?.lab_cases || []).map(l => (
                                <li key={l.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <span><i className="bi bi-tools me-1 text-secondary"></i>{l.case_number} · {patientName(l.patient)}</span>
                                    <span className="badge bg-secondary">{l.status}</span>
                                </li>
                            ))}
                            {(data?.xray_requests || []).map(x => (
                                <li key={x.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <span><i className="bi bi-x-ray me-1 text-danger"></i>{x.xray_type} · {patientName(x.patient)}</span>
                                    <span className="badge bg-danger">pending</span>
                                </li>
                            ))}
                            {!data?.lab_cases?.length && !data?.xray_requests?.length && <li className="list-group-item text-center text-muted py-3">Nothing pending.</li>}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
