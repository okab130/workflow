# WorkFlow API

Spring Boot backend for the WorkFlow intra-mart-like workflow management system.

## Prerequisites

- Java 17+
- Maven 3.8+
- Firebase project with Firestore enabled

## Setup

### 1. Firebase Configuration

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Go to **Project Settings → Service Accounts → Generate new private key**
4. Save the downloaded JSON as `src/main/resources/firebase-service-account.json`

### 2. Environment Variables

Set the following environment variables (or use defaults for dev):

```bash
FIREBASE_CREDENTIALS_PATH=classpath:firebase-service-account.json
FIREBASE_PROJECT_ID=your-firebase-project-id
```

### 3. Run Locally

```bash
# Development profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Or with environment variables
FIREBASE_PROJECT_ID=my-project mvn spring-boot:run
```

The server starts on http://localhost:8080.

## API Endpoints

### Users
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/users | List all users |
| GET | /api/v1/users/{id} | Get user by ID |
| POST | /api/v1/users | Create user |
| PUT | /api/v1/users/{id} | Update user |
| DELETE | /api/v1/users/{id} | Delete user |

### Tasks (Gantt)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/tasks?projectId= | List tasks |
| GET | /api/v1/tasks/{id} | Get task |
| POST | /api/v1/tasks | Create task |
| PUT | /api/v1/tasks/{id} | Update task |
| DELETE | /api/v1/tasks/{id} | Delete task |
| PATCH | /api/v1/tasks/{id}/progress | Update progress |

### Approvals
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/approvals | List approvals |
| POST | /api/v1/approvals | Create approval request |
| POST | /api/v1/approvals/{id}/approve | Approve a step |
| POST | /api/v1/approvals/{id}/reject | Reject approval |
| POST | /api/v1/approvals/{id}/withdraw | Withdraw request |

### Reports
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/reports/pdf/{type} | Download PDF report |
| GET | /api/v1/reports/excel/{type} | Download Excel report |

## Authentication

All `/api/v1/**` endpoints (except `/api/v1/auth/**`) require a Firebase ID token in the `Authorization` header:

```
Authorization: Bearer <firebase-id-token>
```

## Build

```bash
mvn clean package
java -jar target/workflow-api-1.0.0.jar
```

## Project Structure

```
src/main/java/com/workflow/
├── WorkflowApplication.java          # Entry point
├── config/                           # Spring configuration
│   ├── FirebaseConfig.java
│   ├── SecurityConfig.java
│   └── CorsConfig.java
├── security/                         # Security filters
│   └── FirebaseTokenFilter.java
├── domain/                           # Domain layer (clean architecture)
│   ├── model/                        # Domain models
│   └── repository/                   # Repository interfaces
├── application/                      # Application layer
│   └── service/                      # Business logic services
├── infrastructure/                   # Infrastructure layer
│   ├── repository/                   # Firestore implementations
│   └── report/                       # PDF/Excel generation
└── presentation/                     # Presentation layer
    ├── controller/                   # REST controllers
    ├── dto/                          # Data transfer objects
    │   ├── request/
    │   └── response/
    └── advice/                       # Exception handlers
```
