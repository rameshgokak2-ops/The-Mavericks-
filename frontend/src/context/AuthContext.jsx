import {
    createContext,
    useState,
    useCallback,
    useMemo
} from "react";

import {
    isValidRole,
    getAllowedPaths,
    getRoleLabel
} from "../utils/permissions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const isAuthenticated = Boolean(
        user && isValidRole(user.role)
    );

    const allowedPaths = useMemo(() => {
        if (!isAuthenticated) {
            return [];
        }

        return getAllowedPaths(user.role);
    }, [user, isAuthenticated]);

    const roleLabel = useMemo(() => {
        return getRoleLabel(user?.role);
    }, [user]);

    // Login service

    const login = useCallback(async (credentials) => {

        setLoading(true);
        setError("");
        setUser(null);

        try {

            if (
                !credentials?.username?.trim() ||
                !credentials?.password
            ) {
                throw new Error(
                    "Username and password are required."
                );
            }

            // Real authentication API will be connected here.

            throw new Error(
                "Authentication service is not connected yet."
            );

        } catch (err) {

            setError(err.message);

            return {
                success: false,
                message: err.message
            };

        } finally {

            setLoading(false);

        }

    }, []);

    // Clear local authentication state

    const logout = useCallback(() => {

        setUser(null);
        setError("");
        setLoading(false);

    }, []);

    // Backend session verification

    const verifySession = useCallback(async () => {

        setLoading(true);

        try {

            // Backend session verification pending.

            setUser(null);

            return false;

        } finally {

            setLoading(false);

        }

    }, []);

    // Clear authentication error

    const clearError = useCallback(() => {
        setError("");
    }, []);

    const value = useMemo(() => ({
        user,
        loading,
        error,
        isAuthenticated,
        allowedPaths,
        roleLabel,
        login,
        logout,
        verifySession,
        clearError
    }), [
        user,
        loading,
        error,
        isAuthenticated,
        allowedPaths,
        roleLabel,
        login,
        logout,
        verifySession,
        clearError
    ]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthContext;