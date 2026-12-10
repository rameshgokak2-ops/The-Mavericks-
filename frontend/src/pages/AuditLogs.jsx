import { useEffect, useState } from "react";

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
    FileText,
    RefreshCw,
    CheckCircle2,
    XCircle,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import {
    getAuditStats,
    getAuditLogs
} from "../services/api";

import "../styles/AuditLogs.css";


const PAGE_SIZE = 20;


// ==========================================
// AUDIT EVENT CATEGORIES
// ==========================================

const eventCategories = [
    {
        title: "Authentication Events",
        description: "Login, logout and failed authentication attempts.",
        icon: Users
    },
    {
        title: "Paper Management",
        description: "Paper generation and centre assignment.",
        icon: FileText
    },
    {
        title: "Security Events",
        description: "Unauthorized access and permission failures.",
        icon: ShieldAlert
    },
    {
        title: "Trustee Authorization",
        description: "Trustee approval logging awaiting security integration.",
        icon: ShieldCheck
    },
    {
        title: "Release Activities",
        description: "Secure release and offline retrieval logging pending.",
        icon: Clock
    }
];


// ==========================================
// FORMAT TIMESTAMP
// ==========================================

function formatTimestamp(value) {

    if (!value) return "—";

    const normalized = value.includes("T")
        ? value
        : value.replace(" ", "T") + "Z";

    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "medium"
    });

}


// ==========================================
// FORMAT ACTION
// ==========================================

function formatAction(value) {

    if (!value) return "—";

    return value
        .toLowerCase()
        .split("_")
        .map(
            word =>
                word.charAt(0).toUpperCase() +
                word.slice(1)
        )
        .join(" ");

}


// ==========================================
// FORMAT ROLE
// ==========================================

function formatRole(role) {

    const roles = {
        sender: "Examination Authority",
        receiver: "Examination Centre",
        trustee: "Independent Trustee",
        system: "System",
        unknown: "Unknown"
    };

    return roles[role] || role || "—";

}


// ==========================================
// STATUS INDICATOR
// ==========================================

function AuditStatus({ status }) {

    const configurations = {

        success: {
            label: "Success",
            icon: CheckCircle2
        },

        failed: {
            label: "Failed",
            icon: XCircle
        },

        denied: {
            label: "Denied",
            icon: ShieldAlert
        }

    };

    const configuration = configurations[status];

    if (!configuration) {

        return (
            <span className="audit-status">
                Unknown
            </span>
        );

    }

    const Icon = configuration.icon;

    return (

        <span className={`audit-status audit-status-${status}`}>

            <Icon size={14} />

            {configuration.label}

        </span>

    );

}


// ==========================================
// AUDIT LOGS PAGE
// ==========================================

