
import {
    Building2,
    Database,
    Users,
    FileText,
    LockKeyhole,
    ShieldCheck,
    WifiOff,
    Activity,
    Info
} from "lucide-react";

import "../styles/Dashboard.css";

const statistics = [
    {
        title: "Examination Centres",
        value: "500",
        icon: Building2
    },
    {
        title: "Question Bank",
        value: "3,000",
        icon: Database
    },
    {
        title: "Trustees",
        value: "5",
        icon: Users
    },
    {
        title: "Questions per Paper",
        value: "90",
        icon: FileText
    }
];

export default function Dashboard() {
    return (
        <div className="dashboard-page">

            <div className="dashboard-welcome">
                <div>
                    <p className="dashboard-eyebrow">
                        GHOST PAPER
                    </p>

                    <h2>Examination Overview</h2>

                    <p>
                        Secure, resilient and traceable
                        examination management.
                    </p>
                </div>

                <div className="portal-label">
                    <ShieldCheck size={18} />
                    Examination Portal
                </div>
            </div>

            <div className="dashboard-notice">
                <Info size={19} />

                <p>
                    Displayed figures represent project
                    requirements. Live system data is
                    awaiting backend integration.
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

                            <span>Design requirement</span>

                        </article>
                    );
                })}

            </div>

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <Users size={22} />
                        <h3>Trustee Authorization</h3>
                    </div>

                    <p className="panel-description">
                        Collective approval requirement
                    </p>

                    <div className="approval-count">
                        3 of 5 required
                    </div>

                    <div className="approval-progress">

                        {[1, 2, 3, 4, 5].map((id) => (
                            <div
                                className="approval-segment"
                                key={id}
                            />
                        ))}

                    </div>

                    <p className="panel-note">
                        Live approval status unavailable.
                    </p>

                </section>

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
                        Requires valid centre credentials,
                        trustee approval and authorized
                        release time.
                    </p>

                </section>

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
                            Online: 400 centres (80%)
                        </div>

                        <div>
                            <span className="offline-dot" />
                            Offline: 100 centres (20%)
                        </div>

                    </div>

                    <p className="panel-note">
                        Planning scenario, not live
                        connectivity data.
                    </p>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <Activity size={22} />
                        <h3>System Activity</h3>
                    </div>

                    <div className="activity-empty">
                        <Activity size={32} />

                        <h4>No activity data available</h4>

                        <p>
                            System events and audit records
                            will appear after integration.
                        </p>
                    </div>

                </section>

            </div>

        </div>
    );
}
