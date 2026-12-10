import { useState, useEffect } from "react";

import {
    Database,
    Layers,
    Users,
    Search,
    Plus,
    Info,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import {
    getQuestionStats,
    getQuestions
} from "../services/api";

import "../styles/QuestionBank.css";


export default function QuestionBank() {

    const [statistics, setStatistics] = useState(null);

    const [questions, setQuestions] = useState([]);

    const [search, setSearch] = useState("");
    const [topic, setTopic] = useState("");
    const [difficulty, setDifficulty] = useState("");

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statsError, setStatsError] = useState("");

    const limit = 20;


    // ==========================================
    // LOAD DATABASE STATISTICS
    // ==========================================

    useEffect(() => {

        let active = true;

        async function loadStatistics() {

            try {

                const data = await getQuestionStats();

                if (active) {
                    setStatistics(data.statistics);
                }

            } catch (error) {

                if (active) {
                    setStatsError(error.message);
                }

            }

        }

        loadStatistics();

        return () => {
            active = false;
        };

    }, []);


    // ==========================================
    // LOAD QUESTIONS
    // ==========================================

    useEffect(() => {

        let active = true;

        async function loadQuestions() {

            setLoading(true);
            setError("");

            try {

                const data = await getQuestions({
                    search,
                    topic,
                    difficulty,
                    page,
                    limit
                });

                if (active) {

                    setQuestions(data.questions);
                    setTotal(data.total);
                    setTotalPages(data.total_pages);

                }

            } catch (error) {

                if (active) {

                    setError(error.message);
                    setQuestions([]);
                    setTotal(0);
                    setTotalPages(0);

                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        }

        const timer = setTimeout(loadQuestions, 300);

        return () => {

            active = false;
            clearTimeout(timer);

        };

    }, [search, topic, difficulty, page]);


    // ==========================================
    // STATISTICS CARDS
    // ==========================================

    const statisticCards = [
        {
            title: "Total Questions",
            value: statistics?.total_questions,
            icon: Database
        },
        {
            title: "Topics",
            value: statistics?.total_topics,
            icon: Layers
        },
        {
            title: "Question Setters",
            value: statistics?.total_setters,
            icon: Users
        }
    ];


    return (

        <div className="question-bank-page">

            {/* PAGE HEADING */}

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
                    title="Question creation is not yet implemented"
                >
                    <Plus size={19} />
                    Add Question
                </button>

            </div>


            {/* INFORMATION NOTICE */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Authorized Sender access only.
                    This repository currently contains
                    demonstration questions.
                </p>

            </div>


            {/* DATABASE STATISTICS */}

            {statsError && (

                <div className="dashboard-notice">

                    <AlertCircle size={19} />

                    <p>
                        Statistics unavailable: {statsError}
                    </p>

                </div>

            )}

            <div className="question-statistics">

                {statisticCards.map((stat) => {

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

                            <h3>
                                {stat.value != null
                                    ? stat.value.toLocaleString()
                                    : "—"}
                            </h3>

                            <span>
                                {statistics
                                    ? "Live database"
                                    : "Data unavailable"}
                            </span>

                        </article>

                    );

                })}

            </div>


            {/* QUESTION REPOSITORY */}

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Question Repository</h3>

                    <p>
                        Search and filter authorized
                        examination questions.
                    </p>

                </div>


                {/* SEARCH AND FILTERS */}

                <div className="question-filters">

                    <div className="question-search">

                        <Search size={19} />

                        <input
                            type="search"
                            placeholder="Search questions..."
                            aria-label="Search questions"
                            value={search}
                            onChange={(event) => {

                                setSearch(event.target.value);
                                setPage(1);

                            }}
                        />

                    </div>

                    <select
                        aria-label="Filter by topic"
                        value={topic}
                        onChange={(event) => {

                            setTopic(event.target.value);
                            setPage(1);

                        }}
                    >

                        <option value="">
                            All Topics
                        </option>

                        {Array.from(
                            { length: 10 },
                            (_, index) => index + 1
                        ).map((number) => (

                            <option
                                key={number}
                                value={number}
                            >
                                Topic {number}
                            </option>

                        ))}

                    </select>


                    <select
                        aria-label="Filter by difficulty"
                        value={difficulty}
                        onChange={(event) => {

                            setDifficulty(event.target.value);
                            setPage(1);

                        }}
                    >

                        <option value="">
                            All Difficulty Levels
                        </option>

                        {[1, 2, 3, 4, 5].map((level) => (

                            <option
                                key={level}
                                value={level}
                            >
                                Difficulty {level}
                            </option>

                        ))}

                    </select>

                </div>


                {/* QUESTION TABLE */}

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>

                            <tr>
                                <th>Question ID</th>
                                <th>Question</th>
                                <th>Topic</th>
                                <th>Difficulty</th>
                                <th>Setter</th>
                                <th>Marks</th>
                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>

                                    <td colSpan={6}>

                                        <div className="question-empty">

                                            <LoaderCircle size={42} />

                                            <h4>
                                                Loading questions...
                                            </h4>

                                            <p>
                                                Retrieving data from
                                                the backend.
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : error ? (

                                <tr>

                                    <td colSpan={6}>

                                        <div className="question-empty">

                                            <AlertCircle size={42} />

                                            <h4>
                                                Unable to load questions
                                            </h4>

                                            <p>{error}</p>

                                        </div>

                                    </td>

                                </tr>

                            ) : questions.length === 0 ? (

                                <tr>

                                    <td colSpan={6}>

                                        <div className="question-empty">

                                            <Database size={42} />

                                            <h4>No questions found</h4>

                                            <p>
                                                Try changing your
                                                search or filters.
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : (

                                questions.map((question) => (

                                    <tr key={question.id}>

                                        <td>
                                            Q-{String(question.id)
                                                .padStart(4, "0")}
                                        </td>

                                        <td className="question-text-cell">
                                            {question.question_text}
                                        </td>

                                        <td>
                                            Topic {question.topic}
                                        </td>

                                        <td>
                                            {question.difficulty}
                                        </td>

                                        <td>
                                            Setter {question.setter_id}
                                        </td>

                                        <td>
                                            {question.marks}
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>


                {/* PAGINATION */}

                <div className="repository-footer">

                    <span>

                        {loading
                            ? "Loading questions..."
                            : error
                                ? "Question data unavailable"
                                : total === 0
                                    ? "No matching questions"
                                    : `Showing ${
                                        (page - 1) * limit + 1
                                    }–${
                                        Math.min(page * limit, total)
                                    } of ${
                                        total.toLocaleString()
                                    } questions`
                        }

                    </span>

                    <div className="question-pagination">

                        <button
                            type="button"
                            className="pagination-button"
                            disabled={page <= 1 || loading}
                            onClick={() =>
                                setPage((previous) => previous - 1)
                            }
                        >

                            <ChevronLeft size={17} />
                            Previous

                        </button>

                        <span className="pagination-label">

                            Page {totalPages === 0 ? 0 : page}
                            {" of "}
                            {totalPages}

                        </span>

                        <button
                            type="button"
                            className="pagination-button"
                            disabled={
                                page >= totalPages || loading
                            }
                            onClick={() =>
                                setPage((previous) => previous + 1)
                            }
                        >

                            Next
                            <ChevronRight size={17} />

                        </button>

                    </div>

                </div>

            </section>

        </div>

    );

}