import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function PatientIndex() {
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const fetch = q => api.get('/patients' + (q ? `?search=${q}` : '')).then(r => setPatients(r.data.data?.data ?? r.data.data)).finally(() => setLoading(false));
    useEffect(() => { fetch(); }, []);

    const handleSearch = () => { setLoading(true); fetch(search); };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Patients</h4>
                <Link to="/patients/create" className="btn btn-primary btn-sm"><i className="bi-plus"></i> New Patient</Link>
            </div>
            <div className="input-group mb-3">
                <input className="form-control" placeholder="Search by name, phone, or ID..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
                <button className="btn btn-outline-secondary" onClick={handleSearch}><i className="bi-search"></i></button>
            </div>
            {loading ? <div className="text-center py-4"><div className="spinner-border"></div></div> : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Gender</th><th>Age</th><th>Actions</th></tr></thead>
                        <tbody>{patients.map(p => (
                            <tr key={p.id}>
                                <td>{p.hospital_id}</td>
                                <td><Link to={`/patients/${p.id}`}>{p.first_name} {p.last_name}</Link></td>
                                <td>{p.phone}</td>
                                <td>{p.gender}</td>
                                <td>{p.date_of_birth ? new Date().getFullYear() - new Date(p.date_of_birth).getFullYear() : '-'}</td>
                                <td>
                                    <Link to={`/patients/${p.id}`} className="btn btn-sm btn-outline-info me-1"><i className="bi-eye"></i></Link>
                                    <Link to={`/patients/${p.id}/edit`} className="btn btn-sm btn-outline-primary"><i className="bi-pencil"></i></Link>
                                </td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
