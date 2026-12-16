
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'DevOpsHub source code downloaded successfully!'
            }
        }

        stage('Build') {
            steps {
                echo 'Installing project dependencies...'
                sh 'npm ci'
                sh 'node --version'
                sh 'npm --version'
            }
        }

        stage('Test') {
            steps {
                echo 'Checking JavaScript files...'
                sh 'node --check server.js'
                sh 'node --check public/script.js'
                echo 'All syntax checks passed!'
            }
        }

        stage('Docker Build') {
            steps {
                echo 'Docker build configuration will be added next.'
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deployment configuration will be added next.'
            }
        }
    }

    post {
        success {
            echo 'DevOpsHub pipeline completed successfully!'
        }
        failure {
            echo 'DevOpsHub pipeline failed. Check the console output.'
        }
    }
}
