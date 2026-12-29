import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api';

const toothByQuadrant = [
    { label: 'Upper Right', quadrant: 'upper_right', teeth: [18, 17, 16, 15, 14, 13, 12, 11] },
    { label: 'Upper Left', quadrant: 'upper_left', teeth: [21, 22, 23, 24, 25, 26, 27, 28] },
    { label: 'Lower Left', quadrant: 'lower_left', teeth: [31, 32, 33, 34, 35, 36, 37, 38] },
    { label: 'Lower Right', quadrant: 'lower_right', teeth: [41, 42, 43, 44, 45, 46, 47, 48] },
];

export default function DentalChartShow() {
    const { id } = useParams();
    const [records, setRecords] = useState([]);
    const [selectedTooth, setSelectedTooth] = useState(null);
    const [form, setForm] = useState({ tooth_number: '', tooth_quadrant: '', tooth_status: 'healthy', condition: '', treatment_notes: '' });
    const [mode, setMode] = useState('view');

    const fetch = () => api.get(`/patients/${id}/dental-chart`).then(r => setRecords(r.data.data ?? []));
    useEffect(() => { fetch(); }, [id]);

    const getStatus = tooth => records.find(r => r.tooth_number === tooth)?.tooth_status || 'healthy';
    const getQuadrant = tooth => {
        for (const q of toothByQuadrant) {
            if (q.teeth.includes(tooth)) return q.quadrant;
        }
        return 'upper_right';
    };

    const handleToothClick = tooth => {
        const existing = records.find(r => r.tooth_number === tooth);
        setSelectedTooth(tooth);
        setForm({
            tooth_number: tooth,
            tooth_quadrant: existing?.tooth_quadrant || getQuadrant(tooth),
            tooth_status: existing?.tooth_status || 'healthy',
            condition: existing?.condition || '',
            treatment_notes: existing?.treatment_notes || '',
        });
        setMode(existing ? 'edit' : 'add');
    };

    const handleSave = async () => {
        try {
            // Backend upserts per (patient, tooth), so always POST to store.
            const payload = { tooth_number: form.tooth_number, tooth_quadrant: form.tooth_quadrant, tooth_status: form.tooth_status, condition: form.condition, treatment_notes: form.treatment_notes };
            await api.post(`/patients/${id}/dental-chart`, payload);
            fetch();
            setMode('view');
        } catch (err) { alert(err.response?.data?.message || 'Error saving'); }
    };

    const handleDelete = async () => {
        const existing = records.find(r => r.tooth_number === selectedTooth);
        if (!existing) return;
        try {
            await api.delete(`/dental-chart/${existing.id}`);
            fetch();
            setSelectedTooth(null);
            setMode('view');
        } catch (err) { alert(err.response?.data?.message || 'Error deleting'); }
    };

    const statusColors = {
        healthy: 'btn-outline-success',
        carious: 'btn-danger',
        decayed: 'btn-danger',
        filled: 'btn-primary', missing: 'btn-secondary',
        root_canal: 'btn-warning', crown: 'btn-info', bridge: 'btn-info',
        implant: 'btn-dark', extraction: 'btn-danger',
    };

    return (
        <div>
            <h4 className="mb-3">Dental Chart</h4>
            <div className="row g-3">
                <div className="col-xl-8">
                    <div className="card p-3">
                        <div className="d-flex flex-wrap justify-content-center gap-3 gap-lg-4 mb-3">
                            {toothByQuadrant.slice(0, 2).map(q => (
                                <div key={q.label} className="text-center">
                                    <small className="text-muted d-block mb-1">{q.label}</small>
                                    <div className="d-flex flex-wrap justify-content-center gap-1">{q.teeth.map(t => (
                                        <button key={t} onClick={() => handleToothClick(t)}
                                            className={`btn btn-sm p-0 ${statusColors[getStatus(t)] || 'btn-outline-success'}`}
                                            style={{ width: 32, height: 32, fontSize: 10 }}>{t}</button>
                                    ))}</div>
                                </div>
                            ))}
                        </div>
                        <div className="d-flex flex-wrap justify-content-center gap-3 gap-lg-4">
                            {toothByQuadrant.slice(2).map(q => (
                                <div key={q.label} className="text-center">
                                    <small className="text-muted d-block mb-1">{q.label}</small>
                                    <div className="d-flex flex-wrap justify-content-center gap-1">{q.teeth.map(t => (
                                        <button key={t} onClick={() => handleToothClick(t)}
                                            className={`btn btn-sm p-0 ${statusColors[getStatus(t)] || 'btn-outline-success'}`}
                                            style={{ width: 32, height: 32, fontSize: 10 }}>{t}</button>
                                    ))}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="col-xl-4">
                    <div className="card p-3">
                        <h6>Tooth #{selectedTooth || '-'}</h6>
                        {selectedTooth && mode !== 'view' ? (
                            <div>
                                <div className="mb-2"><label className="form-label">Status</label>
                                    <select className="form-select form-select-sm" value={form.tooth_status} onChange={e => setForm({...form, tooth_status: e.target.value})}>
                                        <option value="healthy">Healthy</option><option value="decayed">Decayed</option>
                                        <option value="filled">Filled</option><option value="missing">Missing</option>
                                        <option value="root_canal">Root Canal</option><option value="crown">Crown</option>
                                        <option value="bridge">Bridge</option><option value="implant">Implant</option>
                                    </select></div>
                                <div className="mb-2"><label className="form-label">Condition</label>
                                    <input className="form-control form-control-sm" value={form.condition} onChange={e => setForm({...form, condition: e.target.value})} /></div>
                                <div className="mb-2"><label className="form-label">Treatment Notes</label>
                                    <textarea className="form-control form-control-sm" rows="2" value={form.treatment_notes} onChange={e => setForm({...form, treatment_notes: e.target.value})}></textarea></div>
                                <button className="btn btn-primary btn-sm" onClick={handleSave}>Save</button>
                                <button className="btn btn-outline-secondary btn-sm ms-1" onClick={() => setMode('view')}>Cancel</button>
                                {mode === 'edit' && <button className="btn btn-outline-danger btn-sm ms-1" onClick={handleDelete}><i className="bi-trash"></i></button>}
                            </div>
                        ) : selectedTooth && mode === 'view' ? (
                            <div>
                                <p><strong>Status:</strong> {getStatus(selectedTooth)}</p>
                                <p><strong>Condition:</strong> {records.find(r => r.tooth_number === selectedTooth)?.condition || '-'}</p>
                                <p><strong>Notes:</strong> {records.find(r => r.tooth_number === selectedTooth)?.treatment_notes || '-'}</p>
                                <button className="btn btn-outline-primary btn-sm" onClick={() => setMode('edit')}>Edit</button>
                            </div>
                        ) : <p className="text-muted">Click a tooth to view or edit.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}
