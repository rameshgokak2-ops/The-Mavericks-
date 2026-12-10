import { useState, useRef } from "react";

import {
    FileText,
    Building2,
    Layers,
    Scale,
    Settings,
    ShieldCheck,
    Info,
    Play,
    Download,
    AlertCircle,
    LoaderCircle
} from "lucide-react";

import {
    generateExamPaper,
    generateExamBatch
} from "../services/api";

import BatchResults from "../components/BatchResults";
import BatchHistory from "../components/BatchHistory";

import "../styles/PaperGeneration.css";


// ==========================================
// DESIGN REQUIREMENTS
// ==========================================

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


// ==========================================
// PAPER GENERATION PAGE
// ==========================================

export default function PaperGeneration() {

    const [paper, setPaper] = useState(null);
    const [batch, setBatch] = useState(null);

    const [loading, setLoading] = useState(null);
    const [error, setError] = useState("");

    const [batchVersion, setBatchVersion] = useState(0);

    const requestRunning = useRef(false);

    const isGenerating = loading !== null;


    // ==========================================
    // SINGLE PAPER GENERATION
    // ==========================================

    async function handleGeneratePaper() {

        if (requestRunning.current) return;

        requestRunning.current = true;

        setLoading("single");
        setError("");
        setPaper(null);

        try {

            const data = await generateExamPaper();

            if (data.status !== "success" || !data.paper) {

                throw new Error(
                    "Paper generation failed."
                );

            }

            setPaper(data.paper);

        } catch (error) {

            setError(error.message);

        } finally {

            requestRunning.current = false;
            setLoading(null);

        }

    }


    // ==========================================
    // BATCH PAPER GENERATION
    // ==========================================

    async function handleGenerateBatch() {

        if (requestRunning.current) return;

        requestRunning.current = true;

        setLoading("batch");
        setError("");
        setBatch(null);

        try {

            const data = await generateExamBatch();

            if (
                data.status !== "success" ||
                !Array.isArray(data.papers) ||
                !Array.isArray(data.fairness?.results) ||
                data.fairness.results.length === 0
            ) {

                throw new Error(
                    "Invalid batch generation response."
                );

            }

            setBatch(data);

            setBatchVersion(
                previous => previous + 1
            );

        } catch (error) {

            setError(error.message);

        } finally {

            requestRunning.current = false;
            setLoading(null);

        }

    }


    // ==========================================
    // SINGLE PAPER STATISTICS
    // ==========================================

    const maximumSetterQuestions = paper
        ? Math.max(
            0,
            ...Object.values(paper.setter_distribution)
        )
        : 0;

    const totalTopics = paper
        ? Object.keys(paper.topic_distribution).length
        : 0;

    const uniqueQuestions = paper
        ? new Set(
            paper.questions.map(q => q.id)
        ).size
        : 0;


    return (

        <div className="paper-generation-page">

            {/* PAGE HEADING */}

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


                <div className="generation-actions">

                    <button
                        type="button"
                        className="secondary-generation-button"
                        onClick={handleGeneratePaper}
                        disabled={isGenerating}
                    >

                        {loading === "single"

                            ? <LoaderCircle
                                size={18}
                                className="generation-spinner"
                            />

                            : <Play size={18} />

                        }

                        {loading === "single"
                            ? "Generating..."
                            : "Generate Demo Paper"}

                    </button>


                    <button
                        type="button"
                        className="primary-action-button"
                        onClick={handleGenerateBatch}
                        disabled={isGenerating}
                    >

                        {loading === "batch"

                            ? <LoaderCircle
                                size={18}
                                className="generation-spinner"
                            />

                            : <Layers size={18} />

                        }

                        {loading === "batch"
                            ? "Generating 500 Papers..."
                            : "Generate 500 Papers"}

                    </button>

                </div>

            </div>


            {/* INFORMATION NOTICE */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Authorized Sender access only.
                    Single demo paper generation is temporary.
                    Successfully generated batches of 500 demo papers
                    are saved permanently to the database.
                    Centre assignment and encryption are pending.
                </p>

            </div>


            {/* ERROR MESSAGE */}

            {error && (

                <div
                    className="generation-error"
                    role="alert"
                >

                    <AlertCircle size={20} />

                    <p>{error}</p>

                </div>

            )}


            {/* DESIGN REQUIREMENTS */}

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


            {/* GENERATION CONFIGURATION */}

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


                {/* FAIRNESS OVERVIEW */}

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

                                {batch ? (

                                    batch.fairness.results.map(item => (

                                        <tr key={item.ability}>

                                            <td>
                                                {item.ability}
                                            </td>

                                            <td>
                                                {item.score_spread.toFixed(6)}
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        `generation-status ${
                                                            item.passed
                                                                ? "status-passed"
                                                                : "status-failed"
                                                        }`
                                                    }
                                                >

                                                    {item.passed
                                                        ? "Passed"
                                                        : "Failed"}

                                                </span>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    [-1, 0, 1].map(ability => (

                                        <tr key={ability}>

                                            <td>{ability}</td>

                                            <td>Unavailable</td>

                                            <td>Not evaluated</td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>


                    <div
                        className={
                            `fairness-notice ${
                                batch
                                    ? batch.fairness.passed
                                        ? "fairness-success"
                                        : "fairness-failed"
                                    : ""
                            }`
                        }
                    >

                        <Scale size={24} />

                        <div>

                            <h4>

                                {batch

                                    ? batch.fairness.passed

                                        ? "Fairness Verification Passed"

                                        : "Fairness Verification Failed"

                                    : "Verification Pending"}

                            </h4>

                            <p>

                                {batch

                                    ? batch.fairness.passed

                                        ? "All evaluated ability levels satisfy the permitted mathematical fairness tolerance."

                                        : "One or more ability levels exceed the permitted fairness tolerance."

                                    : "Generate 500 papers to evaluate mathematical fairness."}

                            </p>

                        </div>

                    </div>

                </section>

            </div>


            {/* BATCH GENERATION LOADING */}

            {loading === "batch" && (

                <section
                    className="dashboard-panel"
                    role="status"
                >

                    <div className="question-empty">

                        <LoaderCircle
                            size={42}
                            className="generation-spinner"
                        />

                        <h4>
                            Generating 500 Examination Papers
                        </h4>

                        <p>
                            Selecting distinct question sets,
                            verifying mathematical fairness
                            and saving the examination batch
                            to the database.
                            Please wait.
                        </p>

                    </div>

                </section>

            )}


            {/* BATCH GENERATION RESULTS */}

            {batch && (

                <BatchResults
                    key={batchVersion}
                    batch={batch}
                />

            )}


            {/* SINGLE PAPER GENERATION RESULTS */}

            {paper && (

                <>

                    <section className="dashboard-panel">

                        <div className="panel-heading">

                            <FileText size={22} />

                            <h3>Generation Results</h3>

                        </div>

                        <p className="panel-description">
                            Actual results from the single-paper
                            generation engine.
                        </p>

                        <div className="generation-constraints">

                            <div className="constraint-row">

                                <span>Total Questions</span>

                                <strong>
                                    {paper.total_questions}
                                </strong>

                            </div>

                            <div className="constraint-row">

                                <span>Topics Covered</span>

                                <strong>{totalTopics}</strong>

                            </div>

                            <div className="constraint-row">

                                <span>Unique Questions</span>

                                <strong>{uniqueQuestions}</strong>

                            </div>

                            <div className="constraint-row">

                                <span>
                                    Maximum Questions per Setter
                                </span>

                                <strong>
                                    {maximumSetterQuestions}
                                </strong>

                            </div>

                            <div className="constraint-row">

                                <span>Total Marks</span>

                                <strong>

                                    {paper.questions.reduce(
                                        (sum, q) => sum + q.marks,
                                        0
                                    )}

                                </strong>

                            </div>

                        </div>

                    </section>


                    {/* TOPIC AND DIFFICULTY DISTRIBUTION */}

                    <div className="generation-panel-grid">

                        <section className="dashboard-panel">

                            <div className="panel-heading">

                                <Layers size={22} />

                                <h3>Topic Distribution</h3>

                            </div>

                            <div className="generation-constraints">

                                {Object.entries(
                                    paper.topic_distribution
                                ).map(([topic, count]) => (

                                    <div
                                        className="constraint-row"
                                        key={topic}
                                    >

                                        <span>Topic {topic}</span>

                                        <strong>
                                            {count} Questions
                                        </strong>

                                    </div>

                                ))}

                            </div>

                        </section>


                        <section className="dashboard-panel">

                            <div className="panel-heading">

                                <Scale size={22} />

                                <h3>Difficulty Distribution</h3>

                            </div>

                            <div className="generation-constraints">

                                {Object.entries(
                                    paper.difficulty_distribution
                                ).map(([level, count]) => (

                                    <div
                                        className="constraint-row"
                                        key={level}
                                    >

                                        <span>
                                            Difficulty {level}
                                        </span>

                                        <strong>
                                            {count} Questions
                                        </strong>

                                    </div>

                                ))}

                            </div>

                        </section>

                    </div>


                    {/* SETTER DISTRIBUTION */}

                    <section className="dashboard-panel">

                        <div className="panel-heading">

                            <Layers size={22} />

                            <h3>
                                Question Setter Distribution
                            </h3>

                        </div>

                        <p className="panel-description">
                            Maximum permitted contribution:
                            6 questions per setter.
                        </p>

                        <div className="generation-constraints">

                            {Object.entries(
                                paper.setter_distribution
                            ).map(([setter, count]) => (

                                <div
                                    className="constraint-row"
                                    key={setter}
                                >

                                    <span>Setter {setter}</span>

                                    <strong>
                                        {count} Questions
                                    </strong>

                                </div>

                            ))}

                        </div>

                    </section>

                </>

            )}


            {/* SINGLE GENERATED QUESTION PAPER */}

            <section className="question-repository">

                <div className="generation-repository-heading">

                    <div className="repository-heading">

                        <h3>Generated Demo Paper</h3>

                        <p>
                            Latest generated examination questions.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="primary-action-button"
                        disabled
                        title="Export functionality is pending"
                    >

                        <Download size={18} />

                        Export Summary

                    </button>

                </div>


                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>

                            <tr>

                                <th>No.</th>
                                <th>Question ID</th>
                                <th>Question</th>
                                <th>Topic</th>
                                <th>Difficulty</th>
                                <th>Setter</th>
                                <th>Marks</th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading === "single" ? (

                                <tr>

                                    <td colSpan={7}>

                                        <div className="question-empty">

                                            <LoaderCircle
                                                size={42}
                                                className="generation-spinner"
                                            />

                                            <h4>
                                                Generating paper...
                                            </h4>

                                            <p>
                                                Selecting questions
                                                using backend constraints.
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : paper ? (

                                paper.questions.map((question, index) => (

                                    <tr key={question.id}>

                                        <td>{index + 1}</td>

                                        <td>

                                            Q-{String(question.id)
                                                .padStart(4, "0")}

                                        </td>

                                        <td>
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

                            ) : (

                                <tr>

                                    <td colSpan={7}>

                                        <div className="question-empty">

                                            <FileText size={42} />

                                            <h4>
                                                No paper generated
                                            </h4>

                                            <p>
                                                Click Generate Demo Paper
                                                to generate a single
                                                examination paper.
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>


                <div className="repository-footer">

                    <span>

                        {loading === "single"

                            ? "Generation in progress"

                            : paper

                                ? `${paper.total_questions} questions generated`

                                : "Awaiting paper generation"}

                    </span>

                    <span>
                        Temporary demo paper - Encryption pending
                    </span>

                </div>

            </section>
            <BatchHistory />

        </div>

    );

}
