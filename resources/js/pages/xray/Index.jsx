import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function XrayIndex() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [resultFor, setResultFor] = useState(null);
    const [finding, setFinding] = useState('');

    const fetchXrays = () => api.get('/xrays').then(r => setData(r.data.data?.data ?? r.data.data ?? [])).finally(() => setLoading(false));
    useEffect(() => { fetchXrays(); }, []);

    const openResult = x => { setResultFor(x.id); setFinding(x.radiographer_finding || ''); };
    const saveResult = async () => {
        try {
            await api.post(`/xrays/${resultFor}/result`, { radiographer_finding: finding });
            setResultFor(null);
            setFinding('');
            fetchXrays();
        } catch (err) {
            alert(err.response?.data?.message || 'Error saving result');
        }
    };

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">X-Ray Requests</h4>
                <Link to="/xrays/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New Request</Link>
            </div>
            <div className="table-responsive">
                <table className="table table-hover">
                    <thead><tr><th>#</th><th>Patient</th><th>Type</th><th>Tooth</th><th>Finding</th><th>Status</th><th>Date</th><th></th></tr></thead>
                    <tbody>{data.map(x => (
                        <tr key={x.id}>
                            <td>{x.request_number}</td>
                            <td><Link to={`/patients/${x.patient?.id}`}>{x.patient?.first_name} {x.patient?.last_name}</Link></td>
                            <td>{x.xray_type}</td>
                            <td>{x.tooth_number || '-'}</td>
                            <td className="text-truncate" style={{ maxWidth: 180 }}>{x.radiographer_finding || '-'}</td>
                            <td><span className={`badge bg-${x.status === 'completed' ? 'success' : x.status === 'cancelled' ? 'danger' : 'warning'}`}>{x.status}</span></td>
                            <td>{x.requested_at?.split('T')[0] || x.created_at?.split('T')[0]}</td>
                            <td className="text-nowrap">
                                {x.status === 'pending' && (
                                    resultFor === x.id ? (
                                        <>
                                            <input className="form-control form-control-sm d-inline-block w-auto me-1" placeholder="Radiographer finding" value={finding} onChange={e => setFinding(e.target.value)} />
                                            <button className="btn btn-sm btn-success me-1" onClick={saveResult}>Save</button>
                                            <button className="btn btn-sm btn-outline-secondary" onClick={() => setResultFor(null)}>Cancel</button>
                                        </>
                                    ) : (
                                        <button className="btn btn-sm btn-outline-success me-1" onClick={() => openResult(x)}>Add Result</button>
                                    )
                                )}
                                <Link to={`/patients/${x.patient?.id}`} className="btn btn-sm btn-outline-info"><i className="bi-eye"></i></Link>
                            </td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
        </div>
    );
}
