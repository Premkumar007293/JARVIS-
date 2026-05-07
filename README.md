# JARVIS - Personal AI Assistant

JARVIS is a sophisticated personal AI assistant featuring a sleek desktop interface built with Electron, a React-based frontend, and a robust Node.js/Express backend. It includes voice recognition capabilities and a modern, interactive "Orb" UI.

## 🚀 Features

- **Floating Orb Interface:** A modern, interactive desktop orb that stays on top of your windows.
- **Voice Recognition:** Integrated speech-to-text functionality for hands-free interaction.
- **Full-Stack Architecture:**
  - **Frontend:** Built with React 19, Vite, and Framer Motion for smooth animations.
  - **Backend:** Express.js server with MongoDB (Mongoose) for data management.
  - **Desktop:** Electron wrapper for a native desktop experience.
- **Authentication:** Secure user signup and login system using JWT and Bcrypt.
- **Dashboard:** A central hub for managing commands and viewing logs.

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19
- **Build Tool:** Vite
- **Styling:** CSS (Vanilla)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Voice:** React Speech Recognition

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (via Mongoose)
- **Security:** JWT, Bcrypt

### Desktop
- **Shell:** Electron

## 📋 Prerequisites

- **Node.js:** v16 or higher
- **npm:** v7 or higher
- **MongoDB:** A running instance (local or Atlas)

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Premkumar007293/JARVIS-.git
   cd JARVIS
   ```

2. **Install dependencies for all parts:**
   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Configure Environment Variables:**
   - Create a `.env` file in the `backend` directory.
   - Add your MongoDB URI and JWT Secret:
     ```env
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_secret_key
     PORT=5000
     ```

## 🏃 Running the Application

You can run the entire project (Backend + Frontend + Electron) from the root directory:

```bash
npm start
```

For development with hot-reloading:

```bash
npm run dev
```

### Individual Components

- **Run Backend only:** `npm run dev:backend`
- **Run Frontend only:** `npm run dev:frontend`
- **Run Electron only:** `npm run start:electron`

## 📂 Project Structure

```text
JARVIS/
├── backend/          # Express server and API logic
│   ├── config/       # Database configuration
│   ├── controllers/  # API route handlers
│   ├── models/       # Mongoose schemas
│   └── routes/       # API route definitions
├── frontend/         # React application
│   ├── src/
│   │   ├── components/ # Reusable UI components (Orb, Bubble, etc.)
│   │   ├── pages/      # Application views (Dashboard, Login, etc.)
│   │   └── context/    # State management
└── main.js           # Electron entry point
```

## 📄 License

This project is licensed under the ISC License.

---
Built with ❤️ by Premkumar
