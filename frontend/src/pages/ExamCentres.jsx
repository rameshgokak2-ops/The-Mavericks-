import { useState, useEffect } from "react";

import {
    Building2,
    Wifi,
    WifiOff,
    ShieldCheck,
    Search,
    Plus,
    Info,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Eye,
    X,
    AlertCircle,
    LoaderCircle
} from "lucide-react";

import {
    getCentreStats,
    getCentres,
    getCentre
} from "../services/api";

import "../styles/ExamCentres.css";

const PAGE_SIZE = 20;

export default function ExamCentres() {

    // ==========================================
    // STATE MANAGEMENT
    // ==========================================

    const [stats, setStats] = useState(null);

    const [centres, setCentres] = useState([]);

    const [search, setSearch] = useState("");

    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [location, setLocation] = useState("");

    const [isActive, setIsActive] = useState("");

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(0);

    const [totalCentres, setTotalCentres] = useState(0);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [statsError, setStatsError] = useState("");

    const [detailError, setDetailError] = useState("");

    const [selectedCentre, setSelectedCentre] = useState(null);

    const [detailLoading, setDetailLoading] = useState(false);

    const [refreshVersion, setRefreshVersion] = useState(0);


    // ==========================================
    // LOAD CENTRE STATISTICS
    // ==========================================

    useEffect(() => {

        let active = true;

        async function loadStatistics() {

            try {

                setStatsError("");

                const response = await getCentreStats();

                if (active) {

                    setStats(response.statistics);

                }

            } catch (error) {

                if (active) {

                    setStats(null);

                    setStatsError(
                        error.message ||
                        "Unable to load centre statistics."
                    );

                }

            }

        }

        loadStatistics();

        return () => {

            active = false;

        };

    }, [refreshVersion]);


    // ==========================================
    // SEARCH DEBOUNCE
    // ==========================================

    useEffect(() => {

        const timer = setTimeout(() => {

            setDebouncedSearch(search);

            setPage(1);

        }, 300);

        return () => clearTimeout(timer);

    }, [search]);


    // ==========================================
    // LOAD CENTRE DIRECTORY
    // ==========================================

    useEffect(() => {

        let active = true;

        async function loadCentres() {

            setLoading(true);

            setError("");

            try {

                const response = await getCentres({

                    search: debouncedSearch,

                    location,

                    isActive,

                    page,

                    limit: PAGE_SIZE

                });

                if (!active) return;

                setCentres(response.centres);

                setTotalCentres(response.total_centres);

                setTotalPages(response.total_pages);

            } catch (error) {

                if (!active) return;

                setCentres([]);

                setTotalCentres(0);

                setTotalPages(0);

                setError(
                    error.message ||
                    "Unable to retrieve examination centres."
                );

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        loadCentres();

        return () => {

            active = false;

        };

    }, [
        debouncedSearch,
        location,
        isActive,
        page,
        refreshVersion
    ]);


    // ==========================================
    // VIEW INDIVIDUAL CENTRE
    // ==========================================

    async function viewCentre(centreId) {

        setDetailLoading(true);

        setDetailError("");

        setSelectedCentre(null);

        try {

            const response = await getCentre(centreId);

            setSelectedCentre(response.centre);

        } catch (error) {

            setDetailError(
                error.message ||
                "Unable to retrieve centre details."
            );

        } finally {

            setDetailLoading(false);

        }

    }


    // ==========================================
    // REFRESH CENTRE DIRECTORY
    // ==========================================

    function refreshCentres() {

        setLoading(true);

        setRefreshVersion(
            previous => previous + 1
        );

    }


    // ==========================================
    // DASHBOARD STATISTICS
    // ==========================================

    const statistics = [

        {
            title: "Examination Centres",
            value: stats?.total_centres ?? "—",
            description: "Registered in database",
            icon: Building2
        },

        {
            title: "Active Centres",
            value: stats?.active_centres ?? "—",
            description: "Enabled examination centres",
            icon: ShieldCheck
        },

        {
            title: "Inactive Centres",
            value: stats?.inactive_centres ?? "—",
            description: "Disabled examination centres",
            icon: Building2
        },

        {
            title: "Verified Centres",
            value: "—",
            description: "Security integration pending",
            icon: ShieldCheck
        }

    ];


    // ==========================================
    // USER INTERFACE
    // ==========================================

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
                    title="Manual registration is not implemented"
                >
                    <Plus size={19} />
                    Register Centre
                </button>

            </div>


            {/* SYSTEM NOTICE */}

            <div className="dashboard-notice">

                <Info size={19} />

                <p>
                    Centre records are retrieved from the
                    authenticated backend. Paper assignment,
                    device verification and live connectivity
                    monitoring are pending integration.
                </p>

            </div>


            {statsError && (

                <div className="dashboard-notice">

                    <AlertCircle size={19} />

                    <p>{statsError}</p>

                </div>

            )}


            {/* STATISTICS */}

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

                            <span>{stat.description}</span>

                        </article>

                    );

                })}

            </div>


            {/* CONNECTIVITY AND SECURITY */}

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

                        <WifiOff size={15} />

                        {" "}Planning scenario, not live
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
                            verified by the security module.
                        </p>

                    </div>

                </section>

            </div>


            {/* CENTRE DIRECTORY */}

            <section className="question-repository">

                <div className="repository-heading">

                    <h3>Centre Directory</h3>

                    <p>
                        Registered examination centres
                        retrieved from the database.
                    </p>

                </div>


                {/* SEARCH AND FILTERS */}

                <div className="question-filters">

                    <div className="question-search">

                        <Search size={19} />

                        <input

                            type="search"

                            placeholder="Search examination centres..."

                            aria-label="Search examination centres"

                            value={search}

                            onChange={(event) => {

                                setSearch(event.target.value);

                            }}

                        />

                    </div>


                    <select

                        aria-label="Centre status filter"

                        value={isActive}

                        onChange={(event) => {

                            setIsActive(event.target.value);

                            setPage(1);

                        }}

                    >

                        <option value="">
                            All Centre Statuses
                        </option>

                        <option value="true">
                            Active
                        </option>

                        <option value="false">
                            Inactive
                        </option>

                    </select>


                    <select

                        aria-label="Location filter"

                        value={location}

                        onChange={(event) => {

                            setLocation(event.target.value);

                            setPage(1);

                        }}

                    >

                        <option value="">
                            All Locations
                        </option>

                        {Array.from(
                            { length: 10 },
                            (_, index) => index + 1
                        ).map((zone) => (

                            <option

                                key={zone}

                                value={`Demo Zone ${zone}`}

                            >

                                Demo Zone {zone}

                            </option>

                        ))}

                    </select>


                    <button

                        type="button"

                        className="secondary-generation-button"

                        onClick={refreshCentres}

                        disabled={loading}

                    >

                        <RefreshCw size={17} />

                        Refresh

                    </button>

                </div>


                {/* CENTRE DETAILS */}

                {detailError && (

                    <div className="dashboard-notice">

                        <AlertCircle size={19} />

                        <p>{detailError}</p>

                    </div>

                )}


                {detailLoading && (

                    <div className="dashboard-notice">

                        <LoaderCircle
                            size={19}
                            className="generation-spinner"
                        />

                        <p>Retrieving centre details...</p>

                    </div>

                )}


                {selectedCentre && (

                    <section className="dashboard-panel">

                        <div className="panel-heading">

                            <Building2 size={22} />

                            <h3>Centre Details</h3>

                            <button

                                type="button"

                                className="secondary-generation-button"

                                aria-label="Close centre details"

                                onClick={() => {

                                    setSelectedCentre(null);

                                }}

                            >

                                <X size={18} />

                                Close

                            </button>

                        </div>

                        <div className="generation-constraints">

                            <div className="constraint-row">

                                <span>Centre ID</span>

                                <strong>
                                    {selectedCentre.centre_id}
                                </strong>

                            </div>

                            <div className="constraint-row">

                                <span>Centre Name</span>

                                <strong>
                                    {selectedCentre.centre_name}
                                </strong>

                            </div>

                            <div className="constraint-row">

                                <span>Location</span>

                                <strong>
                                    {selectedCentre.location}
                                </strong>

                            </div>

                            <div className="constraint-row">

                                <span>Registration Status</span>

                                <strong>

                                    {selectedCentre.is_active
                                        ? "Active"
                                        : "Inactive"}

                                </strong>

                            </div>

                            <div className="constraint-row">

                                <span>Device Verification</span>

                                <strong>Pending</strong>

                            </div>

                            <div className="constraint-row">

                                <span>Paper Assignment</span>

                                <strong>
                                    Not available in this API
                                </strong>

                            </div>

                        </div>

                    </section>

                )}


                {/* CENTRE TABLE */}

                <div className="question-table-wrapper">

                    <table className="question-table">

                        <thead>

                            <tr>

                                <th>Centre ID</th>

                                <th>Centre Name</th>

                                <th>Location</th>

                                <th>Status</th>

                                <th>Verification</th>

                                <th>Action</th>

                            </tr>

                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>

                                    <td colSpan={6}>

                                        <div className="question-empty">

                                            <LoaderCircle
                                                size={38}
                                                className="generation-spinner"
                                            />

                                            <h4>
                                                Loading examination centres
                                            </h4>

                                            <p>
                                                Retrieving database records...
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : error ? (

                                <tr>

                                    <td colSpan={6}>

                                        <div className="question-empty">

                                            <AlertCircle size={38} />

                                            <h4>Unable to load centres</h4>

                                            <p>{error}</p>

                                            <button

                                                type="button"

                                                className="secondary-generation-button"

                                                onClick={refreshCentres}

                                            >

                                                <RefreshCw size={17} />

                                                Retry

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ) : centres.length === 0 ? (

                                <tr>

                                    <td colSpan={6}>

                                        <div className="question-empty">

                                            <Building2 size={42} />

                                            <h4>No centres found</h4>

                                            <p>
                                                Try changing the search
                                                or selected filters.
                                            </p>

                                        </div>

                                    </td>

                                </tr>

                            ) : (

                                centres.map((centre) => (

                                    <tr key={centre.centre_id}>

                                        <td>

                                            <strong>
                                                {centre.centre_id}
                                            </strong>

                                        </td>

                                        <td>
                                            {centre.centre_name}
                                        </td>

                                        <td>
                                            {centre.location}
                                        </td>

                                        <td>

                                            <span

                                                className={
                                                    centre.is_active
                                                        ? "generation-status status-passed"
                                                        : "generation-status status-pending"
                                                }

                                            >

                                                {centre.is_active
                                                    ? "Active"
                                                    : "Inactive"}

                                            </span>

                                        </td>

                                        <td>

                                            <span className="generation-status status-pending">

                                                Pending

                                            </span>

                                        </td>

                                        <td>

                                            <button

                                                type="button"

                                                className="secondary-generation-button"

                                                disabled={detailLoading}

                                                onClick={() => {

                                                    viewCentre(
                                                        centre.centre_id
                                                    );

                                                }}

                                            >

                                                <Eye size={16} />

                                                View

                                            </button>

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
                            ? "Loading records..."
                            : totalCentres === 0
                                ? "0 examination centres"
                                : `Showing ${
                                    (page - 1) * PAGE_SIZE + 1
                                }–${
                                    Math.min(
                                        page * PAGE_SIZE,
                                        totalCentres
                                    )
                                } of ${totalCentres} centres`
                        }

                    </span>

                    <div className="batch-pagination">

                        <button

                            type="button"

                            className="secondary-generation-button"

                            disabled={page <= 1 || loading}

                            onClick={() => {

                                setPage(previous => previous - 1);

                            }}

                        >

                            <ChevronLeft size={17} />

                            Previous

                        </button>

                        <span>

                            Page {page} of {Math.max(totalPages, 1)}

                        </span>

                        <button

                            type="button"

                            className="secondary-generation-button"

                            disabled={
                                page >= totalPages || loading
                            }

                            onClick={() => {

                                setPage(previous => previous + 1);

                            }}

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