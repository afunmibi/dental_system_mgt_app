import { useState, useEffect } from 'react';
import api from '../../api';

export default function Calendar() {
    const [appointments, setAppointments] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => { api.get(`/appointments/calendar?date=${date}`).then(r => setAppointments(r.data.data)); }, [date]);

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Appointment Calendar</h4>
                <input type="date" className="form-control w-auto" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="list-group">
                {appointments.length === 0 ? <div className="list-group-item text-muted">No appointments for this date.</div> :
                appointments.map(a => (
                    <div key={a.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong>{(a.start_time || '').substring(0, 5)}</strong> - {a.patient?.first_name} {a.patient?.last_name}
                            <br /><small className="text-muted">{a.doctor?.name} | {a.type}</small>
                        </div>
                        <span className={`badge bg-${a.status === 'completed' ? 'success' : a.status === 'cancelled' ? 'danger' : 'primary'}`}>{a.status}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
