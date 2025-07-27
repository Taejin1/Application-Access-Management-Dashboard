# 🛡️ Application Access Management Dashboard

A secure, responsive, and user-friendly dashboard to manage user access to genomic applications and datasets for a clinical curation platform. Developed for COMP3900 at UNSW in collaboration with the Children’s Cancer Institute, the dashboard streamlines access control and enhances security for sensitive paediatric cancer data.

---

## 📋 Table of Contents

- [Background](#background)
- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the App](#running-the-app)
- [Usage](#usage)
- [Team](#team)
- [Contributing](#contributing)
- [License](#license)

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

## 🚀 Getting Started

### Prerequisites

Ensure the following frameworks are installed:

- Node.js
- npm
- MySQL

### Installation

1. Clone the Repository (Git)
2. Install Dependecies (npm)
3. Set up Environment Variables (.env)

### Running the App

- Run **npm run start:dev** in both the backend and frontend directories!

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

[![Open in Visual Studio Code](https://classroom.github.com/assets/open-in-vscode-2e0aaae1b6195c2367325f4f02e2d04e9abb55f0b24a779b69b11b9e10269abc.svg)](https://classroom.github.com/online_ide?assignment_repo_id=19705011&assignment_repo_type=AssignmentRepo)
