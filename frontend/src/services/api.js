const API_BASE_URL = "/api-backend";

// ==========================================
// GHOST PAPER API SERVICE
// ==========================================

async function apiRequest(endpoint, options = {}) {

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers: {
                    Accept: "application/json",
                    ...options.headers
                }
            }
        );

        if (!response.ok) {
            throw new Error(
                `API request failed: ${response.status}`
            );
        }

        return await response.json();

    } catch (error) {

        throw new Error(
            error.message || "Backend connection failed",
            { cause: error }
        );

    }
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