import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

export default function InvoiceShow() {
    const { formatMoney } = useSettings();
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [payment, setPayment] = useState({ amount: '', payment_method: 'cash', reference: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => { api.get(`/invoices/${id}`).then(r => setInvoice(r.data.data)); }, [id]);

    const handlePayment = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post(`/invoices/${id}/pay`, payment);
            // The pay endpoint returns the Payment, so refetch the Invoice to refresh totals/status.
            const r = await api.get(`/invoices/${id}`);
            setInvoice(r.data.data);
            setPayment({ amount: '', payment_method: 'cash', reference: '' });
        } catch (err) {
            alert(err.response?.data?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    if (!invoice) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Invoice: {invoice.invoice_number}</h4>
                <div className="d-flex align-items-center gap-2">
                    <Link to={`/billing/${id}/receipt`} className="btn btn-sm btn-dark"><i className="bi bi-receipt me-1"></i>Receipt (58mm)</Link>
                    <span className={`badge bg-${invoice.payment_status === 'paid' ? 'success' : invoice.payment_status === 'partial' ? 'warning' : 'danger'} fs-6`}>{invoice.payment_status}</span>
                </div>
            </div>
            <div className="row">
                <div className="col-md-8">
                    <div className="card mb-3">
                        <div className="card-header">Invoice Items</div>
                        <div className="card-body p-0">
                            <table className="table mb-0">
                                <thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
                                <tbody>{invoice.items?.map(item => (
                                    <tr key={item.id}><td>{item.description}</td><td>{item.quantity}</td><td>{formatMoney(item.unit_price)}</td><td>{formatMoney(item.total)}</td></tr>
                                ))}</tbody>
                                <tfoot>
                                    <tr><th colSpan="3" className="text-end">Subtotal:</th><th>{formatMoney(invoice.subtotal)}</th></tr>
                                    {invoice.discount > 0 && <tr><td colSpan="3" className="text-end">Discount:</td><td>-{formatMoney(invoice.discount)}</td></tr>}
                                    {invoice.tax > 0 && <tr><td colSpan="3" className="text-end">Tax:</td><td>{formatMoney(invoice.tax)}</td></tr>}
                                    <tr><th colSpan="3" className="text-end">Total:</th><th>{formatMoney(invoice.total)}</th></tr>
                                    <tr><td colSpan="3" className="text-end">Paid:</td><td>{formatMoney(invoice.paid_amount)}</td></tr>
                                    <tr><th colSpan="3" className="text-end">Balance:</th><th>{formatMoney(invoice.balance)}</th></tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card">
                        <div className="card-header">Record Payment</div>
                        <div className="card-body">
                            <form onSubmit={handlePayment}>
                                <div className="mb-2"><label className="form-label">Amount</label><input type="number" step="0.01" className="form-control" value={payment.amount} onChange={e => setPayment({...payment, amount: e.target.value})} required max={invoice.balance} /></div>
                                <div className="mb-2"><label className="form-label">Method</label><select className="form-select" value={payment.payment_method} onChange={e => setPayment({...payment, payment_method: e.target.value})}><option value="cash">Cash</option><option value="card">Card</option><option value="insurance">Insurance</option><option value="bank_transfer">Bank Transfer</option></select></div>
                                <div className="mb-2"><label className="form-label">Reference</label><input className="form-control" value={payment.reference} onChange={e => setPayment({...payment, reference: e.target.value})} /></div>
                                <button className="btn btn-primary w-100" disabled={loading || invoice.payment_status === 'paid'}>{loading ? 'Processing...' : 'Record Payment'}</button>
                            </form>
                        </div>
                    </div>
                    {invoice.payments?.length > 0 && (
                        <div className="card mt-3">
                            <div className="card-header">Payment History</div>
                            <ul className="list-group list-group-flush">{invoice.payments.map(p => (
                                <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
                                    <span>{p.payment_method} {p.reference && `(${p.reference})`}</span>
                                    <span className="d-flex align-items-center gap-2">
                                        <strong>{formatMoney(p.amount)}</strong>
                                        <Link to={`/billing/${id}/receipt?payment=${p.id}`} className="btn btn-sm btn-outline-dark" title="Print this payment receipt"><i className="bi bi-printer"></i></Link>
                                    </span>
                                </li>
                            ))}</ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
