import { useState, useEffect } from "react";

import {
    Building2,
    Database,
    Users,
    FileText,
    LockKeyhole,
    ShieldCheck,
    WifiOff,
    Activity,
    Info,
    Layers,
    FileCheck,
    RefreshCw,
    AlertCircle,
    LoaderCircle
} from "lucide-react";

import { getSenderDashboard } from "../services/api";
import useAuth from "../utils/useAuth";

import "../styles/Dashboard.css";


// ==========================================
// FORMAT HELPERS
// ==========================================

function formatNumber(value) {

    return Number(value ?? 0).toLocaleString("en-IN");

}


function formatDate(value) {

    if (!value) return "Unavailable";

    const date = new Date(value.replace(" ", "T") + "Z");

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-IN");

}


// ==========================================
// TRUSTEE DASHBOARD
// ==========================================

function TrusteeDashboard() {

    return (

        <div className="dashboard-page">

            <div className="dashboard-welcome">

                <div>

                    <p className="dashboard-eyebrow">
                        GHOST PAPER
                    </p>

                    <h2>Trustee Overview</h2>

                    <p>
                        Independent examination authorization.
                    </p>

                </div>

                <div className="portal-label">

                    <ShieldCheck size={18} />

                    Trustee Portal

                </div>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Trustee authorization and emergency recovery
                    are awaiting security integration.
                </p>

            </div>

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <Users size={22} />

                        <h3>Collective Authorization</h3>

                    </div>

                    <div className="approval-count">

                        3 of 5 required

                    </div>

                    <p className="panel-note">

                        Live approval records are unavailable.

                    </p>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <LockKeyhole size={22} />

                        <h3>Secure Release</h3>

                    </div>

                    <div className="release-status">

                        <LockKeyhole size={30} />

                        <div>

                            <h4>Pending Integration</h4>

                            <p>
                                Authorization is currently unavailable.
                            </p>

                        </div>

                    </div>

                </section>

            </div>

        </div>

    );

}


// ==========================================
// LIVE SENDER DASHBOARD
// ==========================================

