import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

const STATUS_BADGE = { pending: 'secondary', in_progress: 'primary', completed: 'success', cancelled: 'danger' };
const STATUS_LABEL = { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

const shortDate = v => (v ? String(v).substring(0, 10) : '-');

export default function LabIndex() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState('');

    const load = () => {
        setLoading(true);
        api.get('/dental-lab', { params: status ? { status } : {} })
            .then(r => setData(r.data.data?.data ?? r.data.data))
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [status]);

    const updateStatus = async (id, newStatus) => {
        const { data: res } = await api.put(`/dental-lab/${id}/status`, { status: newStatus });
        const updated = res.data;
        setData(prev => prev.map(d => (d.id === id ? { ...d, ...updated } : d)));
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <h4 className="mb-0">Dental Lab Cases</h4>
                <div className="d-flex align-items-center gap-2">
                    <select className="form-select form-select-sm" value={status} onChange={e => setStatus(e.target.value)} style={{ width: 'auto' }}>
                        <option value="">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                    <Link to="/lab/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New Case</Link>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-4"><div className="spinner-border"></div></div>
            ) : data.length === 0 ? (
                <div className="alert alert-secondary mb-0">No lab cases found.</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead>
                            <tr>
                                <th>Case #</th>
                                <th>Patient</th>
                                <th>Type</th>
                                <th>Description</th>
                                <th>Tooth</th>
                                <th>Quadrant</th>
                                <th>Material</th>
                                <th>Shade</th>
                                <th>Dentist</th>
                                <th>Technician</th>
                                <th>Received</th>
                                <th>Due</th>
                                <th>Completed</th>
                                <th>Notes</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map(c => (
                                <tr key={c.id}>
                                    <td><Link to={`/lab/${c.id}`}>{c.case_number}</Link></td>
                                    <td><Link to={`/patients/${c.patient?.id}`}>{c.patient?.first_name} {c.patient?.last_name}</Link></td>
                                    <td>{c.case_type}</td>
                                    <td className="text-truncate" style={{ maxWidth: 200 }} title={c.description || ''}>{c.description || '-'}</td>
                                    <td>{c.tooth_number || '-'}</td>
                                    <td>{c.quadrant || '-'}</td>
                                    <td>{c.material || '-'}</td>
                                    <td>{c.shade || '-'}</td>
                                    <td>{c.dentist?.name || '-'}</td>
                                    <td>{c.lab_technician?.name || '-'}</td>
                                    <td>{shortDate(c.received_date)}</td>
                                    <td>{shortDate(c.due_date)}</td>
                                    <td>{shortDate(c.completed_date)}</td>
                                    <td className="text-truncate" style={{ maxWidth: 200 }} title={c.notes || ''}>{c.notes || '-'}</td>
                                    <td><span className={`badge bg-${STATUS_BADGE[c.status] || 'secondary'}`}>{STATUS_LABEL[c.status] || c.status}</span></td>
                                    <td className="text-nowrap">
                                        <Link to={`/lab/${c.id}`} className="btn btn-sm btn-outline-secondary me-1" title="View"><i className="bi-eye"></i></Link>
                                        {c.status === 'pending' && <button className="btn btn-sm btn-outline-primary me-1" onClick={() => updateStatus(c.id, 'in_progress')}>Start</button>}
                                        {c.status === 'in_progress' && <button className="btn btn-sm btn-outline-success me-1" onClick={() => updateStatus(c.id, 'completed')}>Complete</button>}
                                        {c.status !== 'completed' && c.status !== 'cancelled' && <button className="btn btn-sm btn-outline-danger" onClick={() => updateStatus(c.id, 'cancelled')}>Cancel</button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
