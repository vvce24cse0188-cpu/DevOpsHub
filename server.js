
const express = require("express");
const client = require("prom-client");
const JENKINS_URL = "http://jenkins:8080";

const app = express();
const PORT = 3000;
app.use(express.static("public"));

// Collect default Node.js and system metrics
client.collectDefaultMetrics({
  prefix: "devopshub_",
});

// Create custom HTTP request metrics
const httpRequestsTotal = new client.Counter({
  name: "devopshub_http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

const httpRequestDuration = new client.Histogram({
  name: "devopshub_http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.3, 0.5, 1, 2, 5],
});

// Track HTTP requests
app.use((req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const duration =
      Number(process.hrtime.bigint() - start) / 1e9;

    const route = req.route
      ? req.baseUrl + req.route.path
      : req.path;

    // Avoid counting Prometheus scraping itself
    if (req.path !== "/metrics") {
      const labels = {
        method: req.method,
        route,
        status_code: String(res.statusCode),
      };

      httpRequestsTotal.inc(labels);
      httpRequestDuration.observe(labels, duration);
    }
  });

  next();
});

// Application homepage
app.get("/", (req, res) => {
  res.send(`
    <h1>Welcome to DevOpsHub</h1>
    <p>Automated Version Control and CI/CD Monitoring System</p>
    <p>Application is running successfully!</p>
  `);
});

// Application health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    application: "DevOpsHub",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Prometheus metrics endpoint
app.get("/metrics", async (req, res) => {
  try {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
  } catch (error) {
    res.status(500).end(error.message);
  }
});

// Prometheus connection
const PROMETHEUS_URL = "http://prometheus:9090";

async function getPrometheusMetric(query) {
    const url = new URL("/api/v1/query", PROMETHEUS_URL);
    url.searchParams.set("query", query);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Prometheus query failed");
    }

    const result = await response.json();

    if (result.status !== "success") {
        throw new Error("Invalid Prometheus response");
    }

    const metric = result.data.result[0];

    return metric ? Number(metric.value[1]) : null;
}


async function getPrometheusRange(query) {
  const end = Math.floor(Date.now() / 1000);
  const start = end - 900;

  const url = new URL("/api/v1/query_range", PROMETHEUS_URL);
  url.searchParams.set("query", query);
  url.searchParams.set("start", start);
  url.searchParams.set("end", end);
  url.searchParams.set("step", "15");

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Prometheus range query failed");
  }

  const result = await response.json();

  if (result.status !== "success") {
    throw new Error("Invalid Prometheus range response");
  }

  const metric = result.data.result[0];

  return metric
    ? metric.values.map(([timestamp, value]) => ({
        time: timestamp,
        value: Number(value)
      }))
    : [];
}

app.get("/api/analytics", async (req, res) => {
  try {
    const [requests, memory] = await Promise.all([
      getPrometheusRange(
        'sum(rate(devopshub_http_requests_total[1m]))'
      ),
      getPrometheusRange(
        'devopshub_process_resident_memory_bytes'
      )
    ]);

    res.json({ requests, memory });
  } catch (error) {
    console.error("Analytics API error:", error.message);
    res.status(502).json({
      error: "Unable to retrieve analytics data"
    });
  }
});

app.get("/api/dashboard", async (req, res) => {
    try {
        const [
            appUp,
            memoryBytes,
            requestCount,
            requestRate,
            cpuUser,
            cpuSystem
        ] = await Promise.all([
            getPrometheusMetric('up{job="devops-application"}'),
            getPrometheusMetric("devopshub_process_resident_memory_bytes"),
            getPrometheusMetric("sum(devopshub_http_requests_total)"),
            getPrometheusMetric("sum(rate(devopshub_http_requests_total[5m]))"),
            getPrometheusMetric('sum(rate(devopshub_process_cpu_user_seconds_total[1m]))'),
            getPrometheusMetric('sum(rate(devopshub_process_cpu_system_seconds_total[1m]))')
        ]);

        const cpuUsage =
            cpuUser !== null && cpuSystem !== null
                ? (cpuUser + cpuSystem) * 100
                : null;

        res.json({
            appUp: appUp === 1,
            memoryBytes,
            requestCount,
            requestRate,
            cpuUsage
        });

    } catch (error) {
        console.error("Dashboard API error:", error.message);

        res.status(502).json({
            error: "Unable to retrieve Prometheus metrics"
        });
    }
});



app.get("/api/build-history", async (req, res) => {
  try {
    const username = process.env.JENKINS_USER;
    const token = process.env.JENKINS_TOKEN;

    if (!username || !token) {
      return res.status(500).json({
        error: "Jenkins credentials are not configured"
      });
    }

    const auth = Buffer.from(`${username}:${token}`).toString("base64");

    const response = await fetch(
      `${process.env.JENKINS_URL}/job/DevOpsHub-Pipeline/api/json?tree=builds[number,result,timestamp,duration,url]`,
      {
        headers: {
          Authorization: `Basic ${auth}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Jenkins returned status ${response.status}`);
    }

    const data = await response.json();

    res.json(data.builds || []);
  } catch (error) {
    console.error("Jenkins API error:", error.message);
    res.status(502).json({
      error: "Unable to retrieve Jenkins build history"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("       DevOpsHub Started");
  console.log("--------------------------------");
  console.log(`Application: http://localhost:${PORT}`);
  console.log(`Health:      http://localhost:${PORT}/health`);
  console.log(`Metrics:     http://localhost:${PORT}/metrics`);
  console.log("--------------------------------");
});
