# 🛡️ Application Access Management Dashboard

A secure, responsive, and user-friendly dashboard to manage user access to genomic applications and datasets for a clinical curation platform. Developed for COMP3900 at UNSW in collaboration with the Children’s Cancer Institute, the dashboard streamlines access control and enhances security for sensitive paediatric cancer data.

---

## 📋 Table of Contents

- [Background](#background)
- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Usage](#usage)
- [Team](#team)
- [Contributing](#contributing)
- [License](#license)
- [Installation Manual](#installation-manual)

---

## 📖 Background

Managing access to clinical genomic data involves challenges around legal compliance, permission complexity, operational efficiency, and auditability. Without a proper tool, this process becomes inefficient, especially in sensitive medical environments.

To address these concerns, we developed a comprehensive Access Management Dashboard for administrators of a clinical curation platform. It enables viewing, assigning, and revoking access to both applications and genomic sample datasets, all within a React-based user-friendly interface.

---

## ✨ Key Features

- View, search, filter, and sort users by group, role, or status
- Inspect and edit application access by role and scope
- View and manage study/sample-level data access
- Track unsaved changes with a sticky footer summary
- Confirm updates with modal review
- Built-in audit trail for all permission changes
- Responsive UI adhering to the institute's in-house design system

---

## 🖼️ Screenshots

### User Dashboard

![User Dashboard](assets/dashboard.png)

### Application Access Editor

![App Access Editor](assets/applications.png)

### Sample-Level Access

![Sample Access View](assets/data.png)

---

## 🛠️ Tech Stack

### Frontend

- React (SPA)
- Material UI
- TypeScript

### Backend

- NestJS (TypeScript)
- MySQL
- RESTful API

### Tooling

- Git & GitHub
- Jira (Agile project management)
- ESLint + Prettier
- Node.js / npm

---

## 🧑‍💻 Usage

1. Login as an administrator (Authentication is not applicable for this project)

2. Use the dashboard to:
   - View user details

   - Filter/search by group, application, or study

   - Click into a user profile

3. Modify access:

4. Applications tab: Assign roles and scopes

5. Data tab: Assign sample-level access per study
   - Stage changes using the UI controls (give full, revoke, reset)

   - Confirm updates via sticky footer and modal

   - Backend logs all access changes automatically

---

## 🧪 Testing Approach

To ensure the reliability and stability of both the frontend and backend components of our project, we implemented a two-tier testing strategy which involved both frontend component and backend unit testing:

### Frontend Testing (Vite + Vitest)

We used Vitest integrated with our frontend setup for unit and component testing. This allowed us to validate UI componeents, user interactions and state management without running the actual application in which we could test all the elements of our three key screens which are the clinical dashboard, applications, and data pages.

**Run all frontend tests (Starting from root directory):**

```bash
cd frontend
npm run test
```

### Backend Testing (Jest)

We used Jest to write integration and unit tests to be able to examine the logic of all our backend API routes, whilst also utilising blackbox testing to ensure that we were creating the correct structures for our database queries for all key pages.

**Run all backend tests (Starting from root directory):**

```bash
cd backend
npm run test
```

---

## 👥 Team

**Team Genentry: 25T2-W13A-DATE**

- **Scrum Master**: Ian Lin
- **Product Owner**: Connie Du
- **Frontend Developer**: Jonathan Pham
- **Backend Developer**: Jayden Huang
- **Frontend Developer**: Abdul Shahzad
- **Backend Developer**: Kelly Su

---

## 🤝 Contributing

This project is part of a course assignment and is not open to public contributions. However, forks for academic use are welcome. Bug reports can be submitted via GitHub Issues.

---

## 📄 License

This project is released under the terms of the UNSW COMP3900 educational license. For commercial or external use, please contact the authors or the Children’s Cancer Institute.

---

## Installation Manual

### 1. Introduction

#### 1.1 Purpose

This manual provides step-by-step instructions to install and configure the **Application Access Management Dashboard**, a web-based tool for managing user access permissions to the Children’s Cancer Institute’s in-house clinical curation platform. The dashboard enables administrators to list users, view detailed profiles, and grant, revoke, or modify roles and permissions.

#### 1.2 Intended Users

- **System Administrators** — Responsible for deploying and maintaining the application.
- **IT Support Staff** — Assists in troubleshooting installation issues.
- **Authorised Developers** — Sets up local environments for development or testing.

#### 1.3 Scope

**Covers:**

- Downloading and installing the project source code and MySQL database
- Configuring environment variables
- Running the application via Docker Compose

**Does not cover:**

- End-user operation of the dashboard
- Advanced backend development workflows
- Cloud deployment

---

### 2. Prerequisites

#### 2.1 Software Requirements

| **For Development** | Version / Notes                       |
| ------------------- | ------------------------------------- |
| Node.js             | v22.11.0 (LTS recommended)            |
| npm                 | v10.x (bundled with Node.js v22.11.0) |
| Git                 | Latest stable release                 |
| MySQL Server        | v8.0 or later                         |
| MySQL Client (CLI)  | Latest stable release                 |

| **For Deployment** | Version / Notes       |
| ------------------ | --------------------- |
| Docker             | Latest stable release |
| Docker Compose     | Latest stable release |

**Check Versions:**
| Command | Purpose |
|---------|---------|
| `node -v` | Check Node.js version |
| `npm -v` | Check npm version |
| `git --version` | Check Git version |

#### 2.2 Permissions

- Administrative privileges to install software and manage Docker containers.
- MySQL user with privileges to create databases and manage tables.

#### 2.3 Network Requirements

- Ensure ports **3000**, **3001**, and **3307** are free before starting.

---

### 3. Installation Steps

#### 3.1 Downloading and Obtaining the Software

**Option A — Clone the Repository (Recommended)**  
| Step | Command |
|------|---------|
| Clone repository | `git clone git@github.com:unsw-cse-comp99-3900/capstone-project-25t2-3900-w13a-date.git` |
| Enter directory | `cd capstone-project-25t2-3900-w13a-date` |
| Switch branch (if needed) | `git checkout main` |
| Update to latest version | `git pull origin main` |

**Option B — Download ZIP Archive**

1. Visit the repository in a browser.
2. Click **Code → Download ZIP**.
3. Extract ZIP to a directory.
4. Open terminal in the extracted folder.

---

#### 3.2 Running the Installer (Docker Setup)

| Step | Action                           |
| ---- | -------------------------------- |
| 1    | Navigate to project root         |
| 2    | Ensure Docker Desktop is running |

---

#### 3.3 Configuration Options

**Root Environment Variables** (`.env`)

```env
DB_PASSWORD=your_db_password
```

**Frontend Environment Variables** (`frontend/.env`)
_For development:_

```env
VITE_API_URL="/api"
VITE_BASE_URL="http://localhost:3001"
VITE_AUTH_URL="http://localhost:3001"
VITE_ENV="local"
```

_For deployment:_

```env
VITE_API_URL="/api"
VITE_BASE_URL="http://localhost:3001"
VITE_AUTH_URL="http://localhost:3001"
```

**Backend Environment Variables** (`backend/.env`)

_For development:_

```env
DB_HOST=db
DB_NAME=zccauth
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_db_password
```

_For deployment:_

```env
DB_HOST=localhost
DB_NAME=zccauth
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_db_password
```

---

#### 3.4 Database Setup

If using the provided schema:

1. **Start MySQL**

```bash
mysql -u root -p
```

2. **Create the database**

```sql
CREATE DATABASE zccauth;
SHOW DATABASES;
EXIT;
```

3. **Load the schema**

```bash
mysql -h localhost -u root -p zccauth < schema.sql
```

**Note:** Replace `root` with your MySQL username if different.

---

#### 3.5 Development Stream

| Step                                     | Command                       |
| ---------------------------------------- | ----------------------------- |
| Navigate to backend                      | `cd backend`                  |
| Install dependencies                     | `npm install`                 |
| Start backend                            | `npm run start:dev`           |
| Open new terminal → navigate to frontend | `cd frontend`                 |
| Install dependencies                     | `npm install`                 |
| Start frontend                           | `npm run dev`                 |
| Access app                               | Visit `http://localhost:3333` |

---

#### 3.6 Deployment Stream

| Step                | Command                           |
| ------------------- | --------------------------------- |
| Stop containers     | `docker compose down`             |
| Build without cache | `docker compose build --no-cache` |
| Start containers    | `docker compose up`               |
| Access Frontend     | `http://localhost:3000`           |
| Access Backend API  | `http://localhost:3001`           |

---

### 4. Troubleshooting

| Issue               | Cause                             | Solution                                |
| ------------------- | --------------------------------- | --------------------------------------- |
| Port conflict       | Ports 3000, 3001, or 3307 in use  | Stop other services using those ports   |
| DB connection error | Incorrect `.env` config           | Verify credentials in both `.env` files |
| Root access denied  | MySQL restricts root to localhost | Grant remote access in MySQL            |

Grant root remote access:

```sql
ALTER USER 'root'@'%' IDENTIFIED WITH mysql_native_password BY 'your_root_password';
GRANT ALL PRIVILEGES ON *.* TO 'root'@'%' WITH GRANT OPTION;
FLUSH PRIVILEGES;
```

---

### 5. FAQs

**Q:** Can I run backend without Docker?  
**A:** Yes, install Node.js, MySQL, and dependencies manually.

**Q:** How do I reset the DB?  
**A:** Drop and recreate `zccauth`, reload schema.

---

[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=19705011&assignment_repo_type=AssignmentRepo)
