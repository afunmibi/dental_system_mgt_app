import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

export default function TreatmentPlanShow() {
    const { formatMoney } = useSettings();
    const { id } = useParams();
    const [plan, setPlan] = useState(null);

    useEffect(() => { api.get(`/treatment-plans/${id}`).then(r => setPlan(r.data.data)); }, [id]);

    if (!plan) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Treatment Plan: {plan.plan_number}</h4>
                <span className={`badge bg-${plan.status === 'approved' ? 'success' : plan.status === 'completed' ? 'primary' : 'warning'} fs-6`}>{plan.status}</span>
            </div>
            <div className="row mb-3">
                <div className="col-md-6">
                    <p><strong>Patient:</strong> <Link to={`/patients/${plan.patient?.id}`}>{plan.patient?.first_name} {plan.patient?.last_name}</Link></p>
                    <p><strong>Dentist:</strong> {plan.dentist?.name}</p>
                    <p><strong>Date:</strong> {plan.created_at?.split('T')[0]}</p>
                </div>
            </div>
            {plan.notes && <p><strong>Notes:</strong> {plan.notes}</p>}
            <h6>Treatment Items</h6>
            <table className="table table-sm">
                <thead><tr><th>Treatment</th><th>Tooth</th><th>Qty × Unit</th><th>Total</th></tr></thead>
                <tbody>{plan.items?.map(item => (
                    <tr key={item.id}>
                        <td>{item.description || item.dentalTreatment?.name}</td>
                        <td>{item.tooth_number || '-'}</td>
                        <td>{formatMoney(item.unit_price)}</td>
                        <td>{formatMoney(item.total_price)}</td>
                    </tr>
                ))}</tbody>
                <tfoot><tr><th colSpan="3" className="text-end">Total:</th><th>{formatMoney(plan.total_cost)}</th></tr></tfoot>
            </table>
        </div>
    );
}
