import {
    Landmark,
    School,
    Laptop,
    Send,
    Download,
    ShieldCheck,
    LockKeyhole,
    FileLock,
    Network,
    RefreshCw,
    Clock,
    Users,
    Info,
    Search,
    History,
    CheckCircle2
} from "lucide-react";

import "../styles/SecureDistribution.css";

const statistics = [
    {
        icon: School,
        label: "Target Examination Centres",
        value: "500",
        description: "Planned examination capacity"
    },
    {
        icon: Laptop,
        label: "Target Receiver Devices",
        value: "1,000",
        description: "500 primary + 500 backup"
    },
    {
        icon: Download,
        label: "Confirmed Deliveries",
        value: "—",
        description: "Awaiting backend data"
    },
    {
        icon: RefreshCw,
        label: "Pending Deliveries",
        value: "—",
        description: "Awaiting backend data"
    }
];

const distributionWorkflow = [
    {
        icon: Landmark,
        title: "Sender Authorization",
        description:
            "Verify the examination authority, registered device and biometric identity."
    },
    {
        icon: FileLock,
        title: "Centre-Specific Encryption",
        description:
            "Prepare encrypted examination papers for their assigned centres."
    },
    {
        icon: Network,
        title: "Registered Device Identification",
        description:
            "Identify registered primary and emergency backup devices."
    },
    {
        icon: Send,
        title: "Automatic Encrypted Distribution",
        description:
            "Transmit encrypted papers to registered devices belonging to the assigned centre."
    },
    {
        icon: Download,
        title: "Secure Encrypted Storage",
        description:
            "Store encrypted papers for online and offline retrieval."
    },
    {
        icon: ShieldCheck,
        title: "Delivery Integrity Verification",
        description:
            "Verify paper integrity and authenticated delivery acknowledgements."
    },
    {
        icon: Users,
        title: "Independent Trustee Authorization",
        description:
            "Require at least three of five trustees to authorize paper release."
    },
    {
        icon: Clock,
        title: "Trusted Time-Based Release",
        description:
            "Prevent paper decryption before the authorized examination release time."
    },
    {
        icon: History,
        title: "Distribution Audit Logging",
        description:
            "Record distribution, delivery, verification and access events."
    }
];

