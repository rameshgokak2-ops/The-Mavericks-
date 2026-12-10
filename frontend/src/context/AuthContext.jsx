import {
    createContext,
    useState,
    useEffect,
    useCallback,
    useMemo
} from "react";

import {
    isValidRole,
    getAllowedPaths,
    getRoleLabel
} from "../utils/permissions";

import {
    loginUser,
    getCurrentUser,
    logoutUser
} from "../services/api";


const AuthContext = createContext(null);


// ==========================================
// FETCH AUTHENTICATED USER
// ==========================================

async function fetchSessionUser() {

    const data = await getCurrentUser();

    if (
        data.status === "success" &&
        isValidRole(data.user?.role)
    ) {
        return data.user;
    }

    return null;

}


// ==========================================
// AUTHENTICATION PROVIDER
// ==========================================

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    const isAuthenticated = Boolean(
        user && isValidRole(user.role)
    );


    // ==========================================
    // ROLE PERMISSIONS
    // ==========================================

    const allowedPaths = useMemo(() => {

        if (!isAuthenticated) {
            return [];
        }

        return getAllowedPaths(user.role);

    }, [user, isAuthenticated]);


    const roleLabel = useMemo(() => {

        return getRoleLabel(user?.role);

    }, [user]);


    // ==========================================
    // CHECK SESSION ON PAGE LOAD
    // ==========================================

    useEffect(() => {

        let active = true;

        async function initializeSession() {

            try {

                const sessionUser =
                    await fetchSessionUser();

                if (active) {
                    setUser(sessionUser);
                }

            } catch {

                if (active) {
                    setUser(null);
                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        }

        initializeSession();

        return () => {
            active = false;
        };

    }, []);


    // ==========================================
    // MANUAL SESSION VERIFICATION
    // ==========================================

    const verifySession = useCallback(async () => {

        setLoading(true);

        try {

            const sessionUser =
                await fetchSessionUser();

            setUser(sessionUser);

            return Boolean(sessionUser);

        } catch {

            setUser(null);

            return false;

        } finally {

            setLoading(false);

        }

    }, []);


    // ==========================================
    // LOGIN
    // ==========================================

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

            const data = await loginUser({

                username: credentials.username.trim(),

                password: credentials.password

            });

            if (
                data.status !== "success" ||
                !isValidRole(data.user?.role)
            ) {

                throw new Error(
                    "Invalid authentication response."
                );

            }

            setUser(data.user);

            return {
                success: true,
                user: data.user
            };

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


    // ==========================================
    // LOGOUT
    // ==========================================

    const logout = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            await logoutUser();

            setUser(null);

            return {
                success: true
            };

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


    // ==========================================
    // CLEAR ERROR
    // ==========================================

    const clearError = useCallback(() => {

        setError("");

    }, []);


    // ==========================================
    // AUTHENTICATION CONTEXT
    // ==========================================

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
