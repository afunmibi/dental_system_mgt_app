import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';
import { useAuth } from '../../contexts/AuthContext';

export default function TreatmentPlanIndex() {
    const { formatMoney } = useSettings();
    const { user } = useAuth();
    const canCreate = ['admin', 'dentist'].includes(user?.role?.slug);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { api.get('/treatment-plans').then(r => setPlans(r.data.data?.data ?? r.data.data)).finally(() => setLoading(false)); }, []);

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Treatment Plans</h4>
                {canCreate && <Link to="/treatment-plans/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New Plan</Link>}
            </div>
            <div className="table-responsive">
                <table className="table table-hover">
                    <thead><tr><th>Plan #</th><th>Patient</th><th>Dentist</th><th>Total Est.</th><th>Status</th><th>Date</th><th></th></tr></thead>
                    <tbody>{plans.map(tp => (
                        <tr key={tp.id}>
                            <td>{tp.plan_number}</td>
                            <td><Link to={`/patients/${tp.patient?.id}`}>{tp.patient?.first_name} {tp.patient?.last_name}</Link></td>
                            <td>{tp.dentist?.name}</td>
                            <td>{formatMoney(tp.total_cost)}</td>
                            <td><span className={`badge bg-${tp.status === 'approved' ? 'success' : tp.status === 'completed' ? 'primary' : tp.status === 'cancelled' ? 'danger' : 'warning'}`}>{tp.status}</span></td>
                            <td>{tp.created_at?.split('T')[0]}</td>
                            <td><Link to={`/treatment-plans/${tp.id}`} className="btn btn-sm btn-outline-info"><i className="bi-eye"></i></Link></td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
        </div>
    );
}
