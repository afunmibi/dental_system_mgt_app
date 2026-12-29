import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';

const STATUS_BADGE = {
    registered: 'secondary',
    waiting: 'info',
    in_progress: 'primary',
    completed: 'success',
    cancelled: 'danger',
};

const TYPE_LABEL = { outpatient: 'Outpatient', emergency: 'Emergency', follow_up: 'Follow-up' };

export default function VisitIndex() {
    const { user } = useAuth();
    const { formatMoney } = useSettings();
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busyId, setBusyId] = useState(null);

    const canDischarge = ['admin', 'dentist', 'dental_nurse'].includes(user?.role?.slug);

    const load = () => api.get('/visits').then(r => setVisits(r.data.data?.data ?? r.data.data)).finally(() => setLoading(false));

    useEffect(() => { load(); }, []);

    const discharge = async v => {
        setError('');
        if ((v.outstanding_balance ?? 0) > 0 && !confirm(`${v.patient?.first_name} ${v.patient?.last_name} still owes ${formatMoney(v.outstanding_balance)}.\n\nA patient cannot be discharged without payment. Discharge anyway?`)) {
            return;
        }
        setBusyId(v.id);
        try {
            await api.post(`/visits/${v.id}/complete`);
            await load();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not discharge patient.');
        } finally {
            setBusyId(null);
        }
    };

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Visits</h4>
                <Link to="/visits/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New Visit</Link>
            </div>

            {error && <div className="alert alert-danger d-flex align-items-start gap-2"><i className="bi-exclamation-triangle-fill"></i><div>{error}</div></div>}

            <div className="table-responsive">
                <table className="table table-hover align-middle">
                    <thead><tr><th>#</th><th>Patient</th><th>Type</th><th>Date</th><th>Complaint</th><th>Diagnosis</th><th>Balance</th><th>Status</th><th>Registered By</th>{canDischarge && <th>Actions</th>}</tr></thead>
                    <tbody>{visits.map(v => {
                        const owed = (v.outstanding_balance ?? 0) > 0;
                        const done = v.status === 'completed' || v.status === 'cancelled';
                        return (
                            <tr key={v.id}>
                                <td>{v.visit_number}</td>
                                <td><Link to={`/patients/${v.patient?.id}`}>{v.patient?.first_name} {v.patient?.last_name}</Link></td>
                                <td>{TYPE_LABEL[v.visit_type] || v.visit_type || '-'}</td>
                                <td>{(v.arrival_time || '').replace('T', ' ').substring(0, 16)}</td>
                                <td className="text-truncate" style={{ maxWidth: 220 }} title={v.complaint || ''}>{v.complaint || '-'}</td>
                                <td className="text-truncate" style={{ maxWidth: 220 }} title={v.diagnosis || ''}>{v.diagnosis || '-'}</td>
                                <td className={owed ? 'text-danger fw-semibold' : 'text-success'}>
                                    {owed ? formatMoney(v.outstanding_balance) : formatMoney(0)}
                                </td>
                                <td><span className={`badge bg-${STATUS_BADGE[v.status] || 'warning'}`}>{v.status}</span></td>
                                <td>{v.user?.name || '-'}</td>
                                {canDischarge && (
                                    <td className="text-nowrap">
                                        {done ? <span className="text-muted small">—</span> : (
                                            <button
                                                className={`btn btn-sm ${owed ? 'btn-outline-secondary' : 'btn-outline-success'}`}
                                                disabled={busyId === v.id}
                                                onClick={() => discharge(v)}
                                                title={owed ? 'Outstanding balance must be settled' : 'Discharge patient'}
                                            >
                                                {busyId === v.id ? '...' : (owed ? '⚠ Discharge' : 'Discharge')}
                                            </button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        );
                    })}</tbody>
                </table>
            </div>
            <p className="text-muted small mb-0"><i className="bi-info-circle"></i> A patient cannot be discharged while any invoice for the visit is unpaid.</p>
        </div>
    );
}
