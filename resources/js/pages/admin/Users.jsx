import { useState, useEffect } from 'react';
import api from '../../api';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', username: '', email: '', password: '', role_id: '', phone: '', specialization: '' });
    const [loading, setLoading] = useState(true);

    const fetch = () => { api.get('/admin/users').then(r => setUsers(r.data.data?.data ?? r.data.data)).finally(() => setLoading(false)); };
    useEffect(() => { fetch(); api.get('/admin/roles').then(r => setRoles(r.data.data)); }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        try {
            if (editing) await api.put(`/admin/users/${editing}`, form);
            else await api.post('/admin/users', form);
            fetch();
            setShowForm(false);
            setEditing(null);
            setForm({ name: '', username: '', email: '', password: '', role_id: '', phone: '', specialization: '' });
        } catch (err) { alert(err.response?.data?.message || 'Error'); }
    };

    const edit = u => { setForm({ name: u.name, username: u.username, email: u.email, password: '', role_id: u.role_id, phone: u.phone || '', specialization: u.specialization || '' }); setEditing(u.id); setShowForm(true); };

    if (loading) return <div className="text-center py-4"><div className="spinner-border"></div></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Users</h4>
                <button className="btn btn-primary btn-sm" onClick={() => { setShowForm(true); setEditing(null); setForm({ name: '', username: '', email: '', password: '', role_id: '', phone: '', specialization: '' }); }}><i className="bi-plus"></i> New User</button>
            </div>
            {showForm && (
                <div className="card mb-3 p-3">
                    <h6>{editing ? 'Edit User' : 'New User'}</h6>
                    <form onSubmit={handleSubmit} className="row g-2">
                        <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                        <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Username" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required /></div>
                        <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required /></div>
                        <div className="col-md-3"><input type="password" className="form-control form-control-sm" placeholder={editing ? 'Leave blank to keep' : 'Password'} value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={!editing} /></div>
                        <div className="col-md-3"><select className="form-select form-select-sm" value={form.role_id} onChange={e => setForm({...form, role_id: e.target.value})} required><option value="">Role</option>{roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                        <div className="col-md-3"><input className="form-control form-control-sm" placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                        <div className="col-md-3"><input className="form-control form-control-sm" placeholder="Specialization" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})} /></div>
                        <div className="col-12"><button className="btn btn-sm btn-primary">{editing ? 'Update' : 'Create'}</button> <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowForm(false)}>Cancel</button></div>
                    </form>
                </div>
            )}
            <div className="table-responsive">
                <table className="table table-sm">
                    <thead><tr><th>ID</th><th>Name</th><th>Username</th><th>Role</th><th>Active</th><th></th></tr></thead>
                    <tbody>{users.map(u => (
                        <tr key={u.id}>
                            <td>{u.employee_id}</td><td>{u.name}</td><td>{u.username}</td><td>{u.role?.name}</td>
                            <td><span className={`badge bg-${u.is_active ? 'success' : 'danger'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                            <td><button className="btn btn-sm btn-outline-primary" onClick={() => edit(u)}><i className="bi-pencil"></i></button></td>
                        </tr>
                    ))}</tbody>
                </table>
            </div>
        </div>
    );
}
