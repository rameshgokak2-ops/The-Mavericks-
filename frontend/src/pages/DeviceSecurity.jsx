import {
    Laptop,
    ShieldCheck,
    ShieldAlert,
    LockKeyhole,
    Fingerprint,
    ScanFace,
    Cpu,
    RefreshCw,
    Info,
    Users,
    Clock,
    Landmark,
    School,
    Send,
    Download,
    FileLock,
    Network,
    History
} from "lucide-react";

import "../styles/DeviceSecurity.css";

const securityChecks = [
    {
        icon: Laptop,
        title: "Device Authorization",
        description:
            "Verify registered device identity, ownership and role permissions."
    },
    {
        icon: Cpu,
        title: "Hardware-Backed Key Protection",
        description:
            "Verify hardware-protected cryptographic keys."
    },
    {
        icon: Fingerprint,
        title: "Biometric Authentication",
        description:
            "Authenticate using face recognition with liveness detection OR fingerprint."
    },
    {
        icon: Network,
        title: "Zero-Trust Verification",
        description:
            "Continuously revalidate identity, device and access permissions."
    },
    {
        icon: FileLock,
        title: "Tamper Detection",
        description:
            "Verify encrypted paper integrity and digital signatures."
    },
    {
        icon: History,
        title: "Hash-Chained Audit Logging",
        description:
            "Record security events and device access activities."
    }
];

const recoverySteps = [
    {
        icon: ShieldAlert,
        title: "Primary Device Failure Verification"
    },
    {
        icon: RefreshCw,
        title: "Emergency Recovery Request"
    },
    {
        icon: Users,
        title: "Separate 3 out of 5 Trustee Approvals"
    },
    {
        icon: LockKeyhole,
        title: "Primary Device Revocation"
    },
    {
        icon: Laptop,
        title: "Registered Backup Device Activation"
    },
    {
        icon: Fingerprint,
        title: "Identity and Biometric Reverification"
    },
    {
        icon: Clock,
        title: "Original Release Conditions Verification"
    }
];

const distributionSteps = [
    {
        icon: FileLock,
        title: "Centre-Specific Encryption",
        description:
            "Prepare encrypted papers for their assigned examination centres."
    },
    {
        icon: Send,
        title: "Secure Multi-Device Distribution",
        description:
            "Distribute encrypted copies to registered devices belonging to the assigned centre."
    },
    {
        icon: Download,
        title: "Encrypted Paper Storage",
        description:
            "Store encrypted copies on primary and registered backup devices."
    },
    {
        icon: ShieldCheck,
        title: "Device Access Authorization",
        description:
            "Verify the active device and authorized examination officer."
    },
    {
        icon: Users,
        title: "Trustee Release Approval",
        description:
            "Require at least three of five independent trustee approvals."
    },
    {
        icon: Clock,
        title: "Trusted Time-Based Release",
        description:
            "Permit decryption only at the authorized release time."
    }
];

function SecurityChecks({ checks }) {
    return (
        <div className="device-security-checks">

            {checks.map((check) => {
                const Icon = check.icon;

                return (
                    <div
                        className="device-check-row"
                        key={check.title}
                    >
                        <div className="device-check-icon">
                            <Icon size={22} />
                        </div>

                        <div className="device-check-content">
                            <h4>{check.title}</h4>
                            <p>{check.description}</p>
                        </div>

                        <span className="device-check-status">
                            Not verified
                        </span>
                    </div>
                );
            })}

        </div>
    );
}