export default function AuditLogs() {

    const [statistics, setStatistics] = useState(null);

    const [logs, setLogs] = useState([]);

    const [search, setSearch] = useState("");

    const [debouncedSearch, setDebouncedSearch] =
        useState("");

    const [action, setAction] = useState("");

    const [status, setStatus] = useState("");

    const [role, setRole] = useState("");

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(0);

    const [totalLogs, setTotalLogs] = useState(0);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);


    // ======================================
    // SEARCH DEBOUNCE
    // ======================================

    useEffect(() => {

        const timer = setTimeout(() => {

            setDebouncedSearch(search);

            setPage(1);

        }, 300);

        return () => clearTimeout(timer);

    }, [search]);


    // ======================================
    // LOAD AUDIT DATA
    // ======================================

    useEffect(() => {

        let active = true;

        async function loadAuditData() {

            setLoading(true);

            setError("");

            try {

                const [
                    statsResponse,
                    logsResponse
                ] = await Promise.all([

                    getAuditStats(),

                    getAuditLogs({

                        search: debouncedSearch,

                        action,

                        status,

                        role,

                        page,

                        limit: PAGE_SIZE

                    })

                ]);


                if (!active) return;


                if (
                    statsResponse.status !== "success" ||
                    logsResponse.status !== "success"
                ) {

                    throw new Error(
                        "Unable to retrieve audit records."
                    );

                }


                setStatistics(
                    statsResponse.statistics
                );

                setLogs(
                    logsResponse.logs || []
                );

                setTotalLogs(
                    logsResponse.total_logs || 0
                );

                setTotalPages(
                    logsResponse.total_pages || 0
                );


                if (
                    logsResponse.total_pages > 0 &&
                    page > logsResponse.total_pages
                ) {

                    setPage(
                        logsResponse.total_pages
                    );

                }

            } catch (err) {

                if (!active) return;

                setError(
                    err.message ||
                    "Unable to connect to the audit service."
                );

                setStatistics(null);

                setLogs([]);

                setTotalLogs(0);

                setTotalPages(0);

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        loadAuditData();

        return () => {

            active = false;

        };

    }, [

        debouncedSearch,

        action,

        status,

        role,

        page,

        refreshKey

    ]);


    // ======================================
    // REFRESH
    // ======================================

    function handleRefresh() {

        setRefreshKey(
            previous => previous + 1
        );

    }


    // ======================================
    // CLEAR FILTERS
    // ======================================

    function clearFilters() {

        setSearch("");

        setDebouncedSearch("");

        setAction("");

        setStatus("");

        setRole("");

        setPage(1);

    }


    // ======================================
    // LIVE STATISTICS
    // ======================================

    const statisticCards = [

        {
            title: "Total Audit Events",
            value: statistics?.total_events ?? "—",
            icon: History,
            description: "Recorded system activities"
        },

        {
            title: "Successful Events",
            value: statistics?.successful_events ?? "—",
            icon: ShieldCheck,
            description: "Successfully completed activities"
        },

        {
            title: "Failed Events",
            value: statistics?.failed_events ?? "—",
            icon: Activity,
            description: "Recorded operation failures"
        },

        {
            title: "Denied Events",
            value: statistics?.denied_events ?? "—",
            icon: ShieldAlert,
            description: "Blocked unauthorized activities"
        }

    ];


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
                        and examination paper management history.
                    </p>

                </div>

                <div className="audit-heading-actions">

                    <button

                        type="button"

                        className="audit-secondary-button"

                        onClick={handleRefresh}

                        disabled={loading}

                    >

                        <RefreshCw size={18} />

                        Refresh

                    </button>

                    <button

                        type="button"

                        className="primary-action-button"

                        disabled

                        title="Audit report export is not yet available"

                    >

                        <Download size={18} />

                        Export Audit Report

                    </button>

                </div>

            </div>


            {/* INFORMATION NOTICE */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>

                    Audit records are retrieved from the backend
                    database. Authentication, paper generation,
                    assignment and unauthorized access logging
                    are connected. Tamper-resistant protection
                    remains pending.

                </p>

            </div>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="audit-error">

                    <AlertCircle size={20} />

                    <div>

                        <strong>
                            Unable to load audit records
                        </strong>

                        <p>{error}</p>

                    </div>

                    <button

                        type="button"

                        onClick={handleRefresh}

                        disabled={loading}

                    >

                        Retry

                    </button>

                </div>

            )}


            {/* STATISTICS */}

            <div className="statistics-grid">

                {statisticCards.map((stat) => {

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

                            <h3>

                                {typeof stat.value === "number"

                                    ? stat.value.toLocaleString("en-IN")

                                    : stat.value

                                }

                            </h3>

                            <span>
                                {stat.description}
                            </span>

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

                    Connected and planned audit monitoring
                    activities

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

                        Review recorded examination system
                        events and access attempts.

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

                            maxLength={200}

                            value={search}

                            onChange={event => {

                                setSearch(event.target.value);

                            }}

                        />

                    </div>


                    {/* ACTION FILTER */}

                    <select

                        aria-label="Filter event type"

                        value={action}

                        onChange={event => {

                            setAction(event.target.value);

                            setPage(1);

                        }}

                    >

                        <option value="">
                            All Event Types
                        </option>

                        <option value="LOGIN">
                            Login
                        </option>

                        <option value="LOGOUT">
                            Logout
                        </option>

                        <option value="PAPER_GENERATION">
                            Paper Generation
                        </option>

                        <option value="BATCH_GENERATION">
                            Batch Generation
                        </option>

                        <option value="PAPER_ASSIGNMENT">
                            Paper Assignment
                        </option>

                        <option value="UNAUTHORIZED_ACCESS">
                            Unauthorized Access
                        </option>

                    </select>


                    {/* STATUS FILTER */}

                    <select

                        aria-label="Filter audit status"

                        value={status}

                        onChange={event => {

                            setStatus(event.target.value);

                            setPage(1);

                        }}

                    >

                        <option value="">
                            All Statuses
                        </option>

                        <option value="success">
                            Success
                        </option>

                        <option value="failed">
                            Failed
                        </option>

                        <option value="denied">
                            Denied
                        </option>

                    </select>


                    {/* ROLE FILTER */}

                    <select

                        aria-label="Filter user role"

                        value={role}

                        onChange={event => {

                            setRole(event.target.value);

                            setPage(1);

                        }}

                    >

                        <option value="">
                            All Roles
                        </option>

                        <option value="sender">
                            Examination Authority
                        </option>

                        <option value="receiver">
                            Examination Centre
                        </option>

                        <option value="trustee">
                            Independent Trustee
                        </option>

                        <option value="system">
                            System
                        </option>

                        <option value="unknown">
                            Unknown
                        </option>

                    </select>

                    <button

                        type="button"

                        className="audit-secondary-button"

                        onClick={clearFilters}

                    >

                        Clear Filters

                    </button>

                </div>


                {/* AUDIT TABLE */}

                <div className="question-table-wrapper">

                    <table className="question-table audit-table">

                        <thead>

                            <tr>

                                <th>Event ID</th>

                                <th>Timestamp</th>

                                <th>User / Actor</th>

                                <th>Event Type</th>

                                <th>Resource ID</th>

                                <th>Description</th>

                                <th>Outcome</th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>

                                    <td colSpan={7}>

                                        <div className="question-empty">

                                            <LoaderCircle

                                                size={38}

                                                className="audit-spinner"

                                            />

                                            <h4>
                                                Loading audit records
                                            </h4>

                                            <p>

                                                Retrieving system
                                                activity history.

                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : error ? (

                                <tr>

                                    <td colSpan={7}>

                                        <div className="question-empty">

                                            <AlertCircle size={40} />

                                            <h4>
                                                Audit records unavailable
                                            </h4>

                                            <p>

                                                Refresh the page
                                                to try again.

                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : logs.length === 0 ? (

                                <tr>

                                    <td colSpan={7}>

                                        <div className="question-empty">

                                            <History size={44} />

                                            <h4>
                                                No audit records found
                                            </h4>

                                            <p>

                                                No recorded activities
                                                match the selected filters.

                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : (

                                logs.map(log => (

                                    <tr key={log.id}>

                                        <td>

                                            <span className="audit-event-id">

                                                AUD-{

                                                    String(log.id)

                                                        .padStart(6, "0")

                                                }

                                            </span>

                                        </td>

                                        <td className="audit-timestamp">

                                            {formatTimestamp(
                                                log.created_at
                                            )}

                                        </td>

                                        <td>

                                            <div className="audit-user">

                                                <strong>

                                                    {log.username ||
                                                        "anonymous"}

                                                </strong>

                                                <span>

                                                    {formatRole(log.role)}

                                                </span>

                                            </div>

                                        </td>

                                        <td>

                                            {formatAction(log.action)}

                                        </td>

                                        <td>

                                            <span

                                                className="audit-resource-id"

                                                title={log.resource_id || ""}

                                            >

                                                {log.resource_id || "—"}

                                            </span>

                                        </td>

                                        <td className="audit-description">

                                            {log.details || "—"}

                                        </td>

                                        <td>

                                            <AuditStatus
                                                status={log.status}
                                            />

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>


                {/* PAGINATION */}

                <div className="repository-footer audit-footer">

                    <span>

                        {loading

                            ? "Loading records..."

                            : error

                                ? "Records unavailable"

                                : totalLogs === 0

                                    ? "Showing 0 records"

                                    : `Showing ${
                                        (page - 1) * PAGE_SIZE + 1
                                    }–${
                                        Math.min(
                                            page * PAGE_SIZE,
                                            totalLogs
                                        )
                                    } of ${totalLogs} records`

                        }

                    </span>

                    <div className="audit-pagination">

                        <button

                            type="button"

                            aria-label="Previous page"

                            disabled={page <= 1 || loading || !!error}

                            onClick={() => {

                                setPage(
                                    previous => previous - 1
                                );

                            }}

                        >

                            <ChevronLeft size={18} />

                            Previous

                        </button>

                        <span>

                            Page {totalPages === 0 ? 0 : page}
                            {" "}of {totalPages}

                        </span>

                        <button

                            type="button"

                            aria-label="Next page"

                            disabled={
                                page >= totalPages ||
                                loading ||
                                !!error
                            }

                            onClick={() => {

                                setPage(
                                    previous => previous + 1
                                );

                            }}

                        >

                            Next

                            <ChevronRight size={18} />

                        </button>

                    </div>

                </div>

            </section>


            {/* AUDIT INTEGRITY */}

            <section className="dashboard-panel">

                <div className="panel-heading">

                    <ShieldCheck size={22} />

                    <h3>Audit Trail Integrity</h3>

                </div>

                <p className="panel-description">

                    Protection and accountability
                    of audit records

                </p>

                <div className="audit-integrity-status">

                    <ShieldCheck size={36} />

                    <h4>Audit Integrity Not Verified</h4>

                    <p>

                        Audit records are stored in the backend
                        database. Trusted timestamps,
                        tamper-evident logging and cryptographic
                        record integrity verification require
                        further security integration.

                    </p>

                </div>

            </section>

        </div>

    );

}