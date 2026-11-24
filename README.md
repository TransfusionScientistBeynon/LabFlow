LabDash – Urgent Request Manager
LabDash is a web application designed to support the submission and management of urgent laboratory requests between hospitals and a referral transfusion laboratory.

The project is being developed to provide a clearer digital workflow for submitting requests, reviewing request information and managing their progress. It is also a practical full-stack development project, built around a real-world laboratory workflow.
Project status: This is a portfolio/development project. It is not approved or validated for use in a live clinical environment. Do not enter real patient-identifiable or confidential clinical information.

Features
The application is being developed around two main user groups:
Hospital users
- Authenticate before accessing protected application functionality.
- Submit urgent laboratory requests through a structured form.
- Provide patient details, clinical information, transfusion history and sample information.
- View requests associated with their hospital.
- Receive feedback when a submission succeeds or when validation or processing fails.
Laboratory users
- Access request information relevant to the laboratory workflow.
- Review submitted requests.
- Update request statuses as work progresses.
- Review patient/request information and manage situations where a new request may need to be associated with an existing patient record.
Some workflows are still being refined, so the available functionality may change as development continues.
Technology stack
Area	Technology
Frontend	React
Backend	Node.js and Express
Database	PostgreSQL
Authentication	Auth0
Database hosting	Railway (development database)


Application architecture
LabDash uses a frontend/backend architecture:
1. The React frontend renders the user interface and manages form state and user interactions.
2. The frontend obtains an access token through Auth0 when making protected API requests.
3. The Express backend validates incoming requests, checks authentication and handles application logic.
4. The backend communicates with PostgreSQL to retrieve and persist request and user data.
5. API responses are returned to the frontend so that the interface can display the appropriate result.
React frontend
     |
     | HTTP requests + Auth0 access token
     v
Node.js / Express API
     |
     | SQL queries
     v
PostgreSQL database
Key development considerations
A significant part of the project is focused on making the request workflow reliable rather than simply displaying data.
- Server-side validation: Request data is checked by the backend before it is written to the database. Frontend validation is used to improve the user experience, but is not treated as a security boundary.
- Authentication and protected routes: Auth0 is used to authenticate users and protect API functionality.
- Database integrity: PostgreSQL constraints and query checks help protect the consistency of patient and request records.
- Asynchronous processing: Database operations are handled asynchronously, with responses structured so that the frontend can respond to success and failure.
- Request/patient association: The workflow includes logic for identifying existing patient records and associating additional requests where appropriate.
- Role-specific workflows: The interface is intended to present functionality appropriate to hospital users and laboratory staff.
Running the project locally
The exact commands and configuration depend on the scripts and environment variables in the frontend and backend projects.
Prerequisites
- Node.js and npm
- Access to a PostgreSQL database
- An Auth0 application configured for the project
- The project source code
1. Clone the repository
git clone <repository-url>
cd <repository-folder>
2. Install dependencies
Install the dependencies in both the frontend and backend directories:
cd frontend
npm install
cd ../backend
npm install
Replace frontend and backend with the actual directory names if they differ in your repository.

3. Configure environment variables
Create local environment files for the frontend and backend using the variable names expected by the application.

Typical configuration values may include:

Frontend
- Auth0 domain
- Auth0 client ID
- Backend API base URL
Backend
- PostgreSQL connection configuration
- Auth0 API audience / issuer configuration, where required
- Port configuration
Do not commit .env files, database credentials, Auth0 secrets, access tokens or other private configuration to GitHub. Add them to .gitignore and provide a sanitised .env.example file if you want to document the required variable names.
4. Start the application
Run the frontend and backend using the development scripts defined in their respective package.json files. Start each service in its own terminal.

The frontend must be configured to send API requests to the address where the backend is running.
Security and data handling
Because the intended workflow relates to transfusion laboratory requests, security and confidentiality are important design considerations.
- Authentication must be enforced by the backend for protected API routes; hiding a page or component in React is not sufficient.
- The backend must validate and authorise access to requested records rather than trusting identifiers or role information supplied by the frontend.
- Secrets and database credentials must be stored outside source control.
- Patient-identifiable and clinical information must not be used in public demonstrations, screenshots, test data or GitHub issues.
- Any future live or clinical use would require appropriate organisational approval, information-governance review, security assessment, clinical validation and compliance with applicable requirements.
Future development
Potential areas for continued development include:
- Completing and testing the request merge workflow.
- Improving transaction handling so related database changes succeed or fail together.
- Expanding automated tests for validation, authentication and API behaviour.
- Improving error handling and user feedback.
- Refining role-based access and the laboratory request-management workflow.
- Exploring email notifications and other workflow integrations.
Project background
LabDash is being developed by a biomedical scientist with experience in haematology and transfusion science. The project applies full-stack web development to a laboratory workflow, with an emphasis on usability, data integrity and secure handling of request information.
