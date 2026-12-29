import { useState, useEffect } from 'react';
import api from '../../api';

export default function AdminRoles() {
    const [roles, setRoles] = useState([]);
    const [form, setForm] = useState({ name: '', slug: '', description: '' });
    const [showForm, setShowForm] = useState(false);

    useEffect(() => { api.get('/admin/roles').then(r => setRoles(r.data.data)); }, []);

    const handleSubmit = async e => {
        e.preventDefault();
        try {
            const r = await api.post('/admin/roles', form);
            const created = r.data.data ?? form;
            setRoles(prev => [...prev, created]);
            setShowForm(false);
            setForm({ name: '', slug: '', description: '' });
        } catch (err) { alert(err.response?.data?.message || 'Error'); }
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Roles</h4>
                <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}><i className="bi-plus"></i> New Role</button>
            </div>
            {showForm && (
                <div className="card mb-3 p-3">
                    <form onSubmit={handleSubmit} className="row g-2">
                        <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                        <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Slug" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} required /></div>
                        <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
                        <div className="col-12"><button className="btn btn-sm btn-primary">Create</button> <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowForm(false)}>Cancel</button></div>
                    </form>
                </div>
            )}
            <div className="table-responsive">
                <table className="table table-sm">
                    <thead><tr><th>Name</th><th>Slug</th><th>Description</th></tr></thead>
                    <tbody>{roles.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.slug}</td><td>{r.description || '-'}</td></tr>)}</tbody>
                </table>
            </div>
        </div>
    );
}
