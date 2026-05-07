import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { JarvisProvider } from './context/JarvisContext';
import ProtectedRoute from './components/ProtectedRoute';
import JarvisFloatingOrb from './components/JarvisFloatingOrb';
import Navbar from './components/Navbar';


// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';


import './App.css';

const AppLayout = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  const isAuthPage = ['/login', '/signup'].includes(location.pathname);

  return (
    <div className="app-layout">
      {user && !isAuthPage && !isLandingPage && <Navbar />}
      <main className="main-content">

        {children}
      </main>
      <JarvisFloatingOrb />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <JarvisProvider>
          <AppLayout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/settings" element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              } />

              
              {/* Default Route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </JarvisProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
