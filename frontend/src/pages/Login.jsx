import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";

import {
    LockKeyhole,
    ShieldCheck,
    Eye,
    EyeOff,
    ScanSearch,
    ArrowRight,
    UserRound,
    LoaderCircle
} from "lucide-react";

import Logo from "../components/Logo";
import useAuth from "../utils/useAuth";

import "../styles/Login.css";

export default function Login() {

    const navigate = useNavigate();

    const {
        login,
        loading,
        error,
        isAuthenticated,
        clearError
    } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Redirect authenticated users

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    // Handle secure login

    async function handleLogin(event) {

        event.preventDefault();

        if (loading) return;

        const result = await login({
            username: username.trim(),
            password
        });

        if (result.success) {

            setPassword("");

            navigate("/dashboard", {
                replace: true
            });

        }
    }

    return (
        <main className="login-page">

            {/* Brand Panel */}

            <section className="login-brand-panel">

                <Logo light />

                <div className="login-brand-content">

                    <span className="brand-eyebrow">
                        SECURE EXAMINATION ECOSYSTEM
                    </span>

                    <h1>
                        Protecting the integrity of
                        every examination.
                    </h1>

                    <p>
                        A secure, resilient and traceable
                        examination management platform.
                    </p>

                    <div className="brand-features">

                        <div>
                            <ShieldCheck size={22} />
                            Controlled access
                        </div>

                        <div>
                            <LockKeyhole size={22} />
                            Secure paper release
                        </div>

                        <div>
                            <ScanSearch size={22} />
                            Intelligent leak attribution
                        </div>

                    </div>

                </div>

                <footer className="brand-footer">
                    © 2026 GHOST PAPER | THE MAVERICKS
                </footer>

            </section>

            {/* Login Form Panel */}

            <section className="login-form-panel">

                <div className="login-form-container">

                    <div className="login-icon">
                        <LockKeyhole size={28} />
                    </div>

                    <h2>Secure Sign In</h2>

                    <p className="login-subtitle">
                        Access your authorized examination
                        workspace.
                    </p>

                    <form
                        onSubmit={handleLogin}
                        aria-busy={loading}
                    >

                        {/* Username */}

                        <div className="form-group">

                            <label htmlFor="username">
                                Username
                            </label>

                            <div className="input-wrapper">

                                <UserRound size={19} />

                                <input
                                    id="username"
                                    type="text"
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                        clearError();
                                    }}
                                    autoComplete="username"
                                    disabled={loading}
                                    required
                                />

                            </div>

                        </div>

                        {/* Password */}

                        <div className="form-group">

                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="input-wrapper">

                                <LockKeyhole size={19} />

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        clearError();
                                    }}
                                    autoComplete="current-password"
                                    disabled={loading}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                    disabled={loading}
                                >

                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }

                                </button>

                            </div>

                        </div>

                        {/* Authentication Error */}

                        {error && (
                            <p
                                className="login-message"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}

                        {/* Login Button */}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >

                            {loading ? (
                                <>
                                    Verifying Credentials
                                    <LoaderCircle size={19} />
                                </>
                            ) : (
                                <>
                                    Sign In Securely
                                    <ArrowRight size={19} />
                                </>
                            )}

                        </button>

                    </form>

                    {/* Security Notice */}

                    <div className="login-security-note">

                        <ShieldCheck size={20} />

                        <span>
                            Authorized personnel only
                        </span>

                    </div>

                </div>

            </section>

        </main>
    );
}