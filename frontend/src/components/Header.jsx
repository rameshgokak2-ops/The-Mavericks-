
import {
    UserRound,
    Menu,
    Circle
} from "lucide-react";

export default function Header({
    title = "Examination Dashboard",
    section = "Administration",
    user = null,
    connectionStatus = "unknown",
    onMenuClick
}) {
    const statusLabels = {
        online: "Backend connected",
        offline: "Backend unavailable",
        unknown: "Not connected"
    };

    return (
        <header className="dashboard-header">

            <div className="header-left">

                <button
                    type="button"
                    className="mobile-menu-button"
                    aria-label="Toggle navigation"
                    onClick={onMenuClick}
                    disabled={!onMenuClick}
                >
                    <Menu size={24} />
                </button>

                <div className="header-page-info">

                    <p className="header-breadcrumb">
                        {section} / {title}
                    </p>

                    <h1>{title}</h1>

                </div>

            </div>

            <div className="header-right">

                <div
                    className={`connection-status ${connectionStatus}`}
                    role="status"
                >
                    <Circle
                        size={10}
                        fill="currentColor"
                    />

                    <span>
                        {statusLabels[connectionStatus]
                            || statusLabels.unknown}
                    </span>

                </div>

                <div className="header-divider" />

                <div className="header-profile">

                    <div className="profile-avatar">
                        <UserRound size={22} />
                    </div>

                    <div className="profile-details">

                        <strong>
                            {user?.username || "Guest"}
                        </strong>

                        <span>
                            {user?.role || "Not authenticated"}
                        </span>

                    </div>

                </div>

            </div>

        </header>
    );
}
