
import {
    WifiOff,
    Database,
    FileLock,
    ShieldCheck,
    KeyRound,
    Download,
    Smartphone,
    Info,
    Circle
} from "lucide-react";

import "../styles/OfflineRetrieval.css";

const statistics = [
    {
        title: "Expected Offline Centres",
        value: "100",
        icon: WifiOff,
        description: "20% planning scenario"
    },
    {
        title: "Maximum Release Payload",
        value: "200 B",
        icon: Smartphone,
        description: "Maximum permitted size"
    },
    {
        title: "Cached Encrypted Papers",
        value: "—",
        icon: Database,
        description: "Storage status unavailable"
    }
];

const retrievalSteps = [
    {
        title: "Encrypted Paper Preloading",
        description:
            "Store the assigned encrypted examination paper before connectivity is lost.",
        icon: FileLock
    },
    {
        title: "Receive Release Payload",
        description:
            "Receive the compact release payload through the supported delivery channel.",
        icon: Smartphone
    },
    {
        title: "Verify Release Authorization",
        description:
            "Validate the release payload and required security conditions.",
        icon: ShieldCheck
    },
    {
        title: "Authorized Paper Retrieval",
        description:
            "Retrieve the assigned paper only after successful security verification.",
        icon: KeyRound
    }
];

export default function OfflineRetrieval() {
    return (
        <div className="offline-retrieval-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        SECURITY & ACCESS
                    </p>

                    <h2>Offline Retrieval</h2>

                    <p>
                        Resilient examination paper access
                        for centres with limited connectivity.
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-action-button"
                    disabled
                >
                    <Download size={18} />
                    Retrieve Offline Paper
                </button>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Offline retrieval requires encrypted
                    paper preloading and verified release
                    authorization. Offline access must not
                    bypass security requirements.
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

            <div className="dashboard-panel-grid">

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <Database size={22} />
                        <h3>Encrypted Paper Storage</h3>
                    </div>

                    <p className="panel-description">
                        Local encrypted examination material
                    </p>

                    <div className="offline-storage-status">

                        <FileLock size={40} />

                        <h4>Storage Status Unavailable</h4>

                        <p>
                            Encrypted paper storage will
                            become available after offline
                            storage integration.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="primary-action-button offline-full-button"
                        disabled
                    >
                        <Download size={18} />
                        Preload Encrypted Paper
                    </button>

                </section>

                <section className="dashboard-panel">

                    <div className="panel-heading">
                        <KeyRound size={22} />
                        <h3>Release Payload</h3>
                    </div>

                    <p className="panel-description">
                        Verify the authorized offline release payload
                    </p>

                    <div className="offline-payload-form">

                        <label htmlFor="releasePayload">
                            Release Payload
                        </label>

                        <textarea
                            id="releasePayload"
                            placeholder="Enter authorized release payload..."
                            rows={5}
                            disabled
                        />

                        <div className="payload-information">

                            <span>
                                Maximum payload: 200 bytes
                            </span>

                            <span>
                                Not connected
                            </span>

                        </div>

                        <button
                            type="button"
                            className="primary-action-button offline-full-button"
                            disabled
                        >
                            <ShieldCheck size={18} />
                            Verify Payload
                        </button>

                    </div>

                </section>

            </div>

            <section className="dashboard-panel">

                <div className="panel-heading">
                    <WifiOff size={22} />
                    <h3>Offline Retrieval Workflow</h3>
                </div>

                <p className="panel-description">
                    Required secure offline retrieval process
                </p>

                <div className="offline-workflow">

                    {retrievalSteps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <div
                                className="offline-workflow-step"
                                key={step.title}
                            >

                                <div className="offline-step-number">
                                    {index + 1}
                                </div>

                                <div className="offline-step-icon">
                                    <Icon size={22} />
                                </div>

                                <div className="offline-step-content">

                                    <h4>{step.title}</h4>

                                    <p>{step.description}</p>

                                </div>

                                <div className="offline-step-status">

                                    <Circle size={12} />

                                    Not verified

                                </div>

                            </div>
                        );
                    })}

                </div>

            </section>

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Offline Retrieval Records</h3>

                    <p>
                        Verified offline examination paper
                        retrieval history.
                    </p>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Centre ID</th>
                                <th>Paper ID</th>
                                <th>Payload Verification</th>
                                <th>Retrieval Status</th>
                                <th>Synchronization</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>

                                <td colSpan={5}>

                                    <div className="question-empty">

                                        <WifiOff size={42} />

                                        <h4>
                                            No offline retrieval records
                                        </h4>

                                        <p>
                                            Records will appear after
                                            offline retrieval and
                                            security integration.
                                        </p>

                                    </div>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Offline records unavailable</span>

                    <span>Integration pending</span>

                </div>

            </section>

        </div>
    );
}
