
# DevOpsHub
### Automated Version Control and CI/CD Monitoring System

DevOpsHub is a web-based DevOps monitoring dashboard that integrates GitHub, Jenkins, Docker, Prometheus and Node.js to automate application deployment and monitor application performance.

## Features

- GitHub-based version control.
- Automated Jenkins CI/CD pipeline.
- Automated builds triggered by GitHub polling.
- Docker-based application deployment.
- Application health monitoring.
- Prometheus metrics collection.
- Live HTTP request analytics.
- Node.js memory and CPU monitoring.
- Jenkins build history with build status and duration.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | Web application framework |
| HTML, CSS, JavaScript | Frontend |
| Chart.js | Analytics charts |
| Git and GitHub | Version control |
| Jenkins | CI/CD automation |
| Docker | Containerization |
| Prometheus | Monitoring and metrics |
| prom-client | Node.js metrics collection |

## Application URLs

| Service | URL |
|---|---|
| DevOpsHub Dashboard | http://localhost:3001 |
| Application Health | http://localhost:3001/health |
| Application Metrics | http://localhost:3001/metrics |
| Analytics API | http://localhost:3001/api/analytics |
| Jenkins | http://localhost:8080 |
| Prometheus | http://localhost:9090 |

## Jenkins Pipeline Stages

1. Checkout
2. Build
3. Test
4. Docker Build
5. Deploy

## Monitoring

Prometheus collects application metrics at 15-second intervals.

The dashboard displays:
- Application availability
- CPU usage
- Memory usage
- HTTP request count
- HTTP request activity over time
- Memory usage over time
- Jenkins build history

## Deployment Architecture

GitHub → Jenkins → Docker → Node.js Application

Prometheus independently scrapes application metrics and provides monitoring data to the dashboard through the Express backend.

## Project Repository

https://github.com/vvce24cse0188-cpu/DevOpsHub.git

## Running the Project

The application is deployed using the Jenkins pipeline and Docker containers.

The application is accessible at:

http://localhost:3001

## Project Status

Core application, CI/CD automation, Docker deployment, Prometheus monitoring and dashboard analytics have been implemented and tested.
Project demonstration: Automated CI/CD pipeline verification.
Automated build demonstration completed successfully.
Automatic CI/CD demonstration - December 2026.