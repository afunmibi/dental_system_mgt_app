import { useState, useEffect } from 'react';
import api from '../api';
import { Link } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';

// Each card declares the metric key, presentation and the roles that care about it.
const SECTIONS = [
    {
        title: 'Money',
        roles: ['admin', 'accountant', 'receptionist'],
        cards: [
            { key: 'today_revenue', label: "Today's Collections", icon: 'bi-cash-stack', color: 'success', to: '/billing', money: true, sub: d => `${d.today_payments ?? 0} payment(s)` },
            { key: 'week_revenue', label: 'This Week', icon: 'bi-calendar-week', color: 'success', to: '/billing', money: true },
            { key: 'month_revenue', label: 'This Month', icon: 'bi-graph-up-arrow', color: 'success', to: '/reports', money: true },
            { key: 'outstanding_total', label: 'Outstanding', icon: 'bi-exclamation-circle', color: 'danger', to: '/billing', money: true, sub: d => `${d.unpaid_invoices ?? 0} unpaid invoice(s)` },
        ],
    },
    {
        title: 'Front Desk',
        roles: ['admin', 'receptionist', 'dental_nurse'],
        cards: [
            { key: 'new_patients_today', label: 'New Patients Today', icon: 'bi-person-plus', color: 'primary', to: '/patients' },
            { key: 'today_appointments', label: "Today's Appointments", icon: 'bi-calendar-check', color: 'info', to: '/appointments', sub: d => `${d.appointments_completed ?? 0} completed` },
            { key: 'queue_waiting', label: 'Queue Waiting', icon: 'bi-list-ol', color: 'warning', to: '/queue', sub: d => `${d.queue_in_progress ?? 0} in progress · ${d.queue_unassigned ?? 0} unassigned` },
            { key: 'active_visits', label: 'Active Visits', icon: 'bi-journal-text', color: 'secondary', to: '/visits' },
        ],
    },
    {
        title: 'Clinical',
        roles: ['admin', 'dental_nurse', 'lab_technician', 'radiographer'],
        cards: [
            { key: 'active_visits', label: 'Active Visits', icon: 'bi-journal-text', color: 'warning', to: '/visits' },
            { key: 'pending_lab', label: 'Lab Cases', icon: 'bi-tools', color: 'secondary', to: '/lab' },
            { key: 'xrays_pending', label: 'X-Ray Requests', icon: 'bi-x-ray', color: 'info', to: '/xrays' },
            { key: 'prescriptions_active', label: 'Active Prescriptions', icon: 'bi-capsule', color: 'primary', to: '/prescriptions' },
            { key: 'treatment_plans_active', label: 'Treatment Plans', icon: 'bi-file-medical', color: 'success', to: '/treatment-plans' },
        ],
    },
    {
        title: 'Administration',
        roles: ['admin'],
        cards: [
            { key: 'total_patients', label: 'Total Patients', icon: 'bi-people', color: 'primary', to: '/patients' },
            { key: 'total_users', label: 'Staff', icon: 'bi-person-badge', color: 'secondary', to: '/admin' },
            { key: 'active_users', label: 'Active Staff', icon: 'bi-person-check', color: 'success', to: '/admin' },
        ],
    },
];

function Card({ card, value, data, formatMoney }) {
    const body = (
        <div className={`card border-${card.color} border-start border-4 shadow-sm h-100`}>
            <div className="card-body py-3">
                <div className="d-flex justify-content-between align-items-start">
                    <div className="me-2">
                        <h6 className="text-muted mb-1 small">{card.label}</h6>
                        <h3 className="mb-0">{card.money ? formatMoney(value ?? 0) : (value ?? 0)}</h3>
                        {card.sub && <small className="text-muted d-block mt-1">{card.sub(data)}</small>}
                    </div>
                    <i className={`bi ${card.icon} fs-3 text-${card.color} opacity-50`}></i>
                </div>
            </div>
        </div>
    );
    return card.to ? <Link to={card.to} className="text-decoration-none">{body}</Link> : body;
}

