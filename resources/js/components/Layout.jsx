import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useDarkMode } from '../contexts/DarkModeContext';
import { useSettings } from '../contexts/SettingsContext';
import BackButton from './BackButton';
import { useState, useEffect } from 'react';

// Grouped, role-separated navigation. A section only renders when it has at
// least one item the signed-in user's role can access.
const navSections = [
    {
        title: null,
        items: [
            { to: '/dentist', label: 'My Clinic', icon: 'bi-clipboard2-pulse', roles: ['dentist'] },
            { to: '/', label: 'Dashboard', icon: 'bi-speedometer2', roles: ['admin', 'dental_nurse', 'receptionist', 'accountant', 'lab_technician', 'radiographer', 'pharmacist'] },
        ],
    },
    {
        title: 'Clinical',
        items: [
            { to: '/visits', label: 'Visits', icon: 'bi-journal-text', roles: ['admin', 'dentist', 'dental_nurse'] },
            { to: '/prescriptions', label: 'Prescriptions', icon: 'bi-capsule', roles: ['admin', 'dentist', 'dental_nurse', 'receptionist', 'pharmacist'] },
            { to: '/treatment-plans', label: 'Treatment Plans', icon: 'bi-file-medical', roles: ['admin', 'dentist', 'dental_nurse', 'receptionist'] },
            { to: '/lab', label: 'Lab Cases', icon: 'bi-tools', roles: ['admin', 'dentist', 'lab_technician'] },
            { to: '/xrays', label: 'X-Rays', icon: 'bi-x-ray', roles: ['admin', 'dentist', 'radiographer'] },
            { to: '/pharmacy', label: 'Pharmacy', icon: 'bi-prescription2', roles: ['admin', 'pharmacist'] },
        ],
    },
    {
        title: 'Front Desk',
        items: [
            { to: '/patients', label: 'Patients', icon: 'bi-people', roles: ['admin', 'dentist', 'dental_nurse', 'receptionist'] },
            { to: '/appointments', label: 'Appointments', icon: 'bi-calendar-check', roles: ['admin', 'dentist', 'dental_nurse', 'receptionist'] },
            { to: '/queue', label: 'Queue', icon: 'bi-list-ol', roles: ['admin', 'dentist', 'dental_nurse', 'receptionist'] },
        ],
    },
    {
        title: 'Finance',
        items: [
            { to: '/billing', label: 'Billing', icon: 'bi-cash-coin', roles: ['admin', 'accountant'] },
            { to: '/reports', label: 'Reports', icon: 'bi-graph-up', roles: ['admin', 'accountant'] },
            { to: '/services', label: 'Services & Prices', icon: 'bi-tags', roles: ['admin', 'accountant', 'receptionist'] },
        ],
    },
    {
        title: 'Administration',
        items: [
            { to: '/admin', label: 'Admin', icon: 'bi-gear', roles: ['admin'] },
        ],
    },
];

export default function Layout({ children }) {
    const { user, logout } = useAuth();
    const { dark, toggle } = useDarkMode();
    const { settings } = useSettings();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Close the mobile drawer whenever the route changes.
    useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

    // Prevent body scroll while the mobile drawer is open.
    useEffect(() => {
        document.body.style.overflow = sidebarOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [sidebarOpen]);

    const handleLogout = () => { logout(); navigate('/login'); };

    if (!user) return children;

    const role = user.role?.slug;
    const visibleSections = navSections
        .map(section => ({ ...section, items: section.items.filter(i => i.roles.includes(role)) }))
        .filter(section => section.items.length > 0);

    const navInner = (
        <>
            <div className="p-3 border-bottom border-secondary">
                <h6 className="mb-0 text-white text-truncate" title={settings.hospital_name}>
                    🦷 {settings.hospital_name}
                </h6>
                <small className="text-secondary d-block text-truncate">{user.name} · {user.role?.name}</small>
            </div>
            <div className="p-2">
                {visibleSections.map((section, idx) => (
                    <div key={section.title || `section-${idx}`}>
                        {section.title && <div className="px-3 pt-3 pb-1 text-uppercase text-secondary" style={{ fontSize: '.7rem', letterSpacing: '.05em' }}>{section.title}</div>}
                        {section.items.map(item => (
                            <Link key={item.to} to={item.to}
                                className={`d-flex align-items-center gap-2 px-3 py-2 rounded text-decoration-none mb-1 ${location.pathname === item.to ? 'bg-primary text-white' : 'text-white-50'}`}>
                                <i className={`bi ${item.icon}`}></i> {item.label}
                            </Link>
                        ))}
                    </div>
                ))}
            </div>
            <div className="mt-auto p-3 border-top border-secondary small text-secondary">
                {settings.hospital_phone && <div className="text-truncate"><i className="bi bi-telephone me-1"></i>{settings.hospital_phone}</div>}
                {settings.hospital_address && <div className="text-truncate" title={settings.hospital_address}><i className="bi bi-geo-alt me-1"></i>{settings.hospital_address}</div>}
            </div>
        </>
    );

    return (
        <div className="app-shell d-flex" style={{ minHeight: '100vh' }}>
            {/* Mobile backdrop */}
            {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)}></div>}

            {/* Desktop sidebar */}
            <nav className="app-sidebar bg-dark text-white d-none d-md-flex d-flex-column" style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 250, zIndex: 1030, overflowY: 'auto' }}>
                <div className="d-flex flex-column" style={{ minHeight: '100%' }}>{navInner}</div>
            </nav>

            {/* Mobile off-canvas drawer */}
            <nav className={`app-sidebar bg-dark text-white d-flex d-md-none flex-column ${sidebarOpen ? 'mobile-open' : ''}`}
                style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 260, maxWidth: '80vw', zIndex: 1040, overflowY: 'auto', transform: 'translateX(-105%)', transition: 'transform .25s ease' }}>
                {navInner}
            </nav>

            <div className="app-content d-flex flex-column" style={{ flex: 1, marginLeft: undefined }}>
                <nav className="navbar navbar-expand bg-white border-bottom shadow-sm px-2 px-md-3 sticky-top">
                    <button className="btn btn-outline-secondary d-md-none me-2" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
                        <i className="bi-list"></i>
                    </button>
                    <span className="navbar-text fw-semibold text-truncate d-md-none flex-grow-1">{settings.hospital_name}</span>
                    <div className="ms-auto d-flex align-items-center gap-2">
                        <button className="btn btn-sm btn-outline-secondary" onClick={toggle} aria-label="Toggle dark mode">
                            <i className={`bi ${dark ? 'bi-sun' : 'bi-moon'}`}></i>
                        </button>
                        <span className="text-muted small d-none d-sm-inline">{user.name}</span>
                        <button className="btn btn-sm btn-outline-danger" onClick={handleLogout}>
                            <i className="bi-box-arrow-right"></i><span className="d-none d-sm-inline ms-1">Logout</span>
                        </button>
                    </div>
                </nav>
                <main className="flex-grow-1 p-2 p-md-4 bg-light">
                    <BackButton />
                    {children}
                </main>
            </div>
        </div>
    );
}
