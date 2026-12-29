import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

const MONEY = [
    { key: 'today_revenue', label: "Today's Collections", icon: 'bi-cash-stack', color: 'success', to: '/billing', sub: d => `${d.today_payments ?? 0} payment(s)` },
    { key: 'week_revenue', label: 'This Week', icon: 'bi-calendar-week', color: 'success', to: '/billing' },
    { key: 'month_revenue', label: 'This Month', icon: 'bi-graph-up-arrow', color: 'success', to: '/reports' },
    { key: 'outstanding_total', label: 'Outstanding', icon: 'bi-exclamation-circle', color: 'danger', to: '/billing', sub: d => `${d.unpaid_invoices ?? 0} unpaid` },
];

const OPS = [
    { key: 'new_patients_today', label: 'New Patients Today', icon: 'bi-person-plus', color: 'primary', to: '/patients', money: false },
    { key: 'today_appointments', label: "Today's Appointments", icon: 'bi-calendar-check', color: 'info', to: '/appointments', money: false },
    { key: 'queue_waiting', label: 'Queue Waiting', icon: 'bi-list-ol', color: 'warning', to: '/queue', money: false },
    { key: 'active_visits', label: 'Active Visits', icon: 'bi-journal-text', color: 'secondary', to: '/visits', money: false },
    { key: 'pending_lab', label: 'Lab Cases', icon: 'bi-tools', color: 'secondary', to: '/lab', money: false },
    { key: 'xrays_pending', label: 'X-Ray Requests', icon: 'bi-x-ray', color: 'info', to: '/xrays', money: false },
];

function StatCard({ card, value, data, formatMoney }) {
    return (
        <Link to={card.to} className="text-decoration-none">
            <div className={`card border-${card.color} border-start border-4 shadow-sm h-100`}>
                <div className="card-body py-3">
                    <div className="d-flex justify-content-between align-items-start">
                        <div className="me-2">
                            <h6 className="text-muted mb-1 small">{card.label}</h6>
                            <h3 className="mb-0">{card.money === false ? (value ?? 0) : formatMoney(value ?? 0)}</h3>
                            {card.sub && <small className="text-muted d-block mt-1">{card.sub(data)}</small>}
                        </div>
                        <i className={`bi ${card.icon} fs-3 text-${card.color} opacity-50`}></i>
                    </div>
                </div>
            </div>
        </Link>
    );
}

export default function AdminDashboard() {
    const { formatMoney } = useSettings();
    const [data, setData] = useState(null);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        api.get('/admin/dashboard').then(r => setData(r.data.data));
        api.get('/dashboard/stats').then(r => setStats(r.data.data));
    }, []);

    if (!data || !stats) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <h4 className="mb-3">Admin Dashboard</h4>

            <h6 className="text-uppercase text-muted small mb-2">Money</h6>
            <div className="row g-3 mb-4">
                {MONEY.map(card => (
                    <div key={card.key} className="col-6 col-md-3">
                        <StatCard card={card} value={stats[card.key]} data={stats} formatMoney={formatMoney} />
                    </div>
                ))}
            </div>

            <h6 className="text-uppercase text-muted small mb-2">Operations</h6>
            <div className="row g-3 mb-4">
                {OPS.map(card => (
                    <div key={card.key} className="col-6 col-md-4 col-xl-2">
                        <StatCard card={card} value={stats[card.key]} data={stats} formatMoney={formatMoney} />
                    </div>
                ))}
            </div>

            <h6 className="text-uppercase text-muted small mb-2">Staff</h6>
            <div className="row g-3 mb-3">
                <div className="col-md-3"><div className="card"><div className="card-body"><h6 className="text-muted small">Total Users</h6><h3>{data.total_users}</h3></div></div></div>
                <div className="col-md-3"><div className="card"><div className="card-body"><h6 className="text-muted small">Active Users</h6><h3>{data.active_users}</h3></div></div></div>
            </div>
            <h6>Users by Role</h6>
            <div className="d-flex gap-2 flex-wrap mb-3">{Object.entries(data.users_by_role || {}).map(([role, count]) => (
                <span key={role} className="badge bg-secondary">{role}: {count}</span>
            ))}</div>
            <div className="mt-3 d-flex gap-2">
                <Link to="/admin/users" className="btn btn-outline-primary btn-sm">Manage Users</Link>
                <Link to="/admin/roles" className="btn btn-outline-primary btn-sm">Manage Roles</Link>
                <Link to="/admin/settings" className="btn btn-outline-primary btn-sm">Settings</Link>
            </div>
        </div>
    );
}
