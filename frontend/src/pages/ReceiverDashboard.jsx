import { useState, useEffect } from "react";

import {
    Building2,
    FileText,
    Lock,
    ShieldCheck,
    FileCheck,
    RefreshCw,
    AlertCircle,
    LoaderCircle,
    Fingerprint,
    Clock,
    Users,
    Info
} from "lucide-react";

import { getReceiverDashboard } from "../services/api";

import "../styles/ReceiverDashboard.css";


export default function ReceiverDashboard() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refreshVersion, setRefreshVersion] = useState(0);


    // ==========================================
    // LOAD RECEIVER DASHBOARD
    // ==========================================

    useEffect(() => {

        let active = true;

        async function loadDashboard() {

            try {

                const response = await getReceiverDashboard();

                if (!active) return;

                if (
                    response.status !== "success" ||
                    !response.centre ||
                    !response.statistics ||
                    !Array.isArray(response.assignments)
                ) {

                    throw new Error(
                        "Invalid receiver dashboard response."
                    );

                }

                setData(response);

            } catch (error) {

                if (active) {

                    setData(null);

                    setError(
                        error.message ||
                        "Unable to load receiver dashboard."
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


    // ==========================================
    // REFRESH DASHBOARD
    // ==========================================

    function refreshDashboard() {

        setLoading(true);

        setError("");

        setRefreshVersion(previous => previous + 1);

    }


    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {

        return (

            <div className="receiver-dashboard">

                <div className="dashboard-panel">

                    <div className="question-empty">

                        <LoaderCircle
                            size={38}
                            className="generation-spinner"
                        />

                        <h3>Loading Receiver Dashboard</h3>

                        <p>
                            Retrieving authorized centre information...
                        </p>

                    </div>

                </div>

            </div>

        );

    }


    // ==========================================
    // ERROR STATE
    // ==========================================

    if (error || !data) {

        return (

            <div className="receiver-dashboard">

                <div className="dashboard-panel">

                    <div className="question-empty">

                        <AlertCircle size={40} />

                        <h3>Dashboard Unavailable</h3>

                        <p>
                            {error || "No receiver information available."}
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

                </div>

            </div>

        );

    }


    const { receiver, centre, statistics, assignments } = data;


    // ==========================================
    // DASHBOARD STATISTICS
    // ==========================================

    const dashboardStats = [

        {
            title: "Assigned Papers",
            value: statistics.assigned_papers,
            icon: FileText,
            description: "Assigned to your centre"
        },

        {
            title: "Locked Papers",
            value: statistics.locked_papers,
            icon: Lock,
            description: "Awaiting secure release"
        },

        {
            title: "Released Papers",
            value: statistics.released_papers,
            icon: FileCheck,
            description: "Available after authorization"
        },

        {
            title: "Device Verification",
            value: "Pending",
            icon: ShieldCheck,
            description: "Security integration pending"
        }

    ];


    const releaseRequirements = [

        {
            title: "Authorized Device",
            description: "Registered primary or authorized backup device",
            icon: ShieldCheck
        },

        {
            title: "Biometric Authentication",
            description: "Face recognition or fingerprint",
            icon: Fingerprint
        },

        {
            title: "Trustee Authorization",
            description: "Minimum 3 of 5 independent trustees",
            icon: Users
        },

        {
            title: "Time-Based Release",
            description: "Permitted examination release time",
            icon: Clock
        }

    ];


    // ==========================================
    // RECEIVER DASHBOARD UI
    // ==========================================

    return (

        <div className="receiver-dashboard">

            {/* PAGE HEADING */}

            <div className="module-heading">

                <div>

                    <p className="dashboard-eyebrow">
                        EXAMINATION CENTRE PORTAL
                    </p>

                    <h2>Receiver Dashboard</h2>

                    <p>
                        Manage your centre's assigned examination papers.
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


            {/* WELCOME BANNER */}

            <section className="receiver-welcome">

                <div className="receiver-welcome-content">

                    <p className="receiver-eyebrow">
                        AUTHORIZED EXAMINATION CENTRE
                    </p>

                    <h2>
                        Welcome, {receiver.full_name}
                    </h2>

                    <p>{centre.centre_name}</p>

                    <div className="receiver-centre-meta">

                        <span>
                            Centre ID: {centre.centre_id}
                        </span>

                        <span>
                            Location: {centre.location}
                        </span>

                    </div>

                </div>

                <div className="receiver-welcome-icon">

                    <Building2 size={48} />

                </div>

            </section>


            {/* SYSTEM NOTICE */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    You can view only the examination paper
                    assignments belonging to your authorized centre.
                    Paper contents are unavailable until secure
                    release is implemented and authorized.
                </p>

            </div>


            {/* STATISTICS */}

            <div className="statistics-grid">

                {dashboardStats.map(stat => {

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


            {/* CENTRE AND SECURITY INFORMATION */}

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <Building2 size={22} />

                        <h3>Centre Information</h3>

                    </div>

                    <p className="panel-description">
                        Your authorized examination centre
                    </p>

                    <div className="generation-constraints">

                        <div className="constraint-row">

                            <span>Centre ID</span>

                            <strong>{centre.centre_id}</strong>

                        </div>

                        <div className="constraint-row">

                            <span>Centre Name</span>

                            <strong>{centre.centre_name}</strong>

                        </div>

                        <div className="constraint-row">

                            <span>Location</span>

                            <strong>{centre.location}</strong>

                        </div>

                        <div className="constraint-row">

                            <span>Receiver Account</span>

                            <strong>{receiver.username}</strong>

                        </div>

                        <div className="constraint-row">

                            <span>Centre Status</span>

                            <span className="generation-status status-passed">

                                {centre.is_active
                                    ? "Active"
                                    : "Inactive"}

                            </span>

                        </div>

                    </div>

                </section>


                <section className="dashboard-panel">

                    <div className="panel-heading">

                        <ShieldCheck size={22} />

                        <h3>Secure Release Requirements</h3>

                    </div>

                    <p className="panel-description">
                        Required security and authorization conditions
                    </p>

                    <div className="receiver-requirements">

                        {releaseRequirements.map(requirement => {

                            const Icon = requirement.icon;

                            return (

                                <div

                                    className="receiver-requirement"

                                    key={requirement.title}

                                >

                                    <div className="receiver-requirement-icon">

                                        <Icon size={21} />

                                    </div>

                                    <div className="receiver-requirement-text">

                                        <h4>{requirement.title}</h4>

                                        <p>{requirement.description}</p>

                                    </div>

                                    <span className="generation-status status-pending">

                                        Pending

                                    </span>

                                </div>

                            );

                        })}

                    </div>

                </section>

            </div>


            {/* ASSIGNED EXAMINATION PAPERS */}

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Assigned Examination Papers</h3>

                    <p>
                        Examination papers allocated exclusively
                        to your registered centre.
                    </p>

                </div>


                {assignments.length === 0 ? (

                    <div className="question-empty">

                        <FileText size={42} />

                        <h4>No Assigned Papers</h4>

                        <p>
                            Examination paper assignments will
                            appear here after allocation.
                        </p>

                    </div>

                ) : (

                    <div className="receiver-paper-list">

                        {assignments.map(assignment => (

                            <article

                                className="receiver-paper"

                                key={assignment.paper_id}

                            >

                                <div className="receiver-paper-icon">

                                    <Lock size={28} />

                                </div>

                                <div className="receiver-paper-content">

                                    <h3>{assignment.batch_name}</h3>

                                    <p className="receiver-paper-id">

                                        {assignment.paper_id}

                                    </p>

                                    <div className="receiver-paper-meta">

                                        <span>
                                            {assignment.total_questions} Questions
                                        </span>

                                        <span>
                                            {assignment.total_marks} Marks
                                        </span>

                                        <span>
                                            {centre.centre_id}
                                        </span>

                                    </div>

                                    <p className="receiver-paper-note">

                                        Paper assignment confirmed.
                                        Secure retrieval is pending.

                                    </p>

                                </div>

                                <div className="receiver-paper-actions">

                                    <span className="generation-status status-pending">

                                        <Lock size={14} />

                                        Locked

                                    </span>

                                    <button

                                        type="button"

                                        className="primary-action-button"

                                        disabled

                                        title="Secure release integration pending"

                                    >

                                        <Lock size={17} />

                                        Retrieve Paper

                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}


                <div className="repository-footer">

                    <span>

                        {assignments.length} assigned examination paper(s)

                    </span>

                    <span>

                        Centre-specific access

                    </span>

                </div>

            </section>


            {/* SECURITY NOTICE */}

            <div className="dashboard-notice">

                <ShieldCheck size={19} />

                <p>
                    Device authentication, centre-specific encryption,
                    trustee approval, offline retrieval and time-based
                    release are pending security integration.
                </p>

            </div>

        </div>

    );

}