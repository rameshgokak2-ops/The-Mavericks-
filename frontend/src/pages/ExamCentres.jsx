
import {
    Building2,
    Wifi,
    WifiOff,
    ShieldCheck,
    Search,
    Plus,
    Info
} from "lucide-react";

import "../styles/ExamCentres.css";

const statistics = [
    {
        title: "Examination Centres",
        value: "500",
        icon: Building2
    },
    {
        title: "Expected Online Centres",
        value: "400",
        icon: Wifi
    },
    {
        title: "Expected Offline Centres",
        value: "100",
        icon: WifiOff
    },
    {
        title: "Verified Centres",
        value: "—",
        icon: ShieldCheck
    }
];

export default function ExamCentres() {
    return (
        <div className="exam-centres-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        EXAMINATION MANAGEMENT
                    </p>

                    <h2>Examination Centres</h2>

                    <p>
                        Manage examination centres,
                        credentials and paper assignments.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-action-button"
                    disabled
                >
                    <Plus size={19} />
                    Register Centre
                </button>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Centre registration and credential
                    verification require authenticated
                    backend access.
                </p>

            </div>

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

                            <span>
                                {stat.value === "—"
                                    ? "Live data unavailable"
                                    : "Planning requirement"}
                            </span>

                        </article>
                    );
                })}

            </div>

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <Wifi size={22} />
                        <h3>Connectivity Overview</h3>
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
                            Online: 400 centres (80%)
                        </div>

                        <div>
                            <span className="offline-dot" />
                            Offline: 100 centres (20%)
                        </div>

                    </div>

                    <p className="panel-note">
                        Planning scenario, not live
                        connectivity information.
                    </p>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <ShieldCheck size={22} />
                        <h3>Centre Authentication</h3>
                    </div>

                    <p className="panel-description">
                        Centre-specific access control
                    </p>

                    <div className="centre-security-status">

                        <ShieldCheck size={32} />

                        <h4>Verification Pending</h4>

                        <p>
                            Centre credentials and paper
                            access permissions must be
                            verified by the backend.
                        </p>

                    </div>

                </section>

            </div>

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Centre Directory</h3>

                    <p>
                        Registered examination centres
                        and assigned examination papers.
                    </p>

                </div>

                <div className="question-filters">

                    <div className="question-search">

                        <Search size={19} />

                        <input
                            type="search"
                            placeholder="Search examination centres..."
                            aria-label="Search examination centres"
                            disabled
                        />

                    </div>

                    <select
                        aria-label="Connectivity filter"
                        disabled
                    >
                        <option>All Connectivity Statuses</option>
                        <option>Online</option>
                        <option>Offline</option>
                    </select>

                    <select
                        aria-label="Verification filter"
                        disabled
                    >
                        <option>All Verification Statuses</option>
                        <option>Verified</option>
                        <option>Pending</option>
                    </select>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Centre ID</th>
                                <th>Centre Name</th>
                                <th>Connectivity</th>
                                <th>Assigned Paper</th>
                                <th>Verification</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td colSpan={5}>

                                    <div className="question-empty">

                                        <Building2 size={42} />

                                        <h4>
                                            No centre data available
                                        </h4>

                                        <p>
                                            Registered examination
                                            centres will appear after
                                            backend integration.
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Centre records unavailable</span>

                    <span>Backend integration pending</span>

                </div>

            </section>

        </div>
    );
}
