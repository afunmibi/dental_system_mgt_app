import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

const DEPT_LABEL = {
    triage: 'Triage', general: 'General', consultation: 'Consultation',
    surgery: 'Surgery', orthodontics: 'Orthodontics', radiology: 'Radiology',
    pharmacy: 'Pharmacy', laboratory: 'Laboratory', billing: 'Billing',
};

const STATUS_BADGE = { waiting: 'secondary', in_progress: 'primary', completed: 'success', skipped: 'warning' };
const STATUS_LABEL = { waiting: 'Waiting', in_progress: 'In Progress', completed: 'Completed', skipped: 'Skipped' };
const PRIORITY_BADGE = { normal: 'secondary', urgent: 'warning', emergency: 'danger' };

const titleCase = v => (v ? v.charAt(0).toUpperCase() + v.slice(1) : v);

const timeOf = v => (v ? String(v).replace('T', ' ').substring(11, 16) : '');

const minutesWaiting = q => {
    if (!q.created_at) return null;
    const end = q.called_at ? new Date(q.called_at) : new Date();
    const start = new Date(q.created_at);
    return Math.max(0, Math.round((end - start) / 60000));
};

export default function QueueIndex() {
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetch = () => api.get('/queue').then(r => setQueue(r.data.data ?? [])).finally(() => setLoading(false));
    useEffect(() => { fetch(); }, []);

    const handleAction = async (id, action) => { await api.post(`/queue/${id}/${action}`); fetch(); };

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Patient Queue</h4>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetch}><i className="bi-arrow-clockwise"></i> Refresh</button>
            </div>

            {queue.length === 0 ? <div className="alert alert-info">Queue is empty.</div> : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead>
                            <tr>
                                <th>Pos</th>
                                <th>Queue #</th>
                                <th>Patient</th>
                                <th>Visit #</th>
                                <th>Department</th>
                                <th>Doctor</th>
                                <th>Priority</th>
                                <th>Waiting</th>
                                <th>Called</th>
                                <th>Notes</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>{queue.map(q => {
                            const waiting = minutesWaiting(q);
                            return (
                                <tr key={q.id} className={q.status === 'in_progress' ? 'table-active' : ''}>
                                    <td className="fw-bold">{q.position}</td>
                                    <td>{q.queue_number}</td>
                                    <td><Link to={`/patients/${q.patient?.id}`}>{q.patient?.first_name} {q.patient?.last_name}</Link></td>
                                    <td>{q.visit?.visit_number || '-'}</td>
                                    <td>{DEPT_LABEL[q.department] || titleCase(q.department) || '-'}</td>
                                    <td>{q.doctor?.name || '-'}</td>
                                    <td><span className={`badge bg-${PRIORITY_BADGE[q.priority] || 'secondary'}`}>{titleCase(q.priority) || 'Normal'}</span></td>
                                    <td>{waiting === null ? '-' : `${waiting} min`}</td>
                                    <td>{timeOf(q.called_at) || '-'}</td>
                                    <td className="text-truncate" style={{ maxWidth: 180 }} title={q.notes || ''}>{q.notes || '-'}</td>
                                    <td><span className={`badge bg-${STATUS_BADGE[q.status] || 'secondary'}`}>{STATUS_LABEL[q.status] || q.status}</span></td>
                                    <td className="text-nowrap">
                                        {q.status === 'waiting' && <button className="btn btn-sm btn-success me-1" onClick={() => handleAction(q.id, 'call')}>Call</button>}
                                        {q.status === 'waiting' && <button className="btn btn-sm btn-warning me-1" onClick={() => handleAction(q.id, 'skip')}>Skip</button>}
                                        {(q.status === 'waiting' || q.status === 'in_progress') && <button className="btn btn-sm btn-outline-primary" onClick={() => handleAction(q.id, 'complete')}>Complete</button>}
                                    </td>
                                </tr>
                            );
                        })}</tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
