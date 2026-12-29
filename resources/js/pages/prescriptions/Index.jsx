import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../contexts/AuthContext';

export default function PrescriptionIndex() {
    const { user } = useAuth();
    const canCreate = ['admin', 'dentist'].includes(user?.role?.slug);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { api.get('/prescriptions').then(r => setData(r.data.data?.data ?? r.data.data)).finally(() => setLoading(false)); }, []);

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Prescriptions</h4>
                {canCreate && <Link to="/prescriptions/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New</Link>}
            </div>
            <div className="table-responsive">
                <table className="table table-hover">
                    <thead><tr><th>#</th><th>Patient</th><th>Dentist</th><th>Items</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>{data.map(p => (
                        <tr key={p.id}>
                            <td>{p.prescription_number}</td>
                            <td><Link to={`/patients/${p.patient?.id}`}>{p.patient?.first_name} {p.patient?.last_name}</Link></td>
                            <td>{p.dentist?.name}</td>
                            <td>{p.items?.length}</td>
                            <td><span className={`badge bg-${p.status === 'dispensed' ? 'success' : p.status === 'cancelled' ? 'danger' : 'primary'}`}>{p.status}</span></td>
                            <td>{p.created_at?.split('T')[0]}</td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
        </div>
    );
}
