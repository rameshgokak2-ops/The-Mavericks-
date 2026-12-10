
import {
    Users,
    UserRound,
    ShieldCheck,
    CheckCircle,
    LockKeyhole,
    Circle,
    Info
} from "lucide-react";

import "../styles/TrusteeAuthorization.css";

const statistics = [
    {
        title: "Total Trustees",
        value: "5",
        icon: Users,
        description: "Design requirement"
    },
    {
        title: "Required Approvals",
        value: "3",
        icon: ShieldCheck,
        description: "Minimum authorization threshold"
    },
    {
        title: "Received Approvals",
        value: "—",
        icon: CheckCircle,
        description: "Live data unavailable"
    }
];

const releaseConditions = [
    "Minimum 3 trustee approvals",
    "Valid centre credentials",
    "Authorized release time"
];

export default function TrusteeAuthorization() {
    return (
        <div className="trustee-authorization-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        SECURITY & ACCESS
                    </p>

                    <h2>Trustee Authorization</h2>

                    <p>
                        Collective authorization and
                        controlled examination access.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-action-button"
                    disabled
                >
                    <ShieldCheck size={19} />
                    Submit Approval
                </button>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Trustee approvals require authenticated
                    trustee identities and backend
                    cryptographic verification.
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

                            <span>{stat.description}</span>

                        </article>
                    );
                })}

            </div>

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <ShieldCheck size={22} />
                    <h3>Collective Authorization</h3>
                </div>

                <p className="panel-description">
                    Threshold-based trustee approval system
                </p>

                <div className="approval-count">
                    3 of 5 approvals required
                </div>

                <div className="trustee-grid">

                    {[1, 2, 3, 4, 5].map((id) => (
                        <div
                            className="trustee-item"
                            key={id}
                        >
                            <div className="trustee-avatar">
                                <UserRound size={28} />
                            </div>

                            <h4>Trustee {id}</h4>

                            <span>Status unavailable</span>

                            <div className="trustee-indicator" />

                        </div>
                    ))}

                </div>

                <p className="panel-note">
                    Trustee slots represent the required
                    authorization structure, not registered
                    trustee identities or actual approvals.
                </p>

            </section>

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <LockKeyhole size={22} />
                    <h3>Release Conditions</h3>
                </div>

                <p className="panel-description">
                    All mandatory release conditions
                    must be satisfied.
                </p>

                <div className="release-condition-list">

                    {releaseConditions.map((condition) => (
                        <div
                            className="release-condition-row"
                            key={condition}
                        >
                            <Circle size={18} />

                            <span>{condition}</span>

                            <strong>Not verified</strong>

                        </div>
                    ))}

                </div>

                <p className="panel-note">
                    Trustee approval alone does not permit
                    examination paper access before the
                    authorized release time.
                </p>

            </section>

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Authorization Records</h3>

                    <p>
                        Verified trustee approval history.
                    </p>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Trustee ID</th>
                                <th>Approval Status</th>
                                <th>Timestamp</th>
                                <th>Verification</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td colSpan={4}>

                                    <div className="question-empty">

                                        <Users size={42} />

                                        <h4>
                                            No authorization data available
                                        </h4>

                                        <p>
                                            Verified trustee approvals
                                            will appear after security
                                            and backend integration.
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Authorization status unavailable</span>

                    <span>Security integration pending</span>

                </div>

            </section>

        </div>
    );
}
