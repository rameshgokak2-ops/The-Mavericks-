
import {
    FileText,
    Building2,
    Layers,
    Scale,
    Settings,
    ShieldCheck,
    Info,
    Play,
    Download
} from "lucide-react";

import "../styles/PaperGeneration.css";

const statistics = [
    {
        title: "Target Papers",
        value: "500",
        icon: FileText
    },
    {
        title: "Examination Centres",
        value: "500",
        icon: Building2
    },
    {
        title: "Questions per Paper",
        value: "90",
        icon: Layers
    },
    {
        title: "Fairness Tolerance",
        value: "0.5",
        icon: Scale
    }
];

const constraints = [
    ["Questions per paper", "90"],
    ["Total topics", "10"],
    ["Questions per topic", "9"],
    ["Marks per question", "1"],
    ["Maximum questions per setter", "6"],
    ["Target examination centres", "500"],
    ["Ability evaluation points", "-1, 0, +1"],
    ["Maximum expected score spread", "0.5"]
];

export default function PaperGeneration() {
    return (
        <div className="paper-generation-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        EXAMINATION MANAGEMENT
                    </p>

                    <h2>Paper Generation</h2>

                    <p>
                        Generate distinct and difficulty-balanced
                        examination papers.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-action-button"
                    disabled
                >
                    <Play size={18} />
                    Generate Papers
                </button>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Paper generation requires authenticated
                    access to the backend generation engine.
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

            <div className="generation-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <Settings size={22} />
                        <h3>Generation Configuration</h3>
                    </div>

                    <p className="panel-description">
                        Required paper generation constraints
                    </p>

                    <div className="generation-constraints">

                        {constraints.map(([label, value]) => (
                            <div
                                className="constraint-row"
                                key={label}
                            >
                                <span>{label}</span>
                                <strong>{value}</strong>
                            </div>
                        ))}

                    </div>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <ShieldCheck size={22} />
                        <h3>Fairness Verification</h3>
                    </div>

                    <p className="panel-description">
                        Expected score comparison across papers
                    </p>

                    <div className="fairness-table-wrapper">

                        <table className="fairness-table">

                            <thead>
                                <tr>
                                    <th>Ability</th>
                                    <th>Score Spread</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {[-1, 0, 1].map((ability) => (
                                    <tr key={ability}>
                                        <td>{ability}</td>
                                        <td>Unavailable</td>
                                        <td>Not evaluated</td>
                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                    <div className="fairness-notice">

                        <Scale size={24} />

                        <div>
                            <h4>Verification Pending</h4>

                            <p>
                                Fairness must be verified using
                                actual generated papers.
                            </p>
                        </div>

                    </div>

                </section>

            </div>

            <section className="question-repository">

                <div className="generation-repository-heading">

                    <div className="repository-heading">
                        <h3>Generated Papers</h3>

                        <p>
                            Centre-specific examination
                            paper records.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="primary-action-button"
                        disabled
                    >
                        <Download size={18} />
                        Export Summary
                    </button>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Paper ID</th>
                                <th>Centre ID</th>
                                <th>Questions</th>
                                <th>Fairness</th>
                                <th>Security Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td colSpan={5}>

                                    <div className="question-empty">

                                        <FileText size={42} />

                                        <h4>
                                            No generation data available
                                        </h4>

                                        <p>
                                            Generated paper records
                                            will appear after
                                            backend integration.
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">
                    <span>Generation status unavailable</span>
                    <span>Backend integration pending</span>
                </div>

            </section>

        </div>
    );
}
