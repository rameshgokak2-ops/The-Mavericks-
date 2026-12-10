import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { checkBackendHealth } from "../services/api";

import "../styles/DashboardLayout.css";

// ==========================================
// PAGE TITLES
// ==========================================

const pageTitles = {
    "/dashboard": "Examination Dashboard",
    "/questions": "Question Bank",
    "/papers": "Paper Generation",
    "/centres": "Examination Centres",
    "/device-security": "Device-Bound Security",
    "/distribution": "Secure Multi-Device Distribution",
    "/trustees": "Trustee Authorization",
    "/release": "Secure Paper Release",
    "/offline": "Offline Retrieval",
    "/integrity": "Integrity Verification",
    "/leaks": "Leak Intelligence",
    "/audit": "Audit Logs"
};

// ==========================================
// DASHBOARD LAYOUT
// ==========================================

export default function DashboardLayout({
    user = null,
    allowedPaths = [],
    onLogout
}) {

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [connectionStatus, setConnectionStatus] =
        useState("unknown");

    const location = useLocation();

    const pageTitle =
        pageTitles[location.pathname] || "Ghost Paper";

    // ==========================================
    // LIVE BACKEND HEALTH MONITORING
    // ==========================================

    useEffect(() => {

        let active = true;
        let checking = false;

        async function monitorBackend() {

            if (checking) return;

            checking = true;

            try {

                const result = await checkBackendHealth();

                if (active) {

                    setConnectionStatus(
                        result.connected
                            ? "online"
                            : "offline"
                    );

                }

            } catch {

                if (active) {
                    setConnectionStatus("offline");
                }

            } finally {

                checking = false;

            }
        }

        // Check immediately

        monitorBackend();

        // Check every 15 seconds

        const interval = setInterval(
            monitorBackend,
            15000
        );

        // Cleanup when leaving dashboard

        return () => {

            active = false;

            clearInterval(interval);

        };

    }, []);

    // ==========================================
    // DASHBOARD INTERFACE
    // ==========================================

    return (
        <div className="dashboard-layout">

            {sidebarOpen && (
                <button
                    type="button"
                    className="sidebar-overlay"
                    aria-label="Close navigation"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}

            <div
                className={`sidebar-container ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}
            >

                <Sidebar
                    allowedPaths={allowedPaths}
                    onLogout={onLogout}
                />

            </div>

            {/* Main Dashboard */}

            <div className="dashboard-main">

                <Header
                    title={pageTitle}
                    section="Examination Portal"
                    user={user}
                    connectionStatus={connectionStatus}
                    onMenuClick={() =>
                        setSidebarOpen(!sidebarOpen)
                    }
                />

                {/* Page Content */}

                <main
                    className="dashboard-content"
                    onClick={() => setSidebarOpen(false)}
                >

                    <Outlet />

                </main>

                {/* Footer */}

                <footer className="dashboard-footer">

                    <span>
                        © 2026 GHOST PAPER
                    </span>

                    <span>
                        Secure. Fair. Traceable.
                    </span>

                    <span>
                        THE MAVERICKS
                    </span>

                </footer>

            </div>

        </div>
    );
}