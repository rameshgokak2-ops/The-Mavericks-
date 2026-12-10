
import {
    ShieldCheck,
    FileCheck,
    Fingerprint,
    FileWarning,
    UploadCloud,
    Info,
    Circle
} from "lucide-react";

import "../styles/IntegrityVerification.css";

const statistics = [
    {
        title: "Verified Papers",
        value: "—",
        icon: FileCheck
    },
    {
        title: "Integrity Failures",
        value: "—",
        icon: FileWarning
    },
    {
        title: "Fingerprint Matches",
        value: "—",
        icon: Fingerprint
    }
];

const verificationChecks = [
    {
        title: "Cryptographic Hash Verification",
        description: "Compare the paper with its trusted original hash."
    },
    {
        title: "Digital Signature Verification",
        description: "Validate the authenticity of the signed paper."
    },
    {
        title: "Centre Assignment Verification",
        description: "Confirm the authorized examination centre."
    },
    {
        title: "GhostPrint Verification",
        description: "Validate available paper fingerprint information."
    }
];

export default function IntegrityVerification() {
    return (
        <div className="integrity-verification-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        SECURITY & ACCESS
                    </p>

                    <h2>Integrity Verification</h2>

                    <p>
                        Verify examination paper authenticity,
                        integrity and authorized assignments.
                    </p>
                </div>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Paper authenticity must be verified
                    against trusted security records.
                    Verification services are not connected yet.
                </p>

            </div>

            <div className="question-statistics">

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

                            <span>Live data unavailable</span>

                        </article>
                    );
                })}

            </div>

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <UploadCloud size={22} />
                        <h3>Verify Examination Paper</h3>
                    </div>

                    <p className="panel-description">
                        Submit an authorized paper for verification
                    </p>

                    <div className="integrity-upload-area">

                        <UploadCloud size={44} />

                        <h4>Upload Examination Paper</h4>

                        <p>Supported format: PDF</p>

                        <input
                            type="file"
                            accept=".pdf,application/pdf"
                            aria-label="Upload examination paper"
                            disabled
                        />

                    </div>

                    <div className="integrity-form">

                        <label htmlFor="paperId">
                            Paper ID
                        </label>

                        <input
                            id="paperId"
                            type="text"
                            placeholder="Enter paper ID"
                            disabled
                        />

                        <label htmlFor="centreId">
                            Centre ID
                        </label>

                        <input
                            id="centreId"
                            type="text"
                            placeholder="Enter centre ID"
                            disabled
                        />

                        <button
                            type="button"
                            className="primary-action-button"
                            disabled
                        >
                            <ShieldCheck size={18} />
                            Verify Paper Integrity
                        </button>

                    </div>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <ShieldCheck size={22} />
                        <h3>Verification Results</h3>
                    </div>

                    <p className="panel-description">
                        Examination paper security checks
                    </p>

                    <div className="integrity-result-list">

                        {verificationChecks.map((check) => (
                            <div
                                className="integrity-result-row"
                                key={check.title}
                            >

                                <Circle size={20} />

                                <div>
                                    <h4>{check.title}</h4>
                                    <p>{check.description}</p>
                                </div>

                                <span>Not verified</span>

                            </div>
                        ))}

                    </div>

                    <div className="integrity-result-summary">

                        <ShieldCheck size={30} />

                        <h4>Verification Pending</h4>

                        <p>
                            No paper integrity checks
                            have been performed.
                        </p>

                    </div>

                </section>

            </div>

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Integrity Verification Records</h3>

                    <p>
                        Examination paper verification history.
                    </p>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Paper ID</th>
                                <th>Centre ID</th>
                                <th>Hash Status</th>
                                <th>Fingerprint Status</th>
                                <th>Verification Result</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>

                                <td colSpan={5}>

                                    <div className="question-empty">

                                        <ShieldCheck size={42} />

                                        <h4>
                                            No verification records available
                                        </h4>

                                        <p>
                                            Records will appear after
                                            security integration.
                                        </p>

                                    </div>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Verification records unavailable</span>

                    <span>Security integration pending</span>

                </div>

            </section>

        </div>
    );
}
