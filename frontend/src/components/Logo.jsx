
export default function Logo({ light = false }) {
    const textColor = light ? "#FFFFFF" : "#102A43";

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "12px"
            }}
        >
            <svg
                width="48"
                height="54"
                viewBox="0 0 64 72"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M32 3 L59 13 V34 C59 49 47 61 32 69 C17 61 5 49 5 34 V13 Z"
                    stroke="#C5A059"
                    strokeWidth="3"
                />

                <path
                    d="M20 18 H36 L44 26 V49 H20 Z M36 18 V26 H44 M26 33 H38 M26 40 H38"
                    stroke={textColor}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />
            </svg>

            <div>
                <div
                    style={{
                        fontSize: "23px",
                        fontWeight: 800,
                        letterSpacing: "1px",
                        color: textColor
                    }}
                >
                    GHOST{" "}
                    <span style={{ color: "#C5A059" }}>
                        PAPER
                    </span>
                </div>

                <div
                    style={{
                        fontSize: "9px",
                        fontWeight: 600,
                        letterSpacing: "1.2px",
                        color: light ? "#BCCCDC" : "#62788A"
                    }}
                >
                    SECURE EXAMINATION ECOSYSTEM
                </div>
            </div>
        </div>
    );
}
