import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function AppointmentIndex() {
    const [data, setData] = useState([]);
    const [filter, setFilter] = useState('');

    useEffect(() => { api.get('/appointments' + (filter ? `?status=${filter}` : '')).then(r => setData(r.data.data?.data ?? r.data.data)); }, [filter]);

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Appointments</h4>
                <div><Link to="/appointments/calendar" className="btn btn-outline-info btn-sm me-1"><i className="bi-calendar"></i> Calendar</Link><Link to="/appointments/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New</Link></div>
            </div>
            <div className="mb-3">
                <select className="form-select w-auto" value={filter} onChange={e => setFilter(e.target.value)}>
                    <option value="">All</option><option value="scheduled">Scheduled</option><option value="confirmed">Confirmed</option><option value="in_progress">In Progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                </select>
            </div>
            <div className="table-responsive">
                <table className="table table-hover">
                    <thead><tr><th>#</th><th>Patient</th><th>Date</th><th>Time</th><th>Doctor</th><th>Type</th><th>Status</th><th></th></tr></thead>
                    <tbody>{data.map(a => (
                        <tr key={a.id}>
                            <td>{a.appointment_number}</td>
                            <td><Link to={`/patients/${a.patient?.id}`}>{a.patient?.first_name} {a.patient?.last_name}</Link></td>
                            <td>{a.appointment_date?.split('T')[0]}</td>
                            <td>{(a.start_time || '').substring(0, 5)}</td>
                            <td>{a.doctor?.name}</td>
                            <td>{a.type}</td>
                            <td><span className={`badge bg-${a.status === 'completed' ? 'success' : a.status === 'cancelled' ? 'danger' : a.status === 'confirmed' ? 'primary' : a.status === 'in_progress' ? 'warning' : 'secondary'}`}>{a.status}</span></td>
                            <td><Link to={`/patients/${a.patient?.id}`} className="btn btn-sm btn-outline-info"><i className="bi-eye"></i></Link></td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
        </div>
    );
}
