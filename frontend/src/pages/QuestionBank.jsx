
import { useState } from "react";

import {
    Database,
    Layers,
    Users,
    Search,
    Plus,
    Info
} from "lucide-react";

import "../styles/QuestionBank.css";

const statistics = [
    {
        title: "Total Questions",
        value: "3,000",
        icon: Database
    },
    {
        title: "Topics",
        value: "10",
        icon: Layers
    },
    {
        title: "Question Setters",
        value: "40",
        icon: Users
    }
];

export default function QuestionBank() {

    const [search, setSearch] = useState("");
    const [topic, setTopic] = useState("");
    const [difficulty, setDifficulty] = useState("");

    return (
        <div className="question-bank-page">

            <div className="module-heading">

                <div>
                    <p className="dashboard-eyebrow">
                        EXAMINATION MANAGEMENT
                    </p>

                    <h2>Question Bank</h2>

                    <p>
                        Manage examination questions,
                        topics and difficulty levels.
                    </p>
                </div>

                <button
                    className="primary-action-button"
                    type="button"
                    disabled
                    title="Requires authenticated backend access"
                >
                    <Plus size={19} />
                    Add Question
                </button>

            </div>

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Question repository access requires
                    backend authentication and
                    appropriate permissions.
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

                            <span>Design requirement</span>

                        </article>
                    );
                })}

            </div>

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Question Repository</h3>

                    <p>
                        Search and filter authorized
                        examination questions.
                    </p>

                </div>

                <div className="question-filters">

                    <div className="question-search">

                        <Search size={19} />

                        <input
                            type="search"
                            placeholder="Search questions..."
                            aria-label="Search questions"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            disabled
                        />

                    </div>

                    <select
                        aria-label="Filter by topic"
                        value={topic}
                        onChange={(event) =>
                            setTopic(event.target.value)
                        }
                        disabled
                    >
                        <option value="">All Topics</option>
                    </select>

                    <select
                        aria-label="Filter by difficulty"
                        value={difficulty}
                        onChange={(event) =>
                            setDifficulty(event.target.value)
                        }
                        disabled
                    >
                        <option value="">All Difficulty Levels</option>
                    </select>

                </div>

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>
                            <tr>
                                <th>Question ID</th>
                                <th>Topic</th>
                                <th>Difficulty</th>
                                <th>Setter</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr>
                                <td colSpan={5}>

                                    <div className="question-empty">

                                        <Database size={42} />

                                        <h4>
                                            No question data available
                                        </h4>

                                        <p>
                                            Connect the authenticated
                                            backend to access the
                                            question repository.
                                        </p>

                                    </div>

                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <div className="repository-footer">

                    <span>Question data unavailable</span>

                    <span>Backend integration pending</span>

                </div>

            </section>

        </div>
    );
}
