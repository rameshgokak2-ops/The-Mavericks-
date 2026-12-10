import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    Database,
    FileText,
    Building2,
    Laptop,
    Network,
    Users,
    LockKeyhole,
    WifiOff,
    ShieldCheck,
    ScanSearch,
    History,
    LogOut
} from "lucide-react";

import Logo from "./Logo";

const navigation = [
    {
        title: "OVERVIEW",
        items: [
            {
                name: "Dashboard",
                path: "/dashboard",
                icon: LayoutDashboard
            }
        ]
    },
    {
        title: "EXAMINATION MANAGEMENT",
        items: [
            {
                name: "Question Bank",
                path: "/questions",
                icon: Database
            },
            {
                name: "Paper Generation",
                path: "/papers",
                icon: FileText
            },
            {
                name: "Exam Centres",
                path: "/centres",
                icon: Building2
            }
        ]
    },
    {
        title: "SECURITY & ACCESS",
        items: [
            {
                name: "Device-Bound Security",
                path: "/device-security",
                icon: Laptop
            },
            {
                name: "Secure Distribution",
                path: "/distribution",
                icon: Network
            },
            {
                name: "Trustee Authorization",
                path: "/trustees",
                icon: Users
            },
            {
                name: "Secure Release",
                path: "/release",
                icon: LockKeyhole
            },
            {
                name: "Offline Retrieval",
                path: "/offline",
                icon: WifiOff
            },
            {
                name: "Integrity Verification",
                path: "/integrity",
                icon: ShieldCheck
            }
        ]
    },
    {
        title: "INVESTIGATION",
        items: [
            {
                name: "Leak Intelligence",
                path: "/leaks",
                icon: ScanSearch
            },
            {
                name: "Audit Logs",
                path: "/audit",
                icon: History
            }
        ]
    }
];

export default function Sidebar({
    onLogout,
    allowedPaths = []
}) {
    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <Logo light />
            </div>

            <nav
                className="sidebar-navigation"
                aria-label="Main navigation"
            >
                {navigation.map((group) => {
                    const items = group.items.filter(
                        (item) =>
                            allowedPaths.includes(item.path)
                    );

                    if (items.length === 0) return null;

                    return (
                        <div
                            className="navigation-group"
                            key={group.title}
                        >
                            <p className="navigation-title">
                                {group.title}
                            </p>

                            {items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        className={({ isActive }) =>
                                            `navigation-link ${
                                                isActive ? "active" : ""
                                            }`
                                        }
                                    >
                                        <Icon size={19} />

                                        <span>
                                            {item.name}
                                        </span>

                                    </NavLink>
                                );
                            })}
                        </div>
                    );
                })}
            </nav>

            <div className="sidebar-footer">

                <button
                    type="button"
                    className="logout-button"
                    onClick={onLogout}
                    disabled={!onLogout}
                >
                    <LogOut size={19} />
                    <span>Sign Out</span>
                </button>

                <p>
                    GHOST PAPER · THE MAVERICKS
                </p>

            </div>

        </aside>
    );
}