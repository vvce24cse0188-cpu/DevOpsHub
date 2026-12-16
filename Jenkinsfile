
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Source code downloaded from GitHub'
            }
        }

        stage('Build') {
            steps {
                sh 'npm ci'
                sh 'node --version'
                sh 'npm --version'
            }
        }

        stage('Test') {
            steps {
                sh 'node --check server.js'
                sh 'node --check public/script.js'
                echo 'All tests passed!'
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -t devopshub-app:latest .'
                echo 'Docker image built successfully!'
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    docker rm -f devops-app || true

                    docker run -d \
                      --name devops-app \
                      --network devops-network \
                      -p 3001:3000 \
                      --restart unless-stopped \
                      devopshub-app:latest
                '''
                echo 'DevOpsHub deployed successfully!'
            }
        }
    }

    post {
        success {
            echo 'DevOpsHub CI/CD pipeline completed successfully!'
        }
        failure {
            echo 'Pipeline failed. Check Console Output.'
        }
    }
}

