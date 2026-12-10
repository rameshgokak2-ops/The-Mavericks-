
import {
    History,
    ShieldAlert,
    Activity,
    Users,
    Search,
    Download,
    Info,
    Clock,
    ShieldCheck,
    FileText
} from "lucide-react";

import "../styles/AuditLogs.css";

const statistics = [
    {
        title: "Total Audit Events",
        value: "—",
        icon: History,
        description: "Recorded system activities"
    },
    {
        title: "Security Events",
        value: "—",
        icon: ShieldAlert,
        description: "Recorded security incidents"
    },
    {
        title: "User Activities",
        value: "—",
        icon: Users,
        description: "Recorded user actions"
    },
    {
        title: "Access Attempts",
        value: "—",
        icon: Activity,
        description: "Recorded access requests"
    }
];

const eventCategories = [
    {
        title: "Authentication Events",
        description: "Login, logout and failed authentication attempts.",
        icon: Users
    },
    {
        title: "Paper Management",
        description: "Paper generation, assignment and retrieval.",
        icon: FileText
    },
    {
        title: "Security Events",
        description: "Authorization failures and integrity violations.",
        icon: ShieldAlert
    },
    {
        title: "Trustee Authorization",
        description: "Trustee approvals and release authorization.",
        icon: ShieldCheck
    },
    {
        title: "Release Activities",
        description: "Scheduled release and offline retrieval events.",
        icon: Clock
    }
];

export default function AuditLogs() {
    return (
        <div className="audit-logs-page">

            {/* PAGE HEADING */}

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        INVESTIGATION
                    </p>

                    <h2>Audit Logs</h2>

                    <p>
                        Monitor system activities, security events
                        and examination paper access history.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-action-button"
                    disabled
                >
                    <Download size={18} />
                    Export Audit Report
                </button>

            </div>

            {/* INFORMATION NOTICE */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Audit records must originate from trusted
                    backend services. Live audit logging is
                    currently awaiting integration.
                </p>

            </div>

            {/* STATISTICS */}

            <div className="statistics-grid">

                {statistics.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <article
                            className="statistic-card"
                            key={stat.title}
                        >

                            <div className="statistic-icon">
                                <Icon size={23} />
                            </div>

                            <p>{stat.title}</p>

                            <h3>{stat.value}</h3>

                            <span>{stat.description}</span>

                        </article>
                    );
                })}

            </div>

            {/* AUDIT EVENT CATEGORIES */}

            <section className="dashboard-panel">

                <div className="panel-heading">

                    <Activity size={22} />

                    <h3>Audit Event Categories</h3>

                </div>

                <p className="panel-description">
                    Activities planned for audit monitoring
                </p>

                <div className="audit-category-grid">

                    {eventCategories.map((category) => {
                        const Icon = category.icon;

                        return (
                            <div
                                className="audit-category"
                                key={category.title}
                            >

                                <div className="audit-category-icon">
                                    <Icon size={22} />
                                </div>

                                <div>
                                    <h4>{category.title}</h4>

                                    <p>{category.description}</p>
                                </div>

                            </div>
                        );
                    })}

                </div>

            </section>

            {/* AUDIT LOG REPOSITORY */}

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>System Activity Records</h3>

                    <p>
                        Review recorded examination system events.
                    </p>

                </div>

                {/* SEARCH AND FILTERS */}

                <div className="question-filters">

                    <div className="question-search">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search audit records..."
                            aria-label="Search audit records"
                            disabled
                        />

                    </div>

                    <select
                        aria-label="Filter event type"
                        disabled
                    >
                        <option>All Event Types</option>
                        <option>Authentication</option>
                        <option>Paper Management</option>
                        <option>Security</option>
                        <option>Authorization</option>
                        <option>Release</option>
                    </select>

                    <select
                        aria-label="Filter severity"
                        disabled
                    >
                        <option>All Severity Levels</option>
                        <option>Information</option>
                        <option>Warning</option>
                        <option>Critical</option>
                    </select>

                    <input
                        type="date"
                        aria-label="Filter audit date"
                        disabled
                    />

                </div>

                {/* AUDIT TABLE */}

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>

                            <tr>
                                <th>Event ID</th>
                                <th>Timestamp</th>
                                <th>User / Actor</th>
                                <th>Event Type</th>
                                <th>Description</th>
                                <th>Severity</th>
                                <th>Outcome</th>
                            </tr>

                        </thead>

                        <tbody>

                            <tr>

                                <td colSpan={7}>

                                    <div className="question-empty">

                                        <History size={44} />

                                        <h4>
                                            No audit records available
                                        </h4>

                                        <p>
                                            System activity records will
                                            appear after backend integration.
                                        </p>

                                    </div>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Audit records unavailable</span>

                    <span>Backend integration pending</span>

                </div>

            </section>

            {/* AUDIT INTEGRITY */}

            <section className="dashboard-panel">

                <div className="panel-heading">

                    <ShieldCheck size={22} />

                    <h3>Audit Trail Integrity</h3>

                </div>

                <p className="panel-description">
                    Protection and accountability of audit records
                </p>

                <div className="audit-integrity-status">

                    <ShieldCheck size={36} />

                    <h4>Audit Integrity Not Verified</h4>

                    <p>
                        Trusted timestamps, tamper-evident logging
                        and record integrity verification require
                        backend security integration.
                    </p>

                </div>

            </section>

        </div>
    );
}
