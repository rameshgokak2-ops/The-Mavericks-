const API_BASE_URL = "/api-backend";

// ==========================================
// COMMON API REQUEST
// ==========================================

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,

            credentials: "include",

            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                ...options.headers
            }
        }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            typeof data?.detail === "string"
                ? data.detail
                : `API request failed: ${response.status}`
        );
    }

    if (!data) {
        throw new Error("Invalid backend response");
    }

    return data;
}


// ==========================================
// BACKEND HEALTH CHECK
// ==========================================

export async function checkBackendHealth() {
    try {
        const data = await apiRequest("/health");

        return {
            connected: data.status === "healthy",
            status: data.status,
            service: data.service
        };

    } catch (error) {
        return {
            connected: false,
            status: "unavailable",
            message: error.message
        };
    }
}


// ==========================================
// USER LOGIN
// ==========================================

export async function loginUser(credentials) {
    return apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials)
    });
}


// ==========================================
// SESSION VERIFICATION
// ==========================================

export async function getCurrentUser() {
    return apiRequest("/api/auth/me", {
        method: "GET"
    });
}


// ==========================================
// USER LOGOUT
// ==========================================

export async function logoutUser() {
    return apiRequest("/api/auth/logout", {
        method: "POST"
    });
}


// ==========================================
// QUESTION BANK STATISTICS
// ==========================================

export async function getQuestionStats() {
    return apiRequest("/api/questions/stats", {
        method: "GET"
    });
}


// ==========================================
// QUESTION BANK SEARCH AND FILTERING
// ==========================================

export async function getQuestions({
    search = "",
    topic = "",
    difficulty = "",
    page = 1,
    limit = 20
} = {}) {

    const params = new URLSearchParams();

    if (search.trim()) {
        params.set("search", search.trim());
    }

    if (topic !== "" && topic != null) {
        params.set("topic", String(topic));
    }

    if (difficulty !== "" && difficulty != null) {
        params.set("difficulty", String(difficulty));
    }

    params.set("page", String(page));
    params.set("limit", String(limit));

    return apiRequest(
        `/api/questions/?${params.toString()}`,
        {
            method: "GET"
        }
    );
}// ==========================================
// GENERATE EXAMINATION PAPER
// ==========================================

export async function generateExamPaper() {

    return apiRequest("/api/papers/generate", {
        method: "POST"
    });

}// ==========================================
// GENERATE 500 DISTINCT EXAMINATION PAPERS
// ==========================================

export async function generateExamBatch() {

    return apiRequest("/api/papers/generate-batch", {
        method: "POST"
    });

}// ==========================================
// BATCH HISTORY AND RETRIEVAL
// ==========================================

export async function getSavedBatches({
    page = 1,
    limit = 20
} = {}) {

    const params = new URLSearchParams();

    params.set("page", String(page));

    params.set("limit", String(limit));

    return apiRequest(
        `/api/batches?${params.toString()}`,
        {
            method: "GET"
        }
    );
}


// ==========================================
// RETRIEVE SAVED EXAMINATION BATCH
// ==========================================

export async function getSavedBatch(batchId) {

    if (!batchId || !batchId.trim()) {

        throw new Error("Batch ID is required.");

    }

    return apiRequest(
        `/api/batches/${encodeURIComponent(batchId.trim())}`,
        {
            method: "GET"
        }
    );
}
// ==========================================
// EXAMINATION CENTRE MANAGEMENT
// ==========================================

export async function getCentreStats() {
    return apiRequest("/api/centres/stats", {
        method: "GET",
    });
}


export async function getCentres({
    search = "",
    location = "",
    isActive = "",
    page = 1,
    limit = 20,
} = {}) {

    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("limit", String(limit));

    if (search.trim()) {
        params.set("search", search.trim());
    }

    if (location.trim()) {
        params.set("location", location.trim());
    }

    if (isActive !== "" && isActive != null) {
        params.set("is_active", String(isActive));
    }

    return apiRequest(
        `/api/centres?${params.toString()}`,
        {
            method: "GET",
        }
    );
}


export async function getCentre(centreId) {

    return apiRequest(
        `/api/centres/${encodeURIComponent(centreId)}`,
        {
            method: "GET",
        }
    );
}// ==========================================
// AUTOMATIC PAPER ASSIGNMENT
// ==========================================

export async function assignBatchToCentres(batchId) {

    if (!batchId || !batchId.trim()) {

        throw new Error("Batch ID is required.");

    }

    return apiRequest(
        `/api/assignments/${encodeURIComponent(batchId.trim())}/assign`,
        {
            method: "POST",
        }
    );

}


// ==========================================
// RETRIEVE SAVED PAPER ASSIGNMENTS
// ==========================================

export async function getBatchAssignments(batchId) {

    if (!batchId || !batchId.trim()) {

        throw new Error("Batch ID is required.");

    }

    return apiRequest(
        `/api/assignments/${encodeURIComponent(batchId.trim())}`,
        {
            method: "GET",
        }
    );

}// ==========================================
// RECEIVER DASHBOARD
// ==========================================

export async function getReceiverDashboard() {

    return apiRequest(
        "/api/receiver/dashboard",
        {
            method: "GET",
        }
    );

}// ==========================================
// LIVE SENDER DASHBOARD
// ==========================================

export async function getSenderDashboard() {

    return apiRequest("/api/dashboard/sender", {

        method: "GET"

    });

}// ==========================================
// AUDIT LOGS API
// ==========================================

export async function getAuditStats() {

    return apiRequest("/api/audit/stats");

}


export async function getAuditLogs({

    search = "",
    action = "",
    status = "",
    role = "",
    page = 1,
    limit = 20

} = {}) {

    const params = new URLSearchParams();

    if (search) params.set("search", search);

    if (action) params.set("action", action);

    if (status) params.set("status", status);

    if (role) params.set("role", role);

    params.set("page", String(page));

    params.set("limit", String(limit));

    return apiRequest(
        `/api/audit/logs?${params.toString()}`
    );

}