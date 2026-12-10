
// ==========================================
// GHOST PAPER - MAIN JAVASCRIPT
// ==========================================


// ==========================================
// SYSTEM OUTPUT
// ==========================================

function showOutput(data) {
    const output = document.getElementById("output");

    if (!output) return;

    if (typeof data === "string") {
        output.textContent = data;
    } else {
        output.textContent = JSON.stringify(data, null, 4);
    }
}


// ==========================================
// FACE VERIFICATION STATUS
// ==========================================

let faceVerified = false;


// ==========================================
// API REQUEST FUNCTION
// ==========================================

async function apiRequest(url, method = "POST", data = {}) {
    try {
        const options = {
            method: method,
            headers: {},
            credentials: "same-origin",
            cache: "no-store"
        };

        if (method !== "GET") {
            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);

        let result;

        try {
            result = await response.json();
        } catch {
            throw new Error("Server returned an invalid response.");
        }

        if (!response.ok) {
            const error = new Error(
                result.message || "Request failed."
            );

            error.status = response.status;
            error.result = result;

            throw error;
        }

        return result;

    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}


// ==========================================
// DEVICE MANAGEMENT
// ==========================================


// REGISTER DEVICE

async function registerDevice() {
    const deviceId = document.getElementById("deviceId").value.trim();
    const deviceName = document.getElementById("deviceName").value.trim();
    const deviceType = document.getElementById("deviceType").value.trim();

    if (!deviceId || !deviceName || !deviceType) {
        showOutput("Please enter Device ID, Device Name and Device Type.");
        return;
    }

    try {
        showOutput("Registering device...");

        const result = await apiRequest("/api/register", "POST", {
            device_id: deviceId,
            device_name: deviceName,
            device_type: deviceType
        });

        showOutput(result);

        if (result.success) {
            document.getElementById("deviceId").value = "";
            document.getElementById("deviceName").value = "";
            document.getElementById("deviceType").value = "";

            loadDevices();
        }

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// LOAD REGISTERED DEVICES

async function loadDevices() {
    try {
        const result = await apiRequest("/api/devices", "GET");

        const deviceList = document.getElementById("deviceList");

        if (!deviceList) return;

        deviceList.innerHTML = "";

        const devices = result.devices || result.registered_devices || [];

        if (!devices.length) {
            deviceList.textContent = "No registered devices found.";
            return;
        }

        const table = document.createElement("table");
        const header = document.createElement("tr");

        ["Device ID", "Device Name", "Device Type", "Status"].forEach(name => {
            const th = document.createElement("th");
            th.textContent = name;
            header.appendChild(th);
        });

        table.appendChild(header);

        devices.forEach(device => {
            const tr = document.createElement("tr");

            const status = device.is_primary
                ? "Primary"
                : (device.authorized ? "Authorized" : "Unauthorized");

            [
                device.device_id || device.id || "",
                device.device_name || device.name || "",
                device.device_type || device.type || "",
                device.status || status
            ].forEach(value => {
                const td = document.createElement("td");
                td.textContent = String(value);
                tr.appendChild(td);
            });

            table.appendChild(tr);
        });

        deviceList.appendChild(table);

    } catch (error) {
        console.error("Device loading error:", error);
    }
}


// SET PRIMARY DEVICE

async function setPrimaryDevice() {
    const deviceId = document.getElementById("primaryDeviceId").value.trim();

    if (!deviceId) {
        showOutput("Please enter the Primary Device ID.");
        return;
    }

    try {
        const result = await apiRequest("/api/set-primary", "POST", {
            device_id: deviceId
        });

        showOutput(result);
        loadDevices();

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// ==========================================
// DEVICE RECOVERY
// ==========================================

async function requestRecovery() {
    const primaryId = prompt("Enter old Primary Device ID:");

    if (!primaryId) return;

    const backupId = prompt("Enter Backup Device ID:");

    if (!backupId) return;

    const trusteeApprovals = prompt(
        "Enter at least 3 Trustee IDs (example T1,T2,T3):"
    );

    if (!trusteeApprovals) return;

    try {
        const result = await apiRequest("/api/recovery", "POST", {
            primary_id: primaryId.trim(),
            backup_id: backupId.trim(),
            trustee_approvals: trusteeApprovals
        });

        showOutput(result);
        loadDevices();

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// ==========================================
// FACE REGISTRATION
// ==========================================

async function registerFace() {
    faceVerified = false;

    try {
        showOutput(
            "Starting face registration. Please follow the camera instructions."
        );

        const result = await apiRequest(
            "/api/face-register",
            "POST",
            {}
        );

        showOutput(result);

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// ==========================================
// FACE VERIFICATION
// ==========================================

async function verifyFace() {
    faceVerified = false;

    try {
        showOutput(
            "Starting face verification. Please look at the camera."
        );

        const result = await apiRequest(
            "/api/face-verify",
            "POST",
            {}
        );

        if (result.verified === true) {
            faceVerified = true;

            showOutput({
                success: true,
                verified: true,
                message: "ACCESS GRANTED - Face verified successfully."
            });

            alert(
                "Face verified successfully. You can now generate the question paper."
            );

        } else {
            faceVerified = false;
            showOutput(result);

            alert(
                "ACCESS DENIED - Correct face verification is required."
            );
        }

    } catch (error) {
        faceVerified = false;

        showOutput(error.result || error.message);

        alert(
            "ACCESS DENIED - Face verification failed."
        );
    }
}


// ==========================================
// QUESTION BANK VALIDATION
// ==========================================

async function validateQuestionBank() {
    try {
        showOutput("Validating question bank...");

        const result = await apiRequest(
            "/api/validate",
            "POST",
            {}
        );

        showOutput(result);

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// ==========================================
// QUESTION PAPER GENERATION
// ==========================================


// DISPLAY GENERATED PAPER

function displayGeneratedPaper(questions) {
    const paperResults = document.getElementById("paperResults");

    if (!paperResults) return;

    paperResults.innerHTML = "";

    if (!Array.isArray(questions) || questions.length === 0) {
        paperResults.textContent =
            "No questions were received from the server.";
        return;
    }

    const heading = document.createElement("h3");
    heading.textContent = "Generated Question Paper";

    const count = document.createElement("p");
    count.textContent = "Total Questions: " + questions.length;

    paperResults.appendChild(heading);
    paperResults.appendChild(count);

    const table = document.createElement("table");

    const headers = [
        "Question ID",
        "Topic",
        "Question",
        "Answer",
        "Difficulty",
        "Setter ID"
    ];

    const headerRow = document.createElement("tr");

    headers.forEach(header => {
        const th = document.createElement("th");
        th.textContent = header;
        headerRow.appendChild(th);
    });

    table.appendChild(headerRow);

    questions.forEach(question => {
        const row = document.createElement("tr");

        const values = [
            question.question_id,
            question.topic,
            question.question,
            question.answer,
            question.difficulty,
            question.setter_id
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value == null ? "" : String(value);
            row.appendChild(td);
        });

        table.appendChild(row);
    });

    paperResults.appendChild(table);
}


// GENERATE PAPER

async function generatePaper() {
    const paperResults = document.getElementById("paperResults");

    if (paperResults) {
        paperResults.textContent =
            "Checking face verification...";
    }

    try {
        const result = await apiRequest(
            "/api/generate",
            "POST",
            {}
        );

        if (result.success && Array.isArray(result.questions)) {
            displayGeneratedPaper(result.questions);

            showOutput({
                success: true,
                message: result.message,
                total_questions: result.total_questions
            });

        } else {
            if (paperResults) {
                paperResults.textContent =
                    "Paper generation was not completed.";
            }

            showOutput(result);
        }

    } catch (error) {
        if (paperResults) {
            paperResults.textContent =
                error.status === 403
                    ? "ACCESS DENIED - Verify your face before generating the paper."
                    : "Error generating question paper.";
        }

        showOutput(error.result || error.message);
    }
}


// ==========================================
// COMMON ACTION FUNCTION
// ==========================================

async function runAction(url) {
    const actionNames = {
        "/api/encrypt": "Encrypting question paper...",
        "/api/hash": "Generating SHA-256 hash...",
        "/api/verify": "Verifying paper integrity...",
        "/api/distribute": "Distributing question paper...",
        "/api/release": "Checking paper release..."
    };

    showOutput(actionNames[url] || "Processing request...");

    try {
        const result = await apiRequest(url, "POST", {});
        showOutput(result);

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// ==========================================
// PAPER ACCESS
// ==========================================

async function checkPaperAccess() {

    const deviceInput = document.getElementById("accessDeviceId");

    if (!deviceInput) {
        showOutput("Device ID field not found. Check index.html.");
        return;
    }

    const deviceId = deviceInput.value.trim();

    if (!deviceId) {
        showOutput("Please enter the Registered Device ID.");
        return;
    }

    try {
        showOutput("Checking paper access authorization...");

        const result = await apiRequest(
            "/api/access",
            "POST",
            {
                device_id: deviceId
            }
        );

        showOutput(result);

    } catch (error) {
        showOutput(error.result || error.message);
    }
}


// ==========================================
// TRUSTEE APPROVAL
// ==========================================

function setupTrusteeForm() {
    const form = document.getElementById("trusteeForm");

    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const trusteeInput = form.querySelector(
            '[name="trustee_ids"]'
        );

        if (!trusteeInput) {
            showOutput("Trustee ID field is missing.");
            return;
        }

        const trusteeIds = trusteeInput.value.trim();

        if (!trusteeIds) {
            showOutput("Please enter Trustee IDs.");
            return;
        }

        try {
            showOutput("Checking trustee approvals...");

            const result = await apiRequest(
                "/api/trustee",
                "POST",
                {
                    trustee_ids: trusteeIds
                }
            );

            showOutput(result);

        } catch (error) {
            showOutput(error.result || error.message);
        }
    });
}


// ==========================================
// OFFLINE PAPER RETRIEVAL
// ==========================================

function setupOfflineForm() {
    const form = document.getElementById("offlineForm");

    if (!form) return;

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const deviceIdInput = document.getElementById("offlineDeviceId");

        if (!deviceIdInput) {
            showOutput("Registered Device ID field is missing from index.html.");
            return;
        }

        const deviceId = deviceIdInput.value.trim();

        if (!deviceId) {
            showOutput("Please enter the Registered Device ID.");
            return;
        }

        try {
            showOutput("Checking offline paper retrieval...");

            const result = await apiRequest(
                "/api/offline",
                "POST",
                {
                    device_id: deviceId
                }
            );

            showOutput(result);

        } catch (error) {
            showOutput(error.result || error.message);
        }
    });
}


// ==========================================
// AUDIT LOGS
// ==========================================

async function loadAuditLogs() {
    const auditLogs = document.getElementById("auditLogs");

    if (!auditLogs) {
        showOutput("Audit Logs display area is missing from index.html.");
        return;
    }

    try {
        auditLogs.textContent = "Loading audit logs...";

        const result = await apiRequest(
            "/api/audit",
            "GET"
        );

        auditLogs.innerHTML = "";

        let logs = result.logs || result.audit_logs || [];

        // Support the older server response where records
        // were returned as a string inside the message field.
        if (
            (!Array.isArray(logs) || logs.length === 0) &&
            typeof result.message === "string" &&
            result.message.trim().startsWith("[{")
        ) {
            try {
                logs = JSON.parse(
                    result.message.replace(/'/g, '"')
                );
            } catch (error) {
                console.error("Could not parse old audit response:", error);
            }
        }

        if (Array.isArray(logs) && logs.length > 0) {
            const heading = document.createElement("h3");
            heading.textContent = "Recorded System Activities";

            const count = document.createElement("p");
            count.textContent = "Total Records: " + logs.length;

            const pre = document.createElement("pre");
            pre.textContent = JSON.stringify(logs, null, 4);

            auditLogs.appendChild(heading);
            auditLogs.appendChild(count);
            auditLogs.appendChild(pre);

        } else {
            auditLogs.textContent =
                result.message || "No audit logs available.";
        }

    } catch (error) {
        console.error("Audit log error:", error);

        auditLogs.textContent =
            error.message || "Unable to load audit logs.";
    }
}


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function() {
    setupTrusteeForm();
    setupOfflineForm();

    loadDevices();

    console.log("Ghost Paper JavaScript loaded successfully.");
});


// ==========================================
// MAKE FUNCTIONS AVAILABLE TO HTML
// ==========================================

window.showOutput = showOutput;
window.apiRequest = apiRequest;

window.registerDevice = registerDevice;
window.loadDevices = loadDevices;
window.setPrimaryDevice = setPrimaryDevice;
window.requestRecovery = requestRecovery;

window.registerFace = registerFace;
window.verifyFace = verifyFace;

window.validateQuestionBank = validateQuestionBank;
window.generatePaper = generatePaper;

window.runAction = runAction;
window.checkPaperAccess = checkPaperAccess;

window.loadAuditLogs = loadAuditLogs;


// ==========================================
// END OF GHOST PAPER JAVASCRIPT
// ==========================================
