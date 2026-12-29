import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

export default function BillingIndex() {
    const { formatMoney } = useSettings();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { api.get('/invoices').then(r => setInvoices(r.data.data?.data ?? r.data.data)).finally(() => setLoading(false)); }, []);

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <h4 className="mb-3">Invoices & Billing</h4>
            <div className="table-responsive">
                <table className="table table-hover">
                    <thead><tr><th>Invoice #</th><th>Patient</th><th>Date</th><th>Subtotal</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th></th></tr></thead>
                    <tbody>{invoices.map(inv => (
                        <tr key={inv.id}>
                            <td>{inv.invoice_number}</td>
                            <td><Link to={`/patients/${inv.patient?.id}`}>{inv.patient?.first_name} {inv.patient?.last_name}</Link></td>
                            <td>{inv.created_at?.split('T')[0]}</td>
                            <td>{formatMoney(inv.subtotal)}</td>
                            <td>{formatMoney(inv.total)}</td>
                            <td>{formatMoney(inv.paid_amount)}</td>
                            <td>{formatMoney(inv.balance)}</td>
                            <td><span className={`badge bg-${inv.payment_status === 'paid' ? 'success' : inv.payment_status === 'partial' ? 'warning' : 'danger'}`}>{inv.payment_status}</span></td>
                            <td className="text-nowrap">
                                <Link to={`/billing/${inv.id}`} className="btn btn-sm btn-outline-info me-1"><i className="bi-eye"></i></Link>
                                <Link to={`/billing/${inv.id}/receipt`} className="btn btn-sm btn-outline-dark" title="Receipt (58mm)"><i className="bi-receipt"></i></Link>
                            </td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
        </div>
    );
}
