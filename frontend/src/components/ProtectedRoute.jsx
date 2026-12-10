import {
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import useAuth from "../utils/useAuth";
import { hasPermission } from "../utils/permissions";

export default function ProtectedRoute({ children }) {

    const {
        user,
        loading,
        isAuthenticated
    } = useAuth();

    const location = useLocation();

    // Wait for authentication verification

    if (loading) {
        return (
            <section className="dashboard-panel">
                <h2>Verifying Authentication</h2>
                <p>
                    Please wait while your access
                    permissions are being verified.
                </p>
            </section>
        );
    }

    // Block unauthenticated users

    if (!isAuthenticated || !user) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    // Verify role-based page permissions

    if (!hasPermission(user.role, location.pathname)) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    // Allow authorized page access

    return children || <Outlet />;
}