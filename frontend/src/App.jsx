import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useNavigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ReceiverDashboard from "./pages/ReceiverDashboard";
import QuestionBank from "./pages/QuestionBank";
import PaperGeneration from "./pages/PaperGeneration";
import ExamCentres from "./pages/ExamCentres";
import DeviceSecurity from "./pages/DeviceSecurity";
import SecureDistribution from "./pages/SecureDistribution";
import TrusteeAuthorization from "./pages/TrusteeAuthorization";
import SecureRelease from "./pages/SecureRelease";
import OfflineRetrieval from "./pages/OfflineRetrieval";
import IntegrityVerification from "./pages/IntegrityVerification";
import AuditLogs from "./pages/AuditLogs";

import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import useAuth from "./utils/useAuth";


// ==========================================
// PENDING MODULE
// ==========================================

function ModulePending() {
    return (
        <section className="dashboard-panel">

            <h2>Module Under Development</h2>

            <p>
                This module will be available after
                implementation and backend integration.
            </p>

        </section>
    );
}


// ==========================================
// ROLE-BASED DASHBOARD
// ==========================================

function RoleDashboard() {

    const { user } = useAuth();

    if (!user) {

        return <Navigate to="/login" replace />;

    }

    switch (user.role) {

        case "sender":

            return <Dashboard />;

        case "receiver":

            return <ReceiverDashboard />;

        case "trustee":

            return <Dashboard />;

        default:

            return <Navigate to="/login" replace />;

    }

}


// ==========================================
// AUTHENTICATED APPLICATION LAYOUT
// ==========================================

function ApplicationLayout() {

    const navigate = useNavigate();

    const {
        user,
        allowedPaths,
        roleLabel,
        logout
    } = useAuth();

    const handleLogout = async () => {

        const result = await logout();

        if (result.success) {

            navigate("/login", { replace: true });

        } else {

            window.alert(
                result.message || "Logout failed. Please try again."
            );

        }

    };

    return (

        <ProtectedRoute>

            <DashboardLayout

                user={
                    user
                        ? {
                            ...user,
                            role: roleLabel
                        }
                        : null
                }

                allowedPaths={allowedPaths}

                onLogout={handleLogout}

            />

        </ProtectedRoute>

    );

}


// ==========================================
// APPLICATION ROUTES
// ==========================================

export default function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route element={<ApplicationLayout />}>

                    <Route
                        path="/dashboard"
                        element={<RoleDashboard />}
                    />

                    <Route
                        path="/questions"
                        element={<QuestionBank />}
                    />

                    <Route
                        path="/papers"
                        element={<PaperGeneration />}
                    />

                    <Route
                        path="/centres"
                        element={<ExamCentres />}
                    />

                    <Route
                        path="/device-security"
                        element={<DeviceSecurity />}
                    />

                    <Route
                        path="/distribution"
                        element={<SecureDistribution />}
                    />

                    <Route
                        path="/trustees"
                        element={<TrusteeAuthorization />}
                    />

                    <Route
                        path="/release"
                        element={<SecureRelease />}
                    />

                    <Route
                        path="/offline"
                        element={<OfflineRetrieval />}
                    />

                    <Route
                        path="/integrity"
                        element={<IntegrityVerification />}
                    />

                    <Route
                        path="/leaks"
                        element={<ModulePending />}
                    />

                    <Route
                        path="/audit"
                        element={<AuditLogs />}
                    />

                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>

    );

}