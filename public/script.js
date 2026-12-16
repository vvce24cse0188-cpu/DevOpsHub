
const REFRESH_INTERVAL = 5000;

async function updateDashboard() {
    const updated = document.getElementById("last-updated");

    try {
        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Unable to retrieve monitoring data");
        }

        const data = await response.json();

        // Application status
        const statusElement = document.getElementById("app-status");
        statusElement.textContent = data.appUp ? "UP" : "DOWN";
        statusElement.style.color = data.appUp ? "#159c64" : "#dc3545";

        // CPU usage
        document.getElementById("cpu-usage").textContent =
            data.cpuUsage !== null ? data.cpuUsage.toFixed(2) + "%" : "N/A";

        // Memory usage
        document.getElementById("memory-usage").textContent =
            data.memoryBytes !== null
                ? (data.memoryBytes / (1024 * 1024)).toFixed(2) + " MB"
                : "N/A";

        // Total HTTP requests
        document.getElementById("request-count").textContent =
            data.requestCount !== null
                ? Math.round(data.requestCount).toLocaleString()
                : "N/A";

        // Request activity
        document.getElementById("request-chart").textContent =
            data.requestRate !== null
                ? data.requestRate.toFixed(2) + " requests/second"
                : "No request data yet";

        // Memory analytics
        document.getElementById("memory-chart").textContent =
            data.memoryBytes !== null
                ? "Current memory: " +
                  (data.memoryBytes / (1024 * 1024)).toFixed(2) + " MB"
                : "No memory data available";

        updated.textContent =
            "Last updated: " + new Date().toLocaleTimeString();

    } catch (error) {
        console.error("Dashboard update failed:", error);

        document.getElementById("app-status").textContent = "Unavailable";
        document.getElementById("app-status").style.color = "#dc3545";

        updated.textContent = "Waiting for monitoring data...";
    }
}

// Load immediately and refresh every 5 seconds
updateDashboard();
setInterval(updateDashboard, REFRESH_INTERVAL);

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

loadBuildHistory();
setInterval(loadBuildHistory, 15000);
