import { useState, useEffect, useRef } from "react";

import {
    FileText,
    Layers,
    ShieldCheck,
    Scale,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    AlertCircle,
    Database,
    Building2,
    RefreshCw,
    LoaderCircle
} from "lucide-react";


import { assignBatchToCentres, getBatchAssignments } from "../services/api";

const PAGE_SIZE = 20;


export default function BatchResults({ batch }) {

    const [page, setPage] = useState(1);

    const batchId = batch?.batch_id;
    const persisted = batch?.storage_status === "persisted";
    const [assignment, setAssignment] = useState(null);
    const [assignmentLoading, setAssignmentLoading] = useState(true);
    const [assigning, setAssigning] = useState(false);
    const [assignmentError, setAssignmentError] = useState("");
    const [refreshVersion, setRefreshVersion] = useState(0);
    const running = useRef(false);
    const currentBatch = useRef(batchId);

    useEffect(() => {
        currentBatch.current = batchId;
        let active = true;
        async function loadAssignments() {
            setAssignmentLoading(true);
            setAssignmentError("");
            setAssignment(null);
            try {
                if (!batchId || !persisted) return;
                const result = await getBatchAssignments(batchId);
                if (active) setAssignment(result);
            } catch (error) {
                if (active) setAssignmentError(error.message);
            } finally {
                if (active) setAssignmentLoading(false);
            }
        }
        loadAssignments();
        return () => { active = false; };
    }, [batchId, persisted, refreshVersion]);

    async function handleAssignment() {
        if (running.current || !canAssign) return;
        if (!window.confirm("Assign 500 unique papers to 500 centres? Existing assignments cannot be overwritten.")) return;
        running.current = true;
        setAssigning(true);
        setAssignmentError("");
        try {
            await assignBatchToCentres(batchId);
            const result = await getBatchAssignments(batchId);
            if (currentBatch.current === batchId) setAssignment(result);
        } catch (error) {
            if (currentBatch.current === batchId) {
                setAssignment(null);
                setAssignmentError(error.message + " Refresh assignments before retrying.");
            }
        } finally {
            running.current = false;
            setAssigning(false);
        }
    }

    if (!batch) return null;

    const savedAssignment = assignment?.batch_id === batchId ? assignment : null;
    const canAssign = persisted && batch.total_papers === 500 &&
        batch.fairness.passed && savedAssignment?.assignment_status === "not_assigned" &&
        !assignmentLoading && !assigning;
    const centreByPaper = new Map((savedAssignment?.assignments ?? []).map(
        item => [item.paper_id, item.centre_id]
    ));


    const papers = batch.papers;

    const fairness = batch.fairness;

    const isPersisted =
        batch.storage_status === "persisted";

    const maximumSpread = Math.max(
        ...fairness.results.map(
            item => item.score_spread
        )
    );

    const totalPages = Math.max(
        1,
        Math.ceil(papers.length / PAGE_SIZE)
    );

    const startIndex = (page - 1) * PAGE_SIZE;

    const visiblePapers = papers.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );


    // ==========================================
    // BATCH STATISTICS
    // ==========================================

    const statistics = [
        {
            title: "Generated Papers",
            value: batch.total_papers,
            icon: FileText,
            description: "Actual batch results"
        },
        {
            title: "Distinct Papers",
            value: batch.unique_papers,
            icon: ShieldCheck,
            description: "Unique question sets"
        },
        {
            title: "Questions per Paper",
            value: batch.questions_per_paper,
            icon: Layers,
            description: "Generation requirement"
        },
        {
            title: "Maximum Score Spread",
            value: maximumSpread.toFixed(6),
            icon: Scale,
            description: "Allowed tolerance: 0.5"
        }
    ];


    return (

        <>

            {/* BATCH GENERATION STATISTICS */}

            <div className="batch-statistics">

                {statistics.map((stat) => {

                    const Icon = stat.icon;

                    return (

                        <article
                            className="batch-statistic-card"
                            key={stat.title}
                        >

                            <Icon size={25} />

                            <p>{stat.title}</p>

                            <h3>{stat.value}</h3>

                            <span>
                                {stat.description}
                            </span>

                        </article>

                    );

                })}

            </div>


            {/* PERMANENT DATABASE STORAGE */}

            <section className="dashboard-panel">

                <div className="panel-heading">

                    <Database size={22} />

                    <h3>Examination Batch Storage</h3>

                </div>

                <p className="panel-description">
                    Database storage information for the
                    generated examination batch.
                </p>


                <div className="generation-constraints">

                    <div className="constraint-row">

                        <span>Batch ID</span>

                        <strong
                            style={{
                                overflowWrap: "anywhere",
                                textAlign: "right"
                            }}
                        >
                            {batch.batch_id ?? "Not available"}
                        </strong>

                    </div>


                    <div className="constraint-row">

                        <span>Batch Name</span>

                        <strong>
                            {batch.batch_name ?? "Not available"}
                        </strong>

                    </div>


                    <div className="constraint-row">

                        <span>Stored Papers</span>

                        <strong>
                            {isPersisted
                                ? batch.total_papers
                                : "Not confirmed"}
                        </strong>

                    </div>


                    <div className="constraint-row">

                        <span>Stored Question Mappings</span>

                        <strong>
                            {isPersisted
                                ? (
                                    batch.total_question_mappings
                                    ?.toLocaleString() ?? "Not available"
                                )
                                : "Not confirmed"}
                        </strong>

                    </div>


                    <div className="constraint-row">

                        <span>Storage Status</span>

                        <span
                            className={`generation-status ${
                                isPersisted
                                    ? "status-passed"
                                    : "status-pending"
                            }`}
                        >

                            {isPersisted
                                ? "Persisted"
                                : "Not confirmed"}

                        </span>

                    </div>


                    <div className="constraint-row">

                        <span>Security Status</span>

                        <span className="generation-status status-pending">

                            {batch.security_status === "pending"
                                ? "Pending"
                                : batch.security_status ?? "Not verified"}

                        </span>

                    </div>

                </div>


                <div
                    className={`fairness-notice ${
                        isPersisted
                            ? "fairness-success"
                            : "fairness-failed"
                    }`}
                >

                    {isPersisted
                        ? <CheckCircle2 size={26} />
                        : <AlertCircle size={26} />
                    }

                    <div>

                        <h4>

                            {isPersisted
                                ? "Batch Successfully Saved"
                                : "Database Storage Not Confirmed"}

                        </h4>

                        <p>

                            {isPersisted
                                ? "The examination batch, paper records and question mappings have been saved to the database. Encryption and secure release remain pending."
                                : "Permanent database storage has not been confirmed by the backend."}

                        </p>

                    </div>

                </div>

            </section>


            {/* AUTOMATIC PAPER ASSIGNMENT */}
            <section className="dashboard-panel">
                <div className="panel-heading">
                    <Building2 size={22} />
                    <h3>Automatic Paper Assignment</h3>
                </div>
                <p className="panel-description">
                    Assign one unique examination paper to each active centre.
                    This does not encrypt, distribute or release papers.
                </p>
                <div className="generation-constraints">
                    <div className="constraint-row">
                        <span>Assigned Centres</span>
                        <strong>{savedAssignment?.assigned_centres ?? "—"} / {batch.total_papers}</strong>
                    </div>
                    <div className="constraint-row">
                        <span>Unassigned Papers</span>
                        <strong>{savedAssignment?.unassigned_papers ?? "—"}</strong>
                    </div>
                    <div className="constraint-row">
                        <span>Assignment Status</span>
                        <span className={`generation-status ${savedAssignment?.assignment_status === "completed" ? "status-passed" : "status-pending"}`}>
                            {assigning ? "Assigning..." : assignmentLoading ? "Loading..." :
                                savedAssignment?.assignment_status === "completed" ? "Completed" :
                                savedAssignment?.assignment_status === "not_assigned" ? "Not assigned" :
                                savedAssignment?.assignment_status === "partial" ? "Partial — review required" : "Not confirmed"}
                        </span>
                    </div>
                </div>
                {assignmentError && <p role="alert">{assignmentError}</p>}
                {savedAssignment?.assignment_status === "completed" && (
                    <div className="fairness-notice fairness-success">
                        <CheckCircle2 size={26} />
                        <div><h4>Paper Assignment Completed</h4><p>Saved centre IDs appear in the paper table below. Security integration is pending.</p></div>
                    </div>
                )}
                {batch.total_papers !== 500 && <p>Automatic assignment requires a batch of exactly 500 papers.</p>}
                <div className="generation-actions">
                    <button type="button" className="primary-action-button" disabled={!canAssign} onClick={handleAssignment}>
                        {assigning ? <LoaderCircle size={18} className="generation-spinner" /> : <Building2 size={18} />}
                        {assigning ? "Assigning Papers..." : "Assign Papers to Centres"}
                    </button>
                    <button type="button" className="secondary-generation-button" disabled={assigning || assignmentLoading || !persisted} onClick={() => setRefreshVersion(v => v + 1)}>
                        <RefreshCw size={17} /> Refresh Assignments
                    </button>
                </div>
            </section>

            {/* MATHEMATICAL FAIRNESS RESULTS */}

            <section className="dashboard-panel">

                <div className="panel-heading">

                    <Scale size={22} />

                    <h3>Batch Fairness Verification</h3>

                </div>

                <p className="panel-description">
                    Actual expected score comparison across
                    generated examination papers.
                </p>


                <div className="fairness-table-wrapper">

                    <table className="fairness-table">

                        <thead>

                            <tr>

                                <th>Ability</th>
                                <th>Minimum Score</th>
                                <th>Maximum Score</th>
                                <th>Score Spread</th>
                                <th>Tolerance</th>
                                <th>Status</th>

                            </tr>

                        </thead>


                        <tbody>

                            {fairness.results.map((item) => (

                                <tr key={item.ability}>

                                    <td>
                                        {item.ability > 0
                                            ? `+${item.ability}`
                                            : item.ability}
                                    </td>

                                    <td>
                                        {item.minimum_score.toFixed(6)}
                                    </td>

                                    <td>
                                        {item.maximum_score.toFixed(6)}
                                    </td>

                                    <td>
                                        {item.score_spread.toFixed(6)}
                                    </td>

                                    <td>{item.tolerance}</td>

                                    <td>

                                        <span
                                            className={`generation-status ${
                                                item.passed
                                                    ? "status-passed"
                                                    : "status-failed"
                                            }`}
                                        >

                                            {item.passed
                                                ? "Passed"
                                                : "Failed"}

                                        </span>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>


                <div
                    className={`fairness-notice ${
                        fairness.passed
                            ? "fairness-success"
                            : "fairness-failed"
                    }`}
                >

                    {fairness.passed
                        ? <CheckCircle2 size={26} />
                        : <AlertCircle size={26} />
                    }

                    <div>

                        <h4>

                            {fairness.passed
                                ? "Mathematical Fairness Passed"
                                : "Mathematical Fairness Failed"}

                        </h4>

                        <p>

                            {fairness.passed
                                ? "All evaluated ability levels satisfy the permitted expected score spread."
                                : "One or more ability levels exceed the permitted fairness tolerance."}

                        </p>

                    </div>

                </div>

            </section>


            {/* GENERATED PAPER SUMMARIES */}

            <section className="question-repository">

                <div className="generation-repository-heading">

                    <div className="repository-heading">

                        <h3>Generated Paper Summaries</h3>

                        <p>

                            {isPersisted
                                ? "Permanently stored examination paper records."
                                : "Examination paper storage is not confirmed."}

                            {" "}Encryption and secure release remain pending.

                        </p>

                    </div>

                </div>


                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>

                            <tr>

                                <th>No.</th>
                                <th>Paper ID</th>
                                <th>Centre ID</th>
                                <th>Questions</th>
                                <th>Topics</th>
                                <th>Maximum per Setter</th>
                                <th>Security Status</th>

                            </tr>

                        </thead>


                        <tbody>

                            {visiblePapers.map((paper, index) => (

                                <tr key={paper.paper_id}>

                                    <td>
                                        {startIndex + index + 1}
                                    </td>

                                    <td>

                                        <strong
                                            style={{
                                                overflowWrap: "anywhere"
                                            }}
                                        >
                                            {paper.paper_id}
                                        </strong>

                                    </td>

                                    <td>
                                        {centreByPaper.get(paper.paper_id) ?? (savedAssignment ? "Not assigned" : paper.centre_id ?? "Not confirmed")}
                                    </td>

                                    <td>
                                        {paper.total_questions}
                                    </td>

                                    <td>
                                        {Object.keys(
                                            paper.topic_distribution
                                        ).length}
                                    </td>

                                    <td>
                                        {paper.maximum_setter_questions}
                                    </td>

                                    <td>

                                        <span
                                            className="generation-status status-pending"
                                        >

                                            {paper.security_status === "pending"
                                                ? "Pending"
                                                : paper.security_status ?? "Not verified"}

                                        </span>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>


                {/* PAGINATION */}

                <div className="repository-footer">

                    <span>

                        Showing {papers.length ? startIndex + 1 : 0}

                        {" - "}

                        {Math.min(
                            startIndex + PAGE_SIZE,
                            papers.length
                        )}

                        {" "}of {papers.length} papers

                    </span>


                    <div className="batch-pagination">

                        <button
                            type="button"
                            className="batch-pagination-button"
                            disabled={page <= 1}
                            onClick={() => setPage(
                                previous => previous - 1
                            )}
                        >

                            <ChevronLeft size={16} />

                            Previous

                        </button>


                        <span className="batch-pagination-label">

                            Page {page} of {totalPages}

                        </span>


                        <button
                            type="button"
                            className="batch-pagination-button"
                            disabled={page >= totalPages}
                            onClick={() => setPage(
                                previous => previous + 1
                            )}
                        >

                            Next

                            <ChevronRight size={16} />

                        </button>

                    </div>

                </div>

            </section>

        </>

    );

}