export default function Dashboard() {
    const { formatMoney } = useSettings();
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [prescriptions, setPrescriptions] = useState([]);
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    const role = user?.role?.slug || '';
    const seesClinical = ['admin', 'receptionist', 'dental_nurse'].includes(role);

    useEffect(() => { api.get('/dashboard/stats').then(r => setStats(r.data.data)).finally(() => setLoading(false)); }, []);
    useEffect(() => {
        if (!seesClinical) return;
        api.get('/prescriptions').then(r => setPrescriptions(r.data.data?.data ?? r.data.data ?? [])).catch(() => {});
        api.get('/treatment-plans').then(r => setPlans(r.data.data?.data ?? r.data.data ?? [])).catch(() => {});
    }, [seesClinical]);

    if (loading) return <div className="text-center py-5"><div className="spinner-border"></div></div>;

    const data = stats || {};
    const sections = SECTIONS
        .filter(s => s.roles.includes(role))
        .map(s => ({ ...s, cards: s.cards.filter(c => !c.roles || c.roles.includes(role)) }))
        .filter(s => s.cards.length > 0);

    const trend = data.revenue_trend || [];
    const peak = Math.max(1, ...trend.map(t => t.amount));
    const canSeeMoney = ['admin', 'accountant', 'receptionist'].includes(role);

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
                <div>
                    <h4 className="mb-0">Dashboard</h4>
                    <small className="text-muted">Welcome back, {user?.name}</small>
                </div>
                {canSeeMoney && (
                    <div className="d-flex align-items-center gap-3">
                        <Link to="/services" className="btn btn-sm btn-outline-secondary"><i className="bi bi-tags me-1"></i>Fix prices</Link>
                        <div className="text-end">
                            <div className="text-muted small">Collected today</div>
                            <div className="fw-bold fs-5 text-success">{formatMoney(data.today_revenue ?? 0)}</div>
                        </div>
                    </div>
                )}
            </div>

            {canSeeMoney && trend.length > 0 && (
                <div className="card shadow-sm mb-4">
                    <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <span className="fw-semibold"><i className="bi bi-bar-chart-line me-1"></i>Collections · last 7 days</span>
                            <Link to="/reports" className="small">Reports</Link>
                        </div>
                        <div className="d-flex align-items-end gap-2" style={{ height: 90 }}>
                            {trend.map(t => (
                                <div key={t.date} className="flex-fill d-flex flex-column align-items-center justify-content-end h-100">
                                    <small className="text-muted" style={{ fontSize: '.65rem' }}>{t.amount ? formatMoney(t.amount) : ''}</small>
                                    <div className="w-100 bg-success rounded-top" style={{ height: `${Math.max(4, (t.amount / peak) * 60)}px`, opacity: t.amount ? 1 : .25 }} title={formatMoney(t.amount)}></div>
                                    <small className="text-muted" style={{ fontSize: '.65rem' }}>{t.date.slice(5)}</small>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {seesClinical && (
                <div className="row g-3 mb-4">
                    <div className="col-lg-6">
                        <div className="card shadow-sm h-100">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <span className="fw-semibold"><i className="bi bi-capsule me-1"></i>Recent Prescriptions</span>
                                <Link to="/prescriptions" className="small">View all</Link>
                            </div>
                            <ul className="list-group list-group-flush">
                                {prescriptions.slice(0, 5).map(p => (
                                    <li key={p.id} className="list-group-item d-flex justify-content-between align-items-center">
                                        <span>
                                            <Link to={`/patients/${p.patient?.id}`}>{p.patient?.first_name} {p.patient?.last_name}</Link>
                                            <br /><small className="text-muted">{(p.items || []).map(i => i.drug_name).join(', ')}</small>
                                        </span>
                                        <span className={`badge bg-${p.status === 'dispensed' ? 'success' : 'primary'}`}>{p.status}</span>
                                    </li>
                                ))}
                                {!prescriptions.length && <li className="list-group-item text-center text-muted py-3">No prescriptions yet.</li>}
                            </ul>
                        </div>
                    </div>
                    <div className="col-lg-6">
                        <div className="card shadow-sm h-100">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <span className="fw-semibold"><i className="bi bi-file-medical me-1"></i>Treatment Plans &amp; Recommendations</span>
                                <Link to="/treatment-plans" className="small">View all</Link>
                            </div>
                            <ul className="list-group list-group-flush">
                                {plans.slice(0, 5).map(pl => (
                                    <li key={pl.id} className="list-group-item">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span>
                                                <Link to={`/patients/${pl.patient?.id}`}>{pl.patient?.first_name} {pl.patient?.last_name}</Link>
                                                <small className="text-muted"> · {pl.plan_number}</small>
                                            </span>
                                            <span className={`badge bg-${pl.status === 'approved' ? 'success' : 'warning'}`}>{pl.status}</span>
                                        </div>
                                        {pl.diagnosis && <small className="text-muted d-block">{pl.diagnosis}</small>}
                                    </li>
                                ))}
                                {!plans.length && <li className="list-group-item text-center text-muted py-3">No treatment plans yet.</li>}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {sections.map(section => (
                <div key={section.title} className="mb-4">
                    <h6 className="text-uppercase text-muted small mb-2">{section.title}</h6>
                    <div className="row g-3">
                        {section.cards.map(card => (
                            <div key={`${section.title}-${card.key}`} className="col-6 col-md-4 col-xl-3">
                                <Card card={card} value={data[card.key]} data={data} formatMoney={formatMoney} />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
