
# Linklytics – URL Shortener with Analytics

**Shorten. Share. Track.**

A full-stack MERN application developed as part of the Frigga Cloud Labs Software Developer Intern Technical Assessment.

## Project Overview

Linklytics converts long URLs into compact, shareable links and provides an analytics dashboard to monitor redirect activity.

The application demonstrates REST API development, database integration, frontend-backend communication, input validation, error handling, automated testing, and AI-assisted software development.

## Features

- Generate unique short URLs.
- Copy shortened links to the clipboard.
- Redirect users to original websites.
- Track redirect counts.
- View total links and total clicks.
- Display URL history.
- Persistent storage using MongoDB.
- URL validation and normalization.
- Short-code collision handling.
- API rate limiting.
- Responsive user interface.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| API | REST API |
| Testing | Node.js Test Runner |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |
| AI Development Tool | CodeZero with GitHub Copilot CLI |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express REST API]
    C --> D[Validation and Middleware]
    D --> E[URL Routes]
    E --> F[Mongoose]
    F --> G[(MongoDB Atlas)]
    G --> F
    F --> E
    E --> C
    C --> B
```

## Project Structure

```text
Linklytics/
├── backend/
│   ├── middleware/
│   │   └── rate-limit.js
│   ├── models/
│   │   └── url.js
│   ├── routes/
│   │   └── url-routes.js
│   ├── tests/
│   │   ├── rate-limit.test.js
│   │   └── url-utils.test.js
│   ├── utils/
│   │   └── url-utils.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/sadiramhemanthraj/Linklytics.git
cd Linklytics
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CORS_ORIGINS=http://localhost:5173
```

Never commit database credentials or environment files to GitHub.

### 4. Start the backend

```bash
npm run dev
```

Backend URL: http://localhost:5000

### 5. Start the frontend

Open a separate terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

The frontend uses `http://localhost:5000/api/urls` by default. To use a
different backend, set the Vite environment variable `VITE_API_URL` to the
backend URL ending in `/api/urls`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Welcome endpoint |
| GET | /api/health | Server health check |
| POST | /api/urls/shorten | Create a short URL |
| GET | /api/urls | Retrieve URL history and analytics |
| GET | /api/urls/:shortCode | Redirect and increment click count |

### Example Request

```json
{
  "originalUrl": "https://www.google.com"
}
```

## Security and Reliability

The backend hardening work focused on:

- HTTP and HTTPS URL validation.
- URL normalization.
- Improved random short-code generation.
- Duplicate-key collision handling.
- Configurable CORS restrictions.
- API rate limiting.
- Safer error responses.
- Atomic click-count updates.
- Protection of environment files through Git ignore rules.

## Testing

Run the backend automated tests:

```bash
npm test --prefix backend
```

Run frontend lint checks:

```bash
npm run lint --prefix frontend
```

Generate a production frontend build:

```bash
npm run build --prefix frontend
```

### Testing Results

| Test | Result |
|---|---|
| URL shortening | Manually passed |
| Copy link functionality | Manually passed |
| URL redirection | Manually passed |
| Click tracking | Manually passed |
| Invalid URL handling | Manually passed |
| Database persistence | Manually passed |
| Backend automated tests | 7/7 independently verified |
| Frontend lint | Independently verified – passed |
| Frontend production build | Independently verified |

Automated backend tests currently cover URL normalization/validation,
short-code collision retries, and rate-limiter behavior. They do not yet cover
API route behavior, CORS, redirects, or database click-count updates.

## AI-Assisted Development Using CodeZero

CodeZero was used during development to analyze the repository, identify security issues, improve code quality, and support testing.

### Activity 1: Project Structure Analysis

- AI assistance: Analyzed the MERN repository and identified frontend and backend components.
- Independent verification: Compared the identified files with the VS Code project structure.
- Outcome: Improved understanding of the application architecture.

### Activity 2: Backend Security Review

- AI assistance: Identified URL validation issues, collision risks, unrestricted CORS, error handling issues, and click-tracking limitations.
- Independent verification: Reviewed the recommendations and selected improvements that preserved existing application functionality.
- Outcome: Created a structured backend hardening plan.

### Activity 3: Backend Hardening and Testing

- AI assistance: Implemented validation improvements, collision handling, rate limiting, error handling, and automated tests.
- Independent verification: Tested URL shortening, redirection, analytics, invalid input handling, and data persistence through the application.
- Outcome: Improved backend reliability and input handling.

### Activity 4: Frontend Code Quality

- AI assistance: Identified and resolved a React hooks lint issue in App.jsx.
- Independent verification: Ran the frontend production build and manually tested the application.
- Outcome: Successful production build with existing functionality preserved.

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### URL Shortening
![URL Shortening](screenshots/urls-shortening.png)

### Input Validation
![Input Validation](screenshots/validation.png)

### CodeZero URL Validation Analysis
![CodeZero](screenshots/codezero.png)


## Known Limitations

- The application currently runs locally.
- Analytics and URL management do not require authentication.
- Click counts represent redirect requests rather than unique human visitors.
- The dashboard uses manual refresh for updated analytics.
- Destination reputation and phishing detection are not implemented.

## Future Enhancements

- User authentication and authorization.
- User-specific analytics dashboards.
- Custom short URLs.
- QR code generation.
- Link expiration.
- Advanced analytics and visualization.
- Destination safety checks.
- Cloud deployment.

## Learning Outcomes

This project provided practical experience in:

- Full-stack MERN development.
- REST API design.
- MongoDB database integration.
- React state management.
- Backend security fundamentals.
- Automated and manual testing.
- Git branching and merging.
- Responsible AI-assisted development.

## Developer

**Sadiram Hemanth Raj**

B.Tech – Computer Science and Engineering (Data Science)

Vaagdevi College of Engineering

Developed for the Frigga Cloud Labs Software Developer Intern Technical Assessment.

