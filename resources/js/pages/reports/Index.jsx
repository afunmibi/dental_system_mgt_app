import { useState, useEffect } from 'react';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';
import { downloadFile } from '../../utils/download';

function DownloadButtons({ base, params = '', busy, setBusy }) {
    const key = base + params;
    return (
        <div className="btn-group btn-group-sm">
            <button className="btn btn-outline-danger" disabled={busy === key} onClick={() => { setBusy(key); downloadFile(`${base}?format=pdf${params}`, 'report.pdf').finally(() => setBusy('')); }}>
                <i className="bi bi-file-earmark-pdf me-1"></i>PDF
            </button>
            <button className="btn btn-outline-success" disabled={busy === key} onClick={() => { setBusy(key); downloadFile(`${base}?format=csv${params}`, 'report.csv').finally(() => setBusy('')); }}>
                <i className="bi bi-filetype-csv me-1"></i>CSV
            </button>
        </div>
    );
}

export default function ReportsIndex() {
    const { formatMoney } = useSettings();
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
    const [months, setMonths] = useState(6);
    const [revenue, setRevenue] = useState(null);
    const [patients, setPatients] = useState(null);
    const [trend, setTrend] = useState(null);
    const [treatments, setTreatments] = useState(null);
    const [labs, setLabs] = useState(null);
    const [busy, setBusy] = useState('');

    useEffect(() => { api.get('/reports/daily-revenue', { params: { date } }).then(r => setRevenue(r.data.data)); }, [date]);
    useEffect(() => {
        api.get('/reports/patient-summary').then(r => setPatients(r.data.data));
        api.get('/reports/revenue-trend', { params: { months } }).then(r => setTrend(r.data.data));
        api.get('/reports/treatment-stats').then(r => setTreatments(r.data.data));
        api.get('/reports/lab-summary').then(r => setLabs(r.data.data));
    }, [months]);

    const dl = { busy, setBusy };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div>
                    <h4 className="mb-0">Reports</h4>
                    <p className="text-muted small mb-0">Every report can be downloaded as PDF or CSV.</p>
                </div>
            </div>

            <div className="row g-3">
                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span>Daily Revenue</span>
                            <DownloadButtons base="/reports/daily-revenue/export" params={`&date=${date}`} {...dl} />
                        </div>
                        <div className="card-body">
                            <input type="date" className="form-control form-control-sm mb-3" value={date} onChange={e => setDate(e.target.value)} />
                            {revenue ? (
                                <div>
                                    <h3 className="mb-1">{formatMoney(revenue.total_revenue)}</h3>
                                    <p className="text-muted mb-0">{revenue.paid_invoices}/{revenue.total_invoices} invoices paid</p>
                                </div>
                            ) : <div className="spinner-border spinner-border-sm"></div>}
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span>Patient Summary</span>
                            <DownloadButtons base="/reports/patient-summary/export" {...dl} />
                        </div>
                        <div className="card-body">
                            {patients ? (
                                <div>
                                    <p className="mb-1"><strong>Total Patients:</strong> {patients.total}</p>
                                    <p className="mb-2"><strong>New this month:</strong> {patients.new_this_month}</p>
                                    <h6 className="small text-muted">By Gender</h6>
                                    <ul className="list-unstyled mb-0">{patients.by_gender?.map(g => <li key={g.gender}>{g.gender || 'Unspecified'}: {g.count}</li>)}</ul>
                                </div>
                            ) : <div className="spinner-border spinner-border-sm"></div>}
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span>Revenue Trend</span>
                            <DownloadButtons base="/reports/revenue-trend/export" params={`&months=${months}`} {...dl} />
                        </div>
                        <div className="card-body">
                            <select className="form-select form-select-sm mb-3" value={months} onChange={e => setMonths(e.target.value)} style={{ width: 'auto' }}>
                                <option value={3}>Last 3 months</option>
                                <option value={6}>Last 6 months</option>
                                <option value={12}>Last 12 months</option>
                            </select>
                            {trend ? (
                                <table className="table table-sm mb-0">
                                    <thead><tr><th>Month</th><th className="text-end">Revenue</th><th className="text-end">Invoices</th></tr></thead>
                                    <tbody>{trend.map(row => (
                                        <tr key={row.month}><td>{row.month}</td><td className="text-end">{formatMoney(row.revenue)}</td><td className="text-end">{row.invoices}</td></tr>
                                    ))}</tbody>
                                </table>
                            ) : <div className="spinner-border spinner-border-sm"></div>}
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span>Treatment Statistics</span>
                            <DownloadButtons base="/reports/treatment-stats/export" {...dl} />
                        </div>
                        <div className="card-body">
                            {treatments ? (
                                <table className="table table-sm mb-0">
                                    <thead><tr><th>Status</th><th className="text-end">Count</th></tr></thead>
                                    <tbody>{treatments.map(t => <tr key={t.status}><td className="text-capitalize">{t.status}</td><td className="text-end">{t.count}</td></tr>)}</tbody>
                                </table>
                            ) : <div className="spinner-border spinner-border-sm"></div>}
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <span>Dental Lab Summary</span>
                            <DownloadButtons base="/reports/lab-summary/export" {...dl} />
                        </div>
                        <div className="card-body">
                            {labs ? (
                                <table className="table table-sm mb-0">
                                    <thead><tr><th>Status</th><th className="text-end">Count</th></tr></thead>
                                    <tbody>{labs.map(l => <tr key={l.status}><td className="text-capitalize">{l.status.replace('_', ' ')}</td><td className="text-end">{l.count}</td></tr>)}</tbody>
                                </table>
                            ) : <div className="spinner-border spinner-border-sm"></div>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