export default function DeviceSecurity() {
    return (
        <div className="device-security-page">

            {/* Page Heading */}

            <div className="module-heading">

                <div>
                    <span className="dashboard-eyebrow">
                        SECURITY & ACCESS
                    </span>

                    <h2>Device-Bound Security</h2>

                    <p>
                        Manage authorized sender and receiver
                        devices across the secure examination
                        ecosystem.
                    </p>
                </div>

                <button
                    className="primary-action-button"
                    disabled
                >
                    <Laptop size={18} />
                    Register Device
                </button>

            </div>

            {/* Security Banner */}

            <section className="device-security-banner">

                <div className="device-banner-icon">
                    <ShieldCheck size={38} />
                </div>

                <div>
                    <span>
                        ZERO-TRUST EXAMINATION PROTECTION
                    </span>

                    <h2>
                        Trusted Devices. Protected Access.
                    </h2>

                    <p>
                        Confidential examination operations
                        require authorized devices, verified
                        identities and valid access permissions.
                    </p>
                </div>

            </section>

            {/* Backend Integration Notice */}

            <div className="dashboard-notice">

                <Info size={20} />

                <p>
                    Device registration, biometric verification,
                    encrypted distribution and cryptographic
                    authorization are awaiting backend integration.
                </p>

            </div>

            {/* Statistics */}

            <div className="statistics-grid">

                <article className="statistic-card">

                    <div className="statistic-icon">
                        <Laptop size={23} />
                    </div>

                    <p>Planned Centre Primary Devices</p>
                    <h2>500</h2>
                    <span>One per examination centre</span>

                </article>

                <article className="statistic-card">

                    <div className="statistic-icon">
                        <Laptop size={23} />
                    </div>

                    <p>Planned Centre Backup Devices</p>
                    <h2>500</h2>
                    <span>Emergency use only</span>

                </article>

                <article className="statistic-card">

                    <div className="statistic-icon">
                        <ShieldCheck size={23} />
                    </div>

                    <p>Verified Devices</p>
                    <h2>—</h2>
                    <span>Awaiting backend verification</span>

                </article>

                <article className="statistic-card">

                    <div className="statistic-icon">
                        <RefreshCw size={23} />
                    </div>

                    <p>Recovery Requests</p>
                    <h2>—</h2>
                    <span>Awaiting backend data</span>

                </article>

            </div>

            {/* Sender and Receiver */}

            <div className="device-management-grid">

                <section className="dashboard-panel">

                    <div className="device-panel-heading">

                        <div className="device-type-icon">
                            <Landmark size={30} />
                        </div>

                        <div>
                            <h3>Sender Security</h3>
                            <p>Central Examination Authority</p>
                        </div>

                    </div>

                    <div className="device-details">

                        <div>
                            <span>Device Authorization</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Biometric Authentication</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Question Bank Access</span>
                            <strong>Authority only</strong>
                        </div>

                        <div>
                            <span>Paper Generation</span>
                            <strong>Authorized personnel</strong>
                        </div>

                        <div>
                            <span>Paper Distribution</span>
                            <strong>Encrypted only</strong>
                        </div>

                        <div>
                            <span>Independent Early Release</span>
                            <strong>Prohibited by policy</strong>
                        </div>

                    </div>

                    <button
                        className="device-action-button"
                        disabled
                    >
                        <ShieldCheck size={18} />
                        Verify Sender Device
                    </button>

                </section>

                <section className="dashboard-panel">

                    <div className="device-panel-heading">

                        <div className="device-type-icon backup-icon">
                            <School size={30} />
                        </div>

                        <div>
                            <h3>Receiver Security</h3>
                            <p>Authorized Examination Centre</p>
                        </div>

                    </div>

                    <div className="device-details">

                        <div>
                            <span>Device Authorization</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Biometric Authentication</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Question Bank Access</span>
                            <strong>Prohibited by policy</strong>
                        </div>

                        <div>
                            <span>Paper Access</span>
                            <strong>Assigned paper only</strong>
                        </div>

                        <div>
                            <span>Release Approval</span>
                            <strong>3 of 5 trustees</strong>
                        </div>

                        <div>
                            <span>Trusted Release Time</span>
                            <strong>Not verified</strong>
                        </div>

                    </div>

                    <button
                        className="device-action-button"
                        disabled
                    >
                        <ShieldCheck size={18} />
                        Verify Receiver Device
                    </button>

                </section>

            </div>

            {/* Primary and Backup Devices */}

            <div className="device-management-grid">

                <section className="dashboard-panel">

                    <div className="device-panel-heading">

                        <div className="device-type-icon">
                            <Laptop size={30} />
                        </div>

                        <div>
                            <h3>Primary Authorized Device</h3>
                            <p>Normal examination operations</p>
                        </div>

                    </div>

                    <div className="device-details">

                        <div>
                            <span>Device ID</span>
                            <strong>Not available</strong>
                        </div>

                        <div>
                            <span>Assigned Organization</span>
                            <strong>Not available</strong>
                        </div>

                        <div>
                            <span>Registration Status</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Hardware Key</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Device Health</span>
                            <strong>Unknown</strong>
                        </div>

                        <div>
                            <span>Access Authorization</span>
                            <strong>Not verified</strong>
                        </div>

                    </div>

                    <button
                        className="device-action-button"
                        disabled
                    >
                        <ShieldCheck size={18} />
                        Verify Primary Device
                    </button>

                </section>

                <section className="dashboard-panel">

                    <div className="device-panel-heading">

                        <div className="device-type-icon backup-icon">
                            <Laptop size={30} />
                        </div>

                        <div>
                            <h3>Registered Backup Device</h3>
                            <p>Emergency examination continuity</p>
                        </div>

                    </div>

                    <div className="device-details">

                        <div>
                            <span>Device ID</span>
                            <strong>Not available</strong>
                        </div>

                        <div>
                            <span>Assigned Organization</span>
                            <strong>Not available</strong>
                        </div>

                        <div>
                            <span>Registration Status</span>
                            <strong>Not verified</strong>
                        </div>

                        <div>
                            <span>Activation Policy</span>
                            <strong>Primary failure only</strong>
                        </div>

                        <div>
                            <span>Recovery Authorization</span>
                            <strong>3 of 5 trustees</strong>
                        </div>

                        <div>
                            <span>Paper Decryption</span>
                            <strong>Not authorized</strong>
                        </div>

                    </div>

                    <button
                        className="device-action-button"
                        disabled
                    >
                        <LockKeyhole size={18} />
                        Backup Activation Unavailable
                    </button>

                </section>

            </div>

            {/* Biometric Authentication */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Biometric Authentication</h3>
                </div>

                <p className="panel-description">
                    Authorized personnel must complete one
                    approved biometric authentication method.
                </p>

                <div
                    className="device-management-grid"
                    style={{ marginTop: "24px" }}
                >

                    <div className="dashboard-panel">

                        <div className="device-panel-heading">

                            <div className="device-type-icon">
                                <ScanFace size={30} />
                            </div>

                            <div>
                                <h3>Face Recognition</h3>
                                <p>Identity and liveness verification</p>
                            </div>

                        </div>

                        <div className="device-details">

                            <div>
                                <span>Face Verification</span>
                                <strong>Not verified</strong>
                            </div>

                            <div>
                                <span>Liveness Detection</span>
                                <strong>Not verified</strong>
                            </div>

                        </div>

                        <button
                            className="device-action-button"
                            disabled
                        >
                            <ScanFace size={18} />
                            Verify Face
                        </button>

                    </div>

                    <div className="dashboard-panel">

                        <div className="device-panel-heading">

                            <div className="device-type-icon">
                                <Fingerprint size={30} />
                            </div>

                            <div>
                                <h3>Fingerprint Authentication</h3>
                                <p>Authorized biometric verification</p>
                            </div>

                        </div>

                        <div className="device-details">

                            <div>
                                <span>Fingerprint Verification</span>
                                <strong>Not verified</strong>
                            </div>

                            <div>
                                <span>Sensor Availability</span>
                                <strong>Unknown</strong>
                            </div>

                        </div>

                        <button
                            className="device-action-button"
                            disabled
                        >
                            <Fingerprint size={18} />
                            Verify Fingerprint
                        </button>

                    </div>

                </div>

                <div
                    className="dashboard-notice"
                    style={{ marginTop: "20px" }}
                >
                    <Info size={20} />

                    <p>
                        Face recognition OR fingerprint is
                        required. Both methods are not mandatory.
                        Device authorization remains compulsory.
                    </p>
                </div>

            </section>

            {/* Secure Multi-Device Distribution */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Secure Multi-Device Distribution</h3>
                </div>

                <p className="panel-description">
                    Distribute centre-specific encrypted papers
                    to registered primary and backup devices
                    without granting premature decryption access.
                </p>

                <SecurityChecks checks={distributionSteps} />

                <div
                    className="dashboard-notice"
                    style={{ marginTop: "20px" }}
                >
                    <LockKeyhole size={20} />

                    <p>
                        Receiving an encrypted paper does not
                        grant permission to open it. Backup
                        devices require separate emergency
                        activation before accessing the paper.
                    </p>
                </div>

                <button
                    className="device-action-button"
                    style={{ marginTop: "20px" }}
                    disabled
                >
                    <Send size={18} />
                    Distribute Encrypted Papers
                </button>

            </section>

            {/* Zero-Trust Security */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Zero-Trust Security Verification</h3>
                </div>

                <p className="panel-description">
                    All applicable security conditions must be
                    verified before granting sensitive
                    examination access.
                </p>

                <SecurityChecks checks={securityChecks} />

            </section>

            {/* Emergency Recovery */}

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <h3>Emergency Recovery Protocol</h3>
                </div>

                <p className="panel-description">
                    A registered backup device may replace
                    the primary device only after verified
                    failure and independent recovery approval.
                </p>

                <div className="device-recovery-steps">

                    {recoverySteps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <div
                                className="device-recovery-step"
                                key={step.title}
                            >
                                <span className="device-step-number">
                                    {index + 1}
                                </span>

                                <Icon size={21} />

                                <strong>{step.title}</strong>

                                <span className="device-check-status">
                                    Not verified
                                </span>

                            </div>
                        );
                    })}

                </div>

                <button
                    className="device-action-button"
                    disabled
                >
                    <RefreshCw size={18} />
                    Request Emergency Recovery
                </button>

            </section>

            {/* Independent Trustee Authorization */}

            <section className="dashboard-panel">

                <div className="device-panel-heading">

                    <div className="device-type-icon">
                        <Users size={30} />
                    </div>

                    <div>
                        <h3>Independent Trustee Authorization</h3>
                        <p>Collective security governance</p>
                    </div>

                </div>

                <div className="device-details">

                    <div>
                        <span>Total Trustees</span>
                        <strong>5</strong>
                    </div>

                    <div>
                        <span>Paper Release Approval</span>
                        <strong>Minimum 3 of 5</strong>
                    </div>

                    <div>
                        <span>Emergency Recovery Approval</span>
                        <strong>Separate 3 of 5</strong>
                    </div>

                    <div>
                        <span>Trustee Identity Verification</span>
                        <strong>Not verified</strong>
                    </div>

                    <div>
                        <span>Early Paper Release</span>
                        <strong>Prohibited by policy</strong>
                    </div>

                </div>

                <button
                    className="device-action-button"
                    disabled
                >
                    <ShieldCheck size={18} />
                    Verify Trustee Authorization
                </button>

            </section>

        </div>
    );
}