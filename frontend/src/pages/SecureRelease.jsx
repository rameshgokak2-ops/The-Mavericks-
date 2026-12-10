
import {
    LockKeyhole,
    ShieldCheck,
    Clock,
    Users,
    Building2,
    FileLock,
    Download,
    Info,
    Circle,
    CalendarClock
} from "lucide-react";

import "../styles/SecureRelease.css";

const releaseConditions = [
    {
        title: "Trustee Authorization",
        description: "Minimum 3 of 5 verified trustee approvals",
        icon: Users
    },
    {
        title: "Centre Credential Verification",
        description: "Valid examination centre credentials",
        icon: Building2
    },
    {
        title: "Time-Based Authorization",
        description: "Authorized release time verified by trusted service",
        icon: Clock
    },
    {
        title: "Paper Assignment Verification",
        description: "Centre-specific examination paper assignment",
        icon: ShieldCheck
    }
];

export default function SecureRelease() {
    return (
        <div className="secure-release-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        SECURITY & ACCESS
                    </p>

                    <h2>Secure Paper Release</h2>

                    <p>
                        Controlled and time-bound access
                        to examination papers.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-action-button"
                    disabled
                >
                    <Download size={18} />
                    Retrieve Paper
                </button>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Paper release requires verified authorization,
                    valid centre credentials and trusted time
                    verification.
                </p>

            </div>

            <section className="release-banner">

                <div className="release-lock-icon">
                    <LockKeyhole size={42} />
                </div>

                <p className="release-banner-label">
                    SECURE EXAMINATION RELEASE
                </p>

                <h2>Paper Access Unavailable</h2>

                <p>
                    Examination paper retrieval is unavailable
                    until the required security conditions
                    have been verified.
                </p>

                <div className="release-banner-status">
                    <Circle size={12} />
                    Authorization status unavailable
                </div>

            </section>

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <CalendarClock size={22} />
                        <h3>Release Schedule</h3>
                    </div>

                    <p className="panel-description">
                        Authorized examination release schedule
                    </p>

                    <div className="release-schedule">

                        <div className="schedule-row">
                            <span>Examination Date</span>
                            <strong>Unavailable</strong>
                        </div>

                        <div className="schedule-row">
                            <span>Authorized Release Time</span>
                            <strong>Unavailable</strong>
                        </div>

                        <div className="schedule-row">
                            <span>Trusted Time Status</span>
                            <strong>Not verified</strong>
                        </div>

                        <div className="schedule-row">
                            <span>Release Status</span>
                            <strong>Unavailable</strong>
                        </div>

                    </div>

                    <div className="release-countdown">

                        <Clock size={26} />

                        <h3>-- : -- : --</h3>

                        <p>Awaiting verified release schedule</p>

                    </div>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <ShieldCheck size={22} />
                        <h3>Release Authorization</h3>
                    </div>

                    <p className="panel-description">
                        Mandatory security conditions
                    </p>

                    <div className="release-checklist">

                        {releaseConditions.map((condition) => {

                            const Icon = condition.icon;

                            return (
                                <div
                                    className="release-check-item"
                                    key={condition.title}
                                >

                                    <div className="release-check-icon">
                                        <Icon size={21} />
                                    </div>

                                    <div className="release-check-text">

                                        <h4>{condition.title}</h4>

                                        <p>{condition.description}</p>

                                    </div>

                                    <span className="release-check-status">
                                        Not verified
                                    </span>

                                </div>
                            );
                        })}

                    </div>

                </section>

            </div>

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Secure Release Records</h3>

                    <p>
                        Verified examination paper release history.
                    </p>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Paper ID</th>
                                <th>Centre ID</th>
                                <th>Release Time</th>
                                <th>Authorization</th>
                                <th>Release Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>

                                <td colSpan={5}>

                                    <div className="question-empty">

                                        <FileLock size={42} />

                                        <h4>No release records available</h4>

                                        <p>
                                            Verified release records
                                            will appear after backend
                                            and security integration.
                                        </p>

                                    </div>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Release information unavailable</span>

                    <span>Security integration pending</span>

                </div>

            </section>

        </div>
    );
}