function SenderDashboard() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refreshVersion, setRefreshVersion] = useState(0);


    // ======================================
    // FETCH LIVE DASHBOARD DATA
    // ======================================

    useEffect(() => {

        let active = true;

        async function loadDashboard() {

            try {

                const response = await getSenderDashboard();

                if (!active) return;

                if (
                    response.status !== "success" ||
                    !response.sender ||
                    !response.statistics ||
                    !response.release_requirements ||
                    !response.connectivity_scenario ||
                    !Array.isArray(response.recent_batches) ||
                    !Array.isArray(response.recent_assignments)
                ) {

                    throw new Error(
                        "Invalid dashboard response."
                    );

                }

                setData(response);

            } catch (error) {

                if (active) {

                    setData(null);

                    setError(
                        error.message ||
                        "Unable to retrieve dashboard statistics."
                    );

                }

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        loadDashboard();

        return () => {

            active = false;

        };

    }, [refreshVersion]);


    // ======================================
    // REFRESH DASHBOARD
    // ======================================

    function refreshDashboard() {

        setLoading(true);

        setError("");

        setRefreshVersion(previous => previous + 1);

    }


    // ======================================
    // LOADING STATE
    // ======================================

    if (loading) {

        return (

            <div className="dashboard-page">

                <section className="dashboard-panel">

                    <div className="activity-empty">

                        <LoaderCircle
                            size={38}
                            className="generation-spinner"
                        />

                        <h3>Loading Examination Dashboard</h3>

                        <p>
                            Retrieving live database statistics...
                        </p>

                    </div>

                </section>

            </div>

        );

    }


    // ======================================
    // ERROR STATE
    // ======================================

    if (error || !data) {

        return (

            <div className="dashboard-page">

                <section className="dashboard-panel">

                    <div className="activity-empty">

                        <AlertCircle size={38} />

                        <h3>Dashboard Unavailable</h3>

                        <p>
                            {error || "No dashboard data available."}
                        </p>

                        <button

                            type="button"

                            className="secondary-generation-button"

                            onClick={refreshDashboard}

                        >

                            <RefreshCw size={17} />

                            Retry

                        </button>

                    </div>

                </section>

            </div>

        );

    }


    const {
        sender,
        statistics,
        release_requirements,
        connectivity_scenario,
        recent_batches,
        recent_assignments
    } = data;


    // ======================================
    // LIVE STATISTICS
    // ======================================

    const dashboardStatistics = [

        {
            title: "Examination Centres",
            value: statistics.total_centres,
            icon: Building2,
            description:
                `${formatNumber(statistics.active_centres)} active centres`
        },

        {
            title: "Question Bank",
            value: statistics.total_questions,
            icon: Database,
            description:
                `${statistics.total_topics} topics · ${statistics.total_setters} setters`
        },

        {
            title: "Registered Trustees",
            value: statistics.registered_trustees,
            icon: Users,
            description:
                `${release_requirements.required_trustees} required trustees`
        },

        {
            title: "Generated Papers",
            value: statistics.total_papers,
            icon: FileText,
            description: "Permanently stored papers"
        },

        {
            title: "Examination Batches",
            value: statistics.total_batches,
            icon: Layers,
            description:
                `${statistics.fairness_passed_batches} fairness passed`
        },

        {
            title: "Assigned Papers",
            value: statistics.assigned_papers,
            icon: FileCheck,
            description:
                `${formatNumber(statistics.assigned_centres)} distinct centres`
        },

        {
            title: "Unassigned Papers",
            value: statistics.unassigned_papers,
            icon: FileText,
            description: "Awaiting centre allocation"
        },

        {
            title: "Registered Receivers",
            value: statistics.registered_receivers,
            icon: Users,
            description: "Active receiver accounts"
        }

    ];


    // ======================================
    // SENDER DASHBOARD UI
    // ======================================

    return (

        <div className="dashboard-page">

            {/* WELCOME SECTION */}

            <div className="dashboard-welcome">

                <div>

                    <p className="dashboard-eyebrow">

                        GHOST PAPER

                    </p>

                    <h2>Examination Overview</h2>

                    <p>

                        Welcome, {sender.full_name}.

                        Manage your examination ecosystem.

                    </p>

                </div>

                <div className="portal-label">

                    <ShieldCheck size={18} />

                    Examination Authority

                </div>

            </div>


            {/* DATABASE STATUS */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>

                    Dashboard statistics are retrieved from
                    the examination database. Security and
                    leak detection integration remain pending.

                </p>

            </div>


            {/* REFRESH CONTROL */}

            <div className="module-heading">

                <div>

                    <h2>System Statistics</h2>

                    <p>

                        Current examination database information

                    </p>

                </div>

                <button

                    type="button"

                    className="secondary-generation-button"

                    onClick={refreshDashboard}

                >

                    <RefreshCw size={18} />

                    Refresh Dashboard

                </button>

            </div>


            {/* LIVE STATISTIC CARDS */}

            <div className="statistics-grid">

                {dashboardStatistics.map(stat => {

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

                                {formatNumber(stat.value)}

                            </h3>

                            <span>

                                {stat.description}

                            </span>

                        </article>

                    );

                })}

            </div>


            {/* SYSTEM OVERVIEW PANELS */}

            <div className="dashboard-panel-grid">


                {/* TRUSTEE AUTHORIZATION */}

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <Users size={22} />

                        <h3>Trustee Authorization</h3>

                    </div>

                    <p className="panel-description">

                        Collective approval requirement

                    </p>

                    <div className="approval-count">

                        {release_requirements.minimum_approvals}

                        {" of "}

                        {release_requirements.required_trustees}

                        {" required"}

                    </div>

                    <div className="approval-progress">

                        {Array.from(

                            {
                                length:
                                    release_requirements.required_trustees
                            },

                            (_, index) => (

                                <div

                                    className="approval-segment"

                                    key={index}

                                />

                            )

                        )}

                    </div>

                    <p className="panel-note">

                        Registered trustee accounts:

                        {" "}

                        {statistics.registered_trustees}.

                        Live approval status is unavailable.

                    </p>

                </section>


                {/* SECURE RELEASE */}

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <LockKeyhole size={22} />

                        <h3>Secure Paper Release</h3>

                    </div>

                    <p className="panel-description">

                        Time-controlled examination access

                    </p>

                    <div className="release-status">

                        <LockKeyhole size={30} />

                        <div>

                            <h4>Status unavailable</h4>

                            <p>

                                Awaiting security integration

                            </p>

                        </div>

                    </div>

                    <p className="panel-note">

                        Requires authorized devices, valid centre
                        credentials, biometric authentication,
                        trustee approval and permitted release time.

                    </p>

                </section>


                {/* CONNECTIVITY PLANNING */}

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <WifiOff size={22} />

                        <h3>Connectivity Planning</h3>

                    </div>

                    <p className="panel-description">

                        Expected examination scenario

                    </p>

                    <div className="connectivity-bar">

                        <div className="online-segment" />

                        <div className="offline-segment" />

                    </div>

                    <div className="connectivity-details">

                        <div>

                            <span className="online-dot" />

                            Online:

                            {" "}

                            {connectivity_scenario.expected_online_centres}

                            {" centres ("}

                            {100 - connectivity_scenario.offline_percentage}

                            {"%)"}

                        </div>

                        <div>

                            <span className="offline-dot" />

                            Offline:

                            {" "}

                            {connectivity_scenario.expected_offline_centres}

                            {" centres ("}

                            {connectivity_scenario.offline_percentage}

                            {"%)"}

                        </div>

                    </div>

                    <p className="panel-note">

                        Planning scenario, not live connectivity data.

                    </p>

                </section>


                {/* EXAMINATION CONFIGURATION */}

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <FileText size={22} />

                        <h3>Examination Configuration</h3>

                    </div>

                    <p className="panel-description">

                        Examination paper generation requirements

                    </p>

                    <div className="generation-constraints">

                        <div className="constraint-row">

                            <span>Questions per Paper</span>

                            <strong>

                                {release_requirements.questions_per_paper}

                            </strong>

                        </div>

                        <div className="constraint-row">

                            <span>Questions per Topic</span>

                            <strong>9</strong>

                        </div>

                        <div className="constraint-row">

                            <span>Maximum Questions per Setter</span>

                            <strong>6</strong>

                        </div>

                        <div className="constraint-row">

                            <span>Maximum Fairness Spread</span>

                            <strong>0.5</strong>

                        </div>

                    </div>

                    <p className="panel-note">

                        Configured paper generation rules.

                    </p>

                </section>

            </div>


            {/* RECENT EXAMINATION BATCHES */}

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Recent Examination Batches</h3>

                    <p>

                        Latest saved paper generation batches

                    </p>

                </div>

                {recent_batches.length === 0 ? (

                    <div className="activity-empty">

                        <Layers size={32} />

                        <h4>No examination batches</h4>

                        <p>

                            Generated batches will appear here.

                        </p>

                    </div>

                ) : (

                    <div className="question-table-wrapper">

                        <table className="question-table">

                            <thead>

                                <tr>

                                    <th>Batch Name</th>

                                    <th>Created At</th>

                                    <th>Papers</th>

                                    <th>Fairness</th>

                                    <th>Assigned Centres</th>

                                    <th>Created By</th>

                                </tr>

                            </thead>

                            <tbody>

                                {recent_batches.map(batch => (

                                    <tr key={batch.batch_id}>

                                        <td>

                                            <strong>

                                                {batch.batch_name}

                                            </strong>

                                        </td>

                                        <td>

                                            {formatDate(batch.created_at)}

                                        </td>

                                        <td>

                                            {formatNumber(batch.total_papers)}

                                        </td>

                                        <td>

                                            <span className={

                                                `generation-status ${
                                                    batch.fairness_passed
                                                        ? "status-passed"
                                                        : "status-failed"
                                                }`

                                            }>

                                                {batch.fairness_passed
                                                    ? "Passed"
                                                    : "Failed"}

                                            </span>

                                        </td>

                                        <td>

                                            {batch.assigned_centres}

                                            {" / "}

                                            {batch.total_papers}

                                        </td>

                                        <td>

                                            {batch.created_by}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>


            {/* RECENT PAPER ASSIGNMENTS */}

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Recent Paper Assignments</h3>

                    <p>

                        Latest examination centre allocations

                    </p>

                </div>

                {recent_assignments.length === 0 ? (

                    <div className="activity-empty">

                        <Activity size={32} />

                        <h4>No paper assignments</h4>

                        <p>

                            Centre allocations will appear here.

                        </p>

                    </div>

                ) : (

                    <div className="question-table-wrapper">

                        <table className="question-table">

                            <thead>

                                <tr>

                                    <th>Centre ID</th>

                                    <th>Centre Name</th>

                                    <th>Batch Name</th>

                                    <th>Paper ID</th>

                                    <th>Assigned At</th>

                                    <th>Assigned By</th>

                                </tr>

                            </thead>

                            <tbody>

                                {recent_assignments.map(assignment => (

                                    <tr key={assignment.paper_id}>

                                        <td>

                                            <strong>

                                                {assignment.centre_id}

                                            </strong>

                                        </td>

                                        <td>

                                            {assignment.centre_name}

                                        </td>

                                        <td>

                                            {assignment.batch_name}

                                        </td>

                                        <td style={{

                                            overflowWrap: "anywhere",

                                            minWidth: "180px"

                                        }}>

                                            {assignment.paper_id}

                                        </td>

                                        <td>

                                            {formatDate(assignment.assigned_at)}

                                        </td>

                                        <td>

                                            {assignment.assigned_by}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>


            {/* AUDIT STATUS */}

            <div className="dashboard-notice">

                <Activity size={19} />

                <p>

                    Recent batches and assignments are retrieved
                    from stored database records. Dedicated
                    security audit logging is pending implementation.

                </p>

            </div>

        </div>

    );

}


// ==========================================
// ROLE-SPECIFIC DASHBOARD
// ==========================================

export default function Dashboard() {

    const { user } = useAuth();

    if (user?.role === "sender") {

        return <SenderDashboard />;

    }

    if (user?.role === "trustee") {

        return <TrusteeDashboard />;

    }

    return (

        <section className="dashboard-panel">

            <h3>Dashboard Unavailable</h3>

            <p>

                No authorized dashboard is available for this role.

            </p>

        </section>

    );

}