export default function SecureDistribution() {
    return (
        <div className="secure-distribution-page">

            {/* Page Heading */}

            <div className="module-heading">

                <div>
                    <span className="dashboard-eyebrow">
                        SECURITY & ACCESS
                    </span>

                    <h2>Secure Multi-Device Distribution</h2>

                    <p>
                        Distribute encrypted examination papers
                        to authorized examination centres and
                        registered devices.
                    </p>
                </div>

                <button
                    className="primary-action-button"
                    disabled
                >
                    <Send size={18} />
                    Start Distribution
                </button>

            </div>

            {/* Security Banner */}

            <section className="distribution-banner">

                <div className="distribution-banner-icon">
                    <Network size={38} />
                </div>

                <div>
                    <span>
                        SECURE EXAMINATION DELIVERY NETWORK
                    </span>

                    <h2>
                        Distribute Securely. Release Responsibly.
                    </h2>

                    <p>
                        Encrypted papers may be delivered in
                        advance, but decryption requires verified
                        device authorization, biometric identity,
                        trustee approval and trusted release time.
                    </p>
                </div>

            </section>

            {/* Integration Notice */}

            <div className="dashboard-notice">

                <Info size={20} />

                <p>
                    Automatic distribution, encrypted storage,
                    delivery tracking and access authorization
                    are awaiting backend integration.
                </p>

            </div>

            {/* Statistics */}

            <div className="statistics-grid">

                {statistics.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <article
                            className="statistic-card"
                            key={stat.label}
                        >

                            <div className="statistic-icon">
                                <Icon size={23} />
                            </div>

                            <p>{stat.label}</p>

                            <h2>{stat.value}</h2>

                            <span>{stat.description}</span>

                        </article>
                    );
                })}

            </div>

            {/* Sender and Receiver */}

            <div className="distribution-panel-grid">

                <section className="dashboard-panel">

                    <div className="distribution-panel-heading">

                        <div className="distribution-role-icon">
                            <Landmark size={30} />
                        </div>

                        <div>
                            <h3>Sender</h3>
                            <p>Central Examination Authority</p>
                        </div>

                    </div>

                    <div className="distribution-details">

                        <div>
                            <span>Authority Identity</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Sender Device</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Biometric Authentication</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Paper Generation</span>
                            <strong>Awaiting data</strong>
                        </div>

                        <div>
                            <span>Centre-Specific Encryption</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Distribution Authorization</span>
                            <strong>Not verified</strong>
                        </div>

                    </div>

                    <button
                        className="distribution-action-button"
                        disabled
                    >
                        <ShieldCheck size={18} />
                        Verify Sender Authorization
                    </button>

                </section>

                <section className="dashboard-panel">

                    <div className="distribution-panel-heading">

                        <div className="distribution-role-icon gold">
                            <School size={30} />
                        </div>

                        <div>
                            <h3>Receiver</h3>
                            <p>Authorized Examination Centre</p>
                        </div>

                    </div>

                    <div className="distribution-details">

                        <div>
                            <span>Centre Identity</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Registered Devices</span>
                            <strong>Awaiting data</strong>
                        </div>

                        <div>
                            <span>Encrypted Paper Delivery</span>
                            <strong>Unknown</strong>
                        </div>

                        <div>
                            <span>Local Encrypted Storage</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Paper Integrity</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Decryption Authorization</span>
                            <strong>Not verified</strong>
                        </div>

                    </div>

                    <button
                        className="distribution-action-button"
                        disabled
                    >
                        <Download size={18} />
                        Check Receiver Delivery
                    </button>

                </section>

            </div>

            {/* Multi-Device Distribution */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Registered Device Distribution</h3>
                </div>

                <p className="panel-description">
                    Encrypted copies are distributed to registered
                    devices belonging to the assigned examination
                    centre.
                </p>

                <div className="distribution-device-grid">

                    <article className="distribution-device">

                        <div className="distribution-role-icon">
                            <Laptop size={32} />
                        </div>

                        <h3>Primary Device</h3>

                        <p>Normal examination operations</p>

                        <div className="distribution-details">

                            <div>
                                <span>Registration</span>
                                <strong>Not verified</strong>
                            </div>

                            <div>
                                <span>Encrypted Copy</span>
                                <strong>Unknown</strong>
                            </div>

                            <div>
                                <span>Delivery Status</span>
                                <strong>Unknown</strong>
                            </div>

                            <div>
                                <span>Access Authorization</span>
                                <strong>Not verified</strong>
                            </div>

                        </div>

                        <span className="distribution-status">
                            <LockKeyhole size={15} />
                            Release authorization required
                        </span>

                    </article>

                    <article className="distribution-device">

                        <div className="distribution-role-icon gold">
                            <Laptop size={32} />
                        </div>

                        <h3>Emergency Backup Device</h3>

                        <p>Primary device failure only</p>

                        <div className="distribution-details">

                            <div>
                                <span>Registration</span>
                                <strong>Not verified</strong>
                            </div>

                            <div>
                                <span>Encrypted Copy</span>
                                <strong>Unknown</strong>
                            </div>

                            <div>
                                <span>Delivery Status</span>
                                <strong>Unknown</strong>
                            </div>

                            <div>
                                <span>Recovery Approval</span>
                                <strong>3 of 5 trustees</strong>
                            </div>

                        </div>

                        <span className="distribution-status">
                            <LockKeyhole size={15} />
                            Emergency activation required
                        </span>

                    </article>

                </div>

                <div className="distribution-security-notice">

                    <ShieldCheck size={22} />

                    <p>
                        Receiving an encrypted examination paper
                        does not grant permission to decrypt it.
                        Backup devices require separate recovery
                        approval and must satisfy the original
                        paper release conditions.
                    </p>

                </div>

            </section>

            {/* Distribution Progress */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Distribution Progress</h3>
                </div>

                <p className="panel-description">
                    Monitor encrypted paper delivery across
                    registered examination devices.
                </p>

                <div className="distribution-progress">

                    <div className="distribution-progress-heading">

                        <span>Overall Delivery Progress</span>

                        <strong>Unavailable</strong>

                    </div>

                    <div
                        className="distribution-progress-track"
                        role="img"
                        aria-label="Delivery progress unavailable"
                    />

                    <p>
                        Live delivery progress will appear after
                        connecting the distribution service.
                    </p>

                </div>

                <div className="distribution-delivery-grid">

                    <div>
                        <CheckCircle2 size={22} />
                        <strong>—</strong>
                        <span>Delivered</span>
                    </div>

                    <div>
                        <Clock size={22} />
                        <strong>—</strong>
                        <span>Pending</span>
                    </div>

                    <div>
                        <RefreshCw size={22} />
                        <strong>—</strong>
                        <span>Retry Required</span>
                    </div>

                    <div>
                        <ShieldCheck size={22} />
                        <strong>—</strong>
                        <span>Integrity Verified</span>
                    </div>

                </div>

            </section>

            {/* Distribution Workflow */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Secure Distribution Workflow</h3>
                </div>

                <p className="panel-description">
                    Security conditions governing examination
                    paper distribution and release.
                </p>

                <div className="distribution-workflow">

                    {distributionWorkflow.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <div
                                className="distribution-workflow-step"
                                key={step.title}
                            >

                                <span className="distribution-step-number">
                                    {index + 1}
                                </span>

                                <div className="distribution-step-icon">
                                    <Icon size={22} />
                                </div>

                                <div className="distribution-step-content">

                                    <h4>{step.title}</h4>

                                    <p>{step.description}</p>

                                </div>

                                <span className="distribution-status">
                                    Not verified
                                </span>

                            </div>
                        );
                    })}

                </div>

            </section>

            {/* Distribution Records */}

            <section className="question-repository">

                <div className="repository-heading">

                    <div>
                        <h3>Distribution Records</h3>

                        <p>
                            Track encrypted paper delivery to
                            registered examination devices.
                        </p>
                    </div>

                </div>

                <div className="question-filters">

                    <div className="question-search">

                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Search centre or device ID..."
                            aria-label="Search distribution records"
                            disabled
                        />

                    </div>

                    <select
                        aria-label="Device type"
                        disabled
                    >
                        <option>All Device Types</option>
                        <option>Primary Device</option>
                        <option>Backup Device</option>
                    </select>

                    <select
                        aria-label="Delivery status"
                        disabled
                    >
                        <option>All Delivery Statuses</option>
                        <option>Delivered</option>
                        <option>Pending</option>
                        <option>Failed</option>
                    </select>

                    <button
                        className="primary-action-button"
                        disabled
                    >
                        <RefreshCw size={17} />
                        Retry Failed
                    </button>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>

                            <tr>
                                <th>Distribution ID</th>
                                <th>Paper ID</th>
                                <th>Centre ID</th>
                                <th>Device ID</th>
                                <th>Device Type</th>
                                <th>Delivery Status</th>
                                <th>Integrity</th>
                                <th>Access Status</th>
                            </tr>

                        </thead>

                        <tbody>

                            <tr>
                                <td colSpan={8}>

                                    <div className="question-empty">

                                        <Network size={42} />

                                        <h3>
                                            No Distribution Records Available
                                        </h3>

                                        <p>
                                            Delivery records will appear
                                            after backend integration.
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>No records loaded</span>

                    <span>
                        Distribution service not connected
                    </span>

                </div>

            </section>

        </div>
    );
}