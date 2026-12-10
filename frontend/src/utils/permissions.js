export const ROLES = Object.freeze({
    SENDER: "sender",
    RECEIVER: "receiver",
    TRUSTEE: "trustee"
});

export const ROLE_LABELS = Object.freeze({
    [ROLES.SENDER]: "Examination Authority",
    [ROLES.RECEIVER]: "Examination Centre",
    [ROLES.TRUSTEE]: "Independent Trustee"
});

const ROLE_PERMISSIONS = Object.freeze({

    // Sender permissions

    [ROLES.SENDER]: Object.freeze([
        "/dashboard",
        "/questions",
        "/papers",
        "/centres",
        "/device-security",
        "/distribution",
        "/integrity",
        "/leaks",
        "/audit"
    ]),

    // Receiver permissions

    [ROLES.RECEIVER]: Object.freeze([
        "/dashboard",
        "/device-security",
        "/distribution",
        "/release",
        "/offline",
        "/integrity"
    ]),

    // Trustee permissions

    [ROLES.TRUSTEE]: Object.freeze([
        "/dashboard",
        "/device-security",
        "/trustees",
        "/audit"
    ])
});

// Validate role

export function isValidRole(role) {
    return Object.values(ROLES).includes(role);
}

// Get allowed pages for a role

export function getAllowedPaths(role) {
    if (!isValidRole(role)) {
        return [];
    }

    return [...ROLE_PERMISSIONS[role]];
}

// Check page access

export function hasPermission(role, path) {
    return getAllowedPaths(role).includes(path);
}

// Get role display name

export function getRoleLabel(role) {
    if (!isValidRole(role)) {
        return "Not authenticated";
    }

    return ROLE_LABELS[role];
}