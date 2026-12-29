import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useSettings } from '../../contexts/SettingsContext';

const totals = p => (p.items || []).reduce((s, i) => s + Number(i.total || 0), 0);

export default function PharmacyIndex() {
    const { formatMoney } = useSettings();
    const [tab, setTab] = useState('active');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState('');

    const load = (status) => {
        setLoading(true);
        api.get(`/prescriptions?status=${status}`)
            .then(r => setData(r.data.data?.data ?? r.data.data))
            .finally(() => setLoading(false));
    };
    useEffect(() => { load(tab); }, [tab]);

    const dispense = async (id) => {
        try {
            await api.post(`/prescriptions/${id}/dispense`);
            setMsg('Prescription dispensed');
            setTimeout(() => setMsg(''), 2500);
            load(tab);
        } catch (e) {
            alert(e.response?.data?.message || 'Error');
        }
    };

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                <div>
                    <h4 className="mb-0">Pharmacy</h4>
                    <small className="text-muted">Dispense prescriptions the dentists have written.</small>
                </div>
                <ul className="nav nav-pills">
                    {['active', 'dispensed'].map(s => (
                        <li key={s} className="nav-item">
                            <button className={`nav-link ${tab === s ? 'active' : ''}`} onClick={() => setTab(s)}>{s === 'active' ? 'To Dispense' : 'Dispensed'}</button>
                        </li>
                    ))}
                </ul>
            </div>
            {msg && <div className="alert alert-success py-2">{msg}</div>}

            {loading ? <div className="text-center py-4"><div className="spinner-border"></div></div> : (
                <div className="row g-3">
                    {data.map(p => (
                        <div key={p.id} className="col-md-6 col-xl-4">
                            <div className="card shadow-sm h-100">
                                <div className="card-header d-flex justify-content-between align-items-center">
                                    <span className="fw-semibold">{p.prescription_number}</span>
                                    <span className={`badge bg-${p.status === 'dispensed' ? 'success' : 'primary'}`}>{p.status}</span>
                                </div>
                                <div className="card-body">
                                    <p className="mb-1"><strong>Patient:</strong> <Link to={`/patients/${p.patient?.id}`}>{p.patient?.first_name} {p.patient?.last_name}</Link></p>
                                    <p className="mb-2 text-muted small">Prescribed by {p.dentist?.name || '-'} · {p.created_at?.split('T')[0]}</p>
                                    <ul className="list-group list-group-flush mb-2">
                                        {(p.items || []).map(it => (
                                            <li key={it.id} className="list-group-item px-0 d-flex justify-content-between">
                                                <span>
                                                    <strong>{it.drug_name}</strong>{it.drug?.strength ? ` ${it.drug.strength}` : ''}
                                                    <br /><small className="text-muted">{it.dosage} · {it.frequency} · {it.duration} · qty {it.quantity}</small>
                                                </span>
                                                <span className="text-nowrap">{formatMoney(it.total)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <strong>Total: {formatMoney(totals(p))}</strong>
                                        {tab === 'active' && <button className="btn btn-sm btn-success" onClick={() => dispense(p.id)}><i className="bi bi-check2-circle me-1"></i>Dispense</button>}
                                        {p.status === 'dispensed' && <small className="text-muted">by {p.dispenser?.name || 'pharmacy'}</small>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {!data.length && <div className="col-12 text-center text-muted py-4">Nothing here.</div>}
                </div>
            )}
        </div>
    );
}
