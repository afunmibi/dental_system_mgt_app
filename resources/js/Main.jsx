import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DarkModeProvider } from './contexts/DarkModeContext';
import { SettingsProvider } from './contexts/SettingsContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PatientIndex from './pages/patients/Index';
import PatientCreate from './pages/patients/Create';
import PatientEdit from './pages/patients/Edit';
import PatientShow from './pages/patients/Show';
import AppointmentIndex from './pages/appointments/Index';
import AppointmentCreate from './pages/appointments/Create';
import Calendar from './pages/appointments/Calendar';
import DentalChartShow from './pages/dental-chart/Show';
import TreatmentPlanIndex from './pages/treatment-plans/Index';
import TreatmentPlanCreate from './pages/treatment-plans/Create';
import TreatmentPlanShow from './pages/treatment-plans/Show';
import VisitIndex from './pages/visits/Index';
import VisitCreate from './pages/visits/Create';
import BillingIndex from './pages/billing/Index';
import InvoiceShow from './pages/billing/InvoiceShow';
import Receipt from './pages/billing/Receipt';
import PrescriptionIndex from './pages/prescriptions/Index';
import PrescriptionCreate from './pages/prescriptions/Create';
import LabIndex from './pages/lab/Index';
import LabShow from './pages/lab/Show';
import LabEdit from './pages/lab/Edit';
import LabCreate from './pages/lab/Create';
import XrayIndex from './pages/xray/Index';
import XrayCreate from './pages/xray/Create';
import QueueIndex from './pages/queue/Index';
import ReportsIndex from './pages/reports/Index';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminRoles from './pages/admin/Roles';
import AdminSettings from './pages/admin/Settings';
import DentistWorkspace from './pages/dentist/Workspace';
import Services from './pages/admin/Services';
import PharmacyIndex from './pages/pharmacy/Index';
import NotFound from './pages/errors/NotFound';
import Unauthorized from './pages/errors/Unauthorized';

function PrivateRoute({ children, roles }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="d-flex justify-content-center align-items-center min-vh-100"><div className="spinner-border"></div></div>;
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role?.slug)) return <Unauthorized />;
    return <Layout>{children}</Layout>;
}

// A dentist lands on their consolidated clinical desk; everyone else keeps the stats dashboard.
function Home() {
    const { user } = useAuth();
    return user?.role?.slug === 'dentist' ? <DentistWorkspace /> : <Dashboard />;
}

export default function Main() {
    return (
        <BrowserRouter>
            <SettingsProvider>
                <DarkModeProvider>
                    <AuthProvider>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist', 'accountant', 'lab_technician', 'radiographer']}><Home /></PrivateRoute>} />
                        <Route path="/dentist" element={<PrivateRoute roles={['admin', 'dentist']}><DentistWorkspace /></PrivateRoute>} />
                        <Route path="/patients" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist']}><PatientIndex /></PrivateRoute>} />
                        <Route path="/patients/create" element={<PrivateRoute roles={['admin', 'dentist', 'receptionist']}><PatientCreate /></PrivateRoute>} />
                        <Route path="/patients/:id/edit" element={<PrivateRoute roles={['admin', 'dentist', 'receptionist']}><PatientEdit /></PrivateRoute>} />
                        <Route path="/patients/:id" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist']}><PatientShow /></PrivateRoute>} />
                        <Route path="/patients/:id/dental-chart" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse']}><DentalChartShow /></PrivateRoute>} />
                        <Route path="/appointments" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist']}><AppointmentIndex /></PrivateRoute>} />
                        <Route path="/appointments/create" element={<PrivateRoute roles={['admin', 'dentist', 'receptionist']}><AppointmentCreate /></PrivateRoute>} />
                        <Route path="/appointments/calendar" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist']}><Calendar /></PrivateRoute>} />
                        <Route path="/treatment-plans" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist']}><TreatmentPlanIndex /></PrivateRoute>} />
                        <Route path="/treatment-plans/create" element={<PrivateRoute roles={['admin', 'dentist']}><TreatmentPlanCreate /></PrivateRoute>} />
                        <Route path="/treatment-plans/:id" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse']}><TreatmentPlanShow /></PrivateRoute>} />
                        <Route path="/visits" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse']}><VisitIndex /></PrivateRoute>} />
                        <Route path="/visits/create" element={<PrivateRoute roles={['admin', 'dentist', 'receptionist']}><VisitCreate /></PrivateRoute>} />
                        <Route path="/billing" element={<PrivateRoute roles={['admin', 'accountant']}><BillingIndex /></PrivateRoute>} />
                        <Route path="/billing/:id" element={<PrivateRoute roles={['admin', 'accountant']}><InvoiceShow /></PrivateRoute>} />
                        <Route path="/billing/:id/receipt" element={<PrivateRoute roles={['admin', 'accountant']}><Receipt /></PrivateRoute>} />
                        <Route path="/prescriptions" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist', 'pharmacist']}><PrescriptionIndex /></PrivateRoute>} />
                        <Route path="/pharmacy" element={<PrivateRoute roles={['admin', 'pharmacist']}><PharmacyIndex /></PrivateRoute>} />
                        <Route path="/services" element={<PrivateRoute roles={['admin', 'accountant', 'receptionist']}><Services /></PrivateRoute>} />
                        <Route path="/prescriptions/create" element={<PrivateRoute roles={['admin', 'dentist']}><PrescriptionCreate /></PrivateRoute>} />
                        <Route path="/lab" element={<PrivateRoute roles={['admin', 'dentist', 'lab_technician']}><LabIndex /></PrivateRoute>} />
                        <Route path="/lab/create" element={<PrivateRoute roles={['admin', 'dentist']}><LabCreate /></PrivateRoute>} />
                        <Route path="/lab/:id" element={<PrivateRoute roles={['admin', 'dentist', 'lab_technician']}><LabShow /></PrivateRoute>} />
                        <Route path="/lab/:id/edit" element={<PrivateRoute roles={['admin', 'dentist']}><LabEdit /></PrivateRoute>} />
                        <Route path="/xrays" element={<PrivateRoute roles={['admin', 'dentist', 'radiographer']}><XrayIndex /></PrivateRoute>} />
                        <Route path="/xrays/create" element={<PrivateRoute roles={['admin', 'dentist']}><XrayCreate /></PrivateRoute>} />
                        <Route path="/queue" element={<PrivateRoute roles={['admin', 'dentist', 'dental_nurse', 'receptionist']}><QueueIndex /></PrivateRoute>} />
                        <Route path="/reports" element={<PrivateRoute roles={['admin', 'accountant']}><ReportsIndex /></PrivateRoute>} />
                        <Route path="/admin" element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
                        <Route path="/admin/users" element={<PrivateRoute roles={['admin']}><AdminUsers /></PrivateRoute>} />
                        <Route path="/admin/roles" element={<PrivateRoute roles={['admin']}><AdminRoles /></PrivateRoute>} />
                        <Route path="/admin/settings" element={<PrivateRoute roles={['admin']}><AdminSettings /></PrivateRoute>} />
                        <Route path="/unauthorized" element={<Unauthorized />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                    </AuthProvider>
                </DarkModeProvider>
            </SettingsProvider>
        </BrowserRouter>
    );
}
