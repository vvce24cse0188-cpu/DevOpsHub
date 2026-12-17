
const REFRESH_INTERVAL = 5000;

let requestChart = null;
let memoryChart = null;

// Update dashboard summary cards
async function updateDashboard() {
    const updated = document.getElementById("last-updated");

    try {
        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Unable to retrieve monitoring data");
        }

        const data = await response.json();

        const statusElement = document.getElementById("app-status");
        statusElement.textContent = data.appUp ? "UP" : "DOWN";
        statusElement.style.color = data.appUp ? "#159c64" : "#dc3545";

        document.getElementById("cpu-usage").textContent =
            data.cpuUsage !== null ? data.cpuUsage.toFixed(2) + "%" : "N/A";

        document.getElementById("memory-usage").textContent =
            data.memoryBytes !== null
                ? (data.memoryBytes / (1024 * 1024)).toFixed(2) + " MB"
                : "N/A";

        document.getElementById("request-count").textContent =
            data.requestCount !== null
                ? Math.round(data.requestCount).toLocaleString()
                : "N/A";

        updated.textContent =
            "Last updated: " + new Date().toLocaleTimeString();

    } catch (error) {
        console.error("Dashboard update failed:", error);

        document.getElementById("app-status").textContent = "Unavailable";
        document.getElementById("app-status").style.color = "#dc3545";

        updated.textContent = "Waiting for monitoring data...";
    }
}

// Create or update analytics charts
async function updateAnalytics() {
    try {
        const response = await fetch("/api/analytics");

        if (!response.ok) {
            throw new Error("Unable to retrieve analytics data");
        }

        const data = await response.json();

        const labels = data.requests.map(point =>
            new Date(point.time * 1000).toLocaleTimeString()
        );

        const requestValues = data.requests.map(point => point.value);

        const memoryValues = data.memory.map(point =>
            point.value / (1024 * 1024)
        );

        const memoryLabels = data.memory.map(point =>
            new Date(point.time * 1000).toLocaleTimeString()
        );

        // Request activity chart
        if (!requestChart) {
            requestChart = new Chart(
                document.getElementById("request-chart"),
                {
                    type: "line",
                    data: {
                        labels: labels,
                        datasets: [{
                            label: "Requests per second",
                            data: requestValues,
                            borderColor: "#3498db",
                            backgroundColor: "rgba(52, 152, 219, 0.15)",
                            fill: true,
                            tension: 0.3
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        animation: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                title: {
                                    display: true,
                                    text: "Requests / second"
                                }
                            }
                        }
                    }
                }
            );
        } else {
            requestChart.data.labels = labels;
            requestChart.data.datasets[0].data = requestValues;
            requestChart.update("none");
        }

        // Memory usage chart
        if (!memoryChart) {
            memoryChart = new Chart(
                document.getElementById("memory-chart"),
                {
                    type: "line",
                    data: {
                        labels: memoryLabels,
                        datasets: [{
                            label: "Memory usage (MB)",
                            data: memoryValues,
                            borderColor: "#2ecc71",
                            backgroundColor: "rgba(46, 204, 113, 0.15)",
                            fill: true,
                            tension: 0.3
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        animation: false,
                        scales: {
                            y: {
                                beginAtZero: true,
                                title: {
                                    display: true,
                                    text: "Memory (MB)"
                                }
                            }
                        }
                    }
                }
            );
        } else {
            memoryChart.data.labels = memoryLabels;
            memoryChart.data.datasets[0].data = memoryValues;
            memoryChart.update("none");
        }

    } catch (error) {
        console.error("Analytics update failed:", error);
    }
}

// Load Jenkins build history
async function loadBuildHistory() {
    const container = document.getElementById("build-history");

    try {
        const response = await fetch("/api/build-history");

        if (!response.ok) {
            throw new Error("Unable to fetch build history");
        }

        const builds = await response.json();

        if (builds.length === 0) {
            container.textContent = "No builds available yet.";
            return;
        }

        container.replaceChildren();

        builds.forEach((build) => {
            const item = document.createElement("div");
            item.className = "build-record";

            const status = build.result || "IN PROGRESS";

            const details = document.createElement("p");
            details.textContent =
                `Build #${build.number} | ${status} | ` +
                `${new Date(build.timestamp).toLocaleString()} | ` +
                `${(build.duration / 1000).toFixed(1)} seconds`;

            item.appendChild(details);
            container.appendChild(item);
        });

    } catch (error) {
        console.error("Build history error:", error);
        container.textContent = "Unable to load Jenkins build history.";
    }
}

// Start dashboard monitoring
updateDashboard();
updateAnalytics();
loadBuildHistory();

// Refresh monitoring data
setInterval(updateDashboard, REFRESH_INTERVAL);
setInterval(updateAnalytics, 15000);
setInterval(loadBuildHistory, 15000);
