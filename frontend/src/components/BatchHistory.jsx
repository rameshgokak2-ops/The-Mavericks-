import { useState, useEffect } from "react";

import {
    History,
    RefreshCw,
    Eye,
    AlertCircle,
    LoaderCircle,
    ChevronLeft,
    ChevronRight,
    Database,
    ArrowLeft
} from "lucide-react";

import {
    getSavedBatches,
    getSavedBatch
} from "../services/api";

import BatchResults from "./BatchResults";

import "../styles/BatchHistory.css";


// ==========================================
// BATCH HISTORY
// TEAM: THE MAVERICKS
// ==========================================

const PAGE_SIZE = 10;

export default function BatchHistory() {

    const [batches, setBatches] = useState([]);

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [totalBatches, setTotalBatches] = useState(0);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [selectedBatch, setSelectedBatch] = useState(null);

    const [retrieving, setRetrieving] = useState(null);

    const [refreshVersion, setRefreshVersion] = useState(0);


    // ======================================
    // LOAD SAVED BATCHES
    // ======================================

    useEffect(() => {

        let active = true;

        async function loadHistory() {

            try {

                const data = await getSavedBatches({

                    page,

                    limit: PAGE_SIZE

                });

                if (
                    data.status !== "success" ||
                    !Array.isArray(data.batches)
                ) {

                    throw new Error(
                        "Invalid batch history response."
                    );

                }

                if (!active) return;

                setBatches(data.batches);

                setTotalBatches(data.total_batches);

                setTotalPages(
                    Math.max(1, data.total_pages)
                );

                setError("");

            } catch (err) {

                if (!active) return;

                setError(
                    err.message ||
                    "Unable to retrieve batch history."
                );

                setBatches([]);

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        loadHistory();

        return () => {

            active = false;

        };

    }, [page, refreshVersion]);


    // ======================================
    // REFRESH HISTORY
    // ======================================

    function refreshHistory() {

        setLoading(true);

        setError("");

        setRefreshVersion(
            previous => previous + 1
        );

    }


    // ======================================
    // CHANGE PAGE
    // ======================================

    function changePage(nextPage) {

        if (
            nextPage < 1 ||
            nextPage > totalPages ||
            nextPage === page
        ) {

            return;

        }

        setLoading(true);

        setError("");

        setPage(nextPage);

    }


    // ======================================
    // RETRIEVE INDIVIDUAL BATCH
    // ======================================

    async function viewBatch(batchId) {

        if (retrieving || loading) return;

        setRetrieving(batchId);

        setError("");

        try {

            const data = await getSavedBatch(batchId);

            if (
                data.status !== "success" ||
                !Array.isArray(data.papers) ||
                !Array.isArray(data.fairness?.results) ||
                data.fairness.results.length === 0
            ) {

                throw new Error(
                    "Invalid saved batch response."
                );

            }

            setSelectedBatch(data);

        } catch (err) {

            setError(
                err.message ||
                "Unable to retrieve the selected batch."
            );

        } finally {

            setRetrieving(null);

        }

    }


    // ======================================
    // FORMAT DATABASE TIMESTAMP
    // ======================================

    function formatDate(value) {

        if (!value) return "Unavailable";

        const date = new Date(
            value.replace(" ", "T") + "Z"
        );

        if (Number.isNaN(date.getTime())) {

            return value;

        }

        return date.toLocaleString("en-IN", {

            dateStyle: "medium",

            timeStyle: "short"

        });

    }


    // ======================================
    // SELECTED BATCH VIEW
    // ======================================

    if (selectedBatch) {

        return (

            <section className="batch-history">

                <div className="history-detail-header">

                    <button
                        type="button"
                        className="history-back-button"
                        onClick={() => setSelectedBatch(null)}
                    >

                        <ArrowLeft size={18} />

                        Back to Batch History

                    </button>

                    <div className="history-detail-title">

                        <Database size={22} />

                        <div>

                            <h2>Saved Examination Batch</h2>

                            <p>
                                Previously generated and retrieved
                                from permanent storage.
                            </p>

                        </div>

                    </div>

                </div>

                <BatchResults
                    key={selectedBatch.batch_id}
                    batch={selectedBatch}
                />

            </section>

        );

    }


    // ======================================
    // BATCH HISTORY TABLE
    // ======================================

    return (

        <section className="batch-history">

            <div className="history-header">

                <div className="history-heading">

                    <div className="history-heading-icon">

                        <History size={24} />

                    </div>

                    <div>

                        <h2>
                            Examination Batch History
                        </h2>

                        <p>
                            Retrieve previously generated
                            examination batches.
                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    className="history-refresh-button"
                    onClick={refreshHistory}
                    disabled={loading || Boolean(retrieving)}
                >

                    <RefreshCw
                        size={17}
                        className={
                            loading ? "history-spinner" : ""
                        }
                    />

                    Refresh

                </button>

            </div>


            <div className="history-information">

                <Database size={18} />

                <span>

                    Saved examination batches can be
                    retrieved without generating new papers.

                </span>

            </div>


            {error && (

                <div
                    className="history-error"
                    role="alert"
                >

                    <AlertCircle size={20} />

                    <span>{error}</span>

                </div>

            )}


            {loading ? (

                <div className="history-empty">

                    <LoaderCircle
                        size={30}
                        className="history-spinner"
                    />

                    <h3>Loading Batch History</h3>

                    <p>
                        Retrieving saved examination batches.
                    </p>

                </div>

            ) : batches.length === 0 ? (

                <div className="history-empty">

                    <Database size={32} />

                    <h3>

                        {error
                            ? "Batch History Unavailable"
                            : "No Saved Batches Found"}

                    </h3>

                    <p>

                        {error
                            ? "Use Refresh to try again."
                            : "Generated batches will appear here."}

                    </p>

                </div>

            ) : (

                <>

                    <div className="history-table-wrapper">

                        <table className="history-table">

                            <thead>

                                <tr>

                                    <th>Batch Details</th>

                                    <th>Created At</th>

                                    <th>Papers</th>

                                    <th>Fairness</th>

                                    <th>Assigned Centres</th>

                                    <th>Storage</th>

                                    <th>Action</th>

                                </tr>

                            </thead>

                            <tbody>

                                {batches.map(batch => (

                                    <tr key={batch.batch_id}>

                                        <td>

                                            <div className="history-batch-name">

                                                {batch.batch_name}

                                            </div>

                                            <div className="history-batch-id">

                                                {batch.batch_id}

                                            </div>

                                            <div className="history-created-by">

                                                By {batch.created_by}

                                            </div>

                                        </td>

                                        <td>

                                            {formatDate(
                                                batch.created_at
                                            )}

                                        </td>

                                        <td>

                                            {batch.total_papers}

                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    batch.fairness_passed
                                                        ? "history-status history-passed"
                                                        : "history-status history-failed"
                                                }
                                            >

                                                {batch.fairness_passed
                                                    ? "Passed"
                                                    : "Failed"}

                                            </span>

                                        </td>

                                        <td>

                                            {batch.assigned_centres}
                                            {" / "}
                                            {batch.total_papers}

                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    batch.storage_status === "persisted"
                                                        ? "history-status history-passed"
                                                        : "history-status history-pending"
                                                }
                                            >

                                                {batch.storage_status === "persisted"
                                                    ? "Persisted"
                                                    : "Unconfirmed"}

                                            </span>

                                        </td>

                                        <td>

                                            <button
                                                type="button"
                                                className="history-view-button"
                                                disabled={
                                                    Boolean(retrieving)
                                                }
                                                onClick={() =>
                                                    viewBatch(
                                                        batch.batch_id
                                                    )
                                                }
                                            >

                                                {retrieving === batch.batch_id ? (

                                                    <LoaderCircle
                                                        size={16}
                                                        className="history-spinner"
                                                    />

                                                ) : (

                                                    <Eye size={16} />

                                                )}

                                                {retrieving === batch.batch_id
                                                    ? "Loading..."
                                                    : "View Batch"}

                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>


                    {/* PAGINATION */}

                    <div className="history-footer">

                        <span>

                            Showing{" "}

                            {(page - 1) * PAGE_SIZE + 1}

                            {" – "}

                            {(page - 1) * PAGE_SIZE + batches.length}

                            {" of "}

                            {totalBatches} batches

                        </span>


                        <div className="history-pagination">

                            <button
                                type="button"
                                onClick={() => changePage(page - 1)}
                                disabled={
                                    page <= 1 ||
                                    Boolean(retrieving)
                                }
                            >

                                <ChevronLeft size={16} />

                                Previous

                            </button>

                            <span>

                                Page {page} of {totalPages}

                            </span>

                            <button
                                type="button"
                                onClick={() => changePage(page + 1)}
                                disabled={
                                    page >= totalPages ||
                                    Boolean(retrieving)
                                }
                            >

                                Next

                                <ChevronRight size={16} />

                            </button>

                        </div>

                    </div>

                </>

            )}

        </section>

    );

}