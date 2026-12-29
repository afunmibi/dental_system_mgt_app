import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';
import { useAuth } from '../../contexts/AuthContext';

/**
 * A thermal receipt sized for 58mm roll paper, printable from any browser.
 * Print with the receipt only — the app chrome is hidden by the print rules
 * below. Pass ?payment=<id> to issue a receipt for one specific payment;
 * without it the receipt covers the invoice's payments to date.
 */
export default function Receipt() {
    const { id } = useParams();
    const [params] = useSearchParams();
    const paymentId = params.get('payment');
    const { formatMoney, settings } = useSettings();
    const { user } = useAuth();
    const [invoice, setInvoice] = useState(null);

    useEffect(() => { api.get(`/invoices/${id}`).then(r => setInvoice(r.data.data)); }, [id]);

    if (!invoice) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    const payment = paymentId ? invoice.payments?.find(p => String(p.id) === paymentId) : null;
    const receiptNo = payment?.reference || `RCT-${invoice.invoice_number}`;
    const paidNow = payment ? Number(payment.amount) : Number(invoice.paid_amount);
    const date = (payment?.created_at || invoice.created_at || '').replace('T', ' ').substring(0, 16);
    const patient = invoice.patient;

    const Row = ({ label, value, strong }) => (
        <div className={`rc-row ${strong ? 'rc-strong' : ''}`}>
            <span>{label}</span>
            <span>{value}</span>
        </div>
    );

    return (
        <div>
            <style>{`
                .receipt-58 {
                    width: 58mm;
                    max-width: 100%;
                    margin: 0 auto;
                    padding: 2mm 3mm;
                    background: #fff;
                    color: #000;
                    font-family: 'Courier New', ui-monospace, monospace;
                    font-size: 11px;
                    line-height: 1.35;
                    border: 1px dashed #ccc;
                }
                .receipt-58 .rc-center { text-align: center; }
                .receipt-58 .rc-hospital { font-size: 13px; font-weight: bold; text-transform: uppercase; }
                .receipt-58 .rc-muted { font-size: 9px; }
                .receipt-58 .rc-hr { border-top: 1px dashed #000; margin: 4px 0; }
                .receipt-58 .rc-title { text-align: center; font-weight: bold; letter-spacing: 1px; margin: 4px 0; }
                /* Long values (receipt/reference numbers) must wrap inside 58mm
                   instead of pushing past the paper edge. */
                .receipt-58 .rc-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: baseline;
                    gap: 4px;
                    flex-wrap: wrap;
                }
                .receipt-58 .rc-row span:first-child { flex: 0 1 auto; }
                .receipt-58 .rc-row span:last-child {
                    flex: 1 1 60px;
                    text-align: right;
                    min-width: 0;
                    overflow-wrap: anywhere;
                    word-break: break-word;
                }
                .receipt-58 .rc-strong { font-weight: bold; }
                .receipt-58 table { width: 100%; border-collapse: collapse; table-layout: fixed; }
                .receipt-58 td { padding: 1px 0; vertical-align: top; overflow-wrap: anywhere; word-break: break-word; }
                .receipt-58 td.rc-amt { text-align: right; width: 42%; }
                .receipt-58, .receipt-58 * { max-width: 100%; }
                /* 58mm roll, auto page length, minimal margin so the header and
                   footer never spill onto a second page. */
                @page { size: 58mm auto; margin: 1.5mm; }
                @media print {
                    html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; }
                    #root { margin: 0 !important; padding: 0 !important; }
                    .app-sidebar, .navbar, .sidebar-backdrop, .no-print { display: none !important; }
                    .app-shell { display: block !important; }
                    .app-content { margin: 0 !important; min-width: 0 !important; }
                    main { padding: 0 !important; background: #fff !important; }
                    /* Fill exactly the printable width of the 58mm page. */
                    .receipt-58 { border: 0; margin: 0; padding: 0; width: auto; }
                    .receipt-paper { box-shadow: none !important; width: auto !important; }
                }
            `}</style>

            <div className="no-print d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div>
                    <h4 className="mb-0">Receipt</h4>
                    <p className="text-muted small mb-0">58mm thermal roll{payment ? ' — single payment' : ''}</p>
                    <p className="text-muted small mb-0"><i className="bi bi-info-circle"></i> In the print dialog pick the 58mm roll as the paper size (or “Save as PDF” with a 58mm width) so it matches the printer.</p>
                </div>
                <div className="d-flex gap-1">
                    <button className="btn btn-sm btn-dark" onClick={() => window.print()}><i className="bi bi-printer me-1"></i>Print Receipt</button>
                    <Link to={`/billing/${id}`} className="btn btn-sm btn-outline-secondary"><i className="bi bi-arrow-left me-1"></i>Back to Invoice</Link>
                </div>
            </div>

            <div className="receipt-paper">
                <div className="receipt-58">
                    <div className="rc-center">
                        <div className="rc-hospital">{settings.hospital_name}</div>
                        {settings.hospital_address && <div className="rc-muted">{settings.hospital_address}</div>}
                        {settings.hospital_phone && <div className="rc-muted">Tel: {settings.hospital_phone}</div>}
                        {settings.hospital_email && <div className="rc-muted">{settings.hospital_email}</div>}
                    </div>

                    <div className="rc-hr"></div>
                    <div className="rc-title">PAYMENT RECEIPT</div>
                    <div className="rc-hr"></div>

                    <Row label="Receipt No" value={receiptNo} />
                    <Row label="Date" value={date} />
                    <Row label="Invoice" value={invoice.invoice_number} />
                    <Row label="Patient" value={patient ? `${patient.first_name} ${patient.last_name}` : '-'} />
                    {patient?.hospital_id && <Row label="Patient ID" value={patient.hospital_id} />}

                    <div className="rc-hr"></div>
                    <table>
                        <tbody>
                            {invoice.items?.map(item => (
                                <tr key={item.id}>
                                    <td>
                                        {item.description}
                                        <div className="rc-muted">{item.quantity} x {formatMoney(item.unit_price)}</div>
                                    </td>
                                    <td className="rc-amt">{formatMoney(item.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="rc-hr"></div>

                    <Row label="Total" value={formatMoney(invoice.total)} />
                    <Row label={payment ? 'Amount Received' : 'Total Paid'} value={formatMoney(paidNow)} strong />
                    <Row label="Balance Due" value={formatMoney(invoice.balance)} strong />

                    <div className="rc-hr"></div>
                    {payment ? (
                        <>
                            <Row label="Method" value={(payment.payment_method || '').replace('_', ' ').toUpperCase()} />
                            {payment.reference && <Row label="Reference" value={payment.reference} />}
                        </>
                    ) : (
                        invoice.payments?.length > 0 && invoice.payments.map(p => (
                            <Row key={p.id} label={`${(p.payment_method || '').replace('_', ' ')} ${p.created_at?.substring(0, 10) || ''}`} value={formatMoney(p.amount)} />
                        ))
                    )}
                    <Row label="Served by" value={user?.name || '-'} />

                    <div className="rc-hr"></div>
                    <div className="rc-center rc-muted">
                        Thank you. Please keep this receipt.
                        <br />Goods and services once rendered are non-refundable.
                    </div>
                </div>
            </div>
        </div>
    );
}
