import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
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

const previewPaths = [
    "/dashboard",
    "/questions",
    "/papers",
    "/centres",
    "/device-security",
    "/distribution",
    "/trustees",
    "/release",
    "/offline",
    "/integrity",
    "/leaks",
    "/audit"
];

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

function ApplicationLayout() {

    const {
        user,
        allowedPaths,
        roleLabel,
        isAuthenticated,
        logout
    } = useAuth();

    // Development preview only

    const isPreview =
        import.meta.env.DEV && !isAuthenticated;

    const handleLogout = async () => {

        await logout();

        window.location.assign("/login");

    };

    // Preserve existing frontend preview

    if (isPreview) {
        return (
            <DashboardLayout
                user={{
                    username: "UI Preview",
                    role: "Not authenticated"
                }}
                allowedPaths={previewPaths}
                connectionStatus="unknown"
                onLogout={handleLogout}
            />
        );
    }

    // Authenticated application layout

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
                connectionStatus="unknown"
                onLogout={handleLogout}
            />

        </ProtectedRoute>
    );
}

export default function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Public Routes */}

                <Route
                    path="/"
                    element={<Login />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                {/* Application Routes */}

                <Route element={<ApplicationLayout />}>

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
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
                        path="/audit"
                        element={<AuditLogs />}
                    />

                    <Route
                        path="/leaks"
                        element={<ModulePending />}
                    />

                </Route>

                {/* Invalid Route */}

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}