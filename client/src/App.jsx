import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PublicStatusPage from './pages/PublicStatusPage';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar'; // Import Navbar

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-background-color text-text-color">
        <Navbar /> {/* Add Navbar here */}
        <main className="flex-grow flex items-center justify-center">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/public/:orgSlug" element={<PublicStatusPage />} />
            {/* Private Routes */}
            <Route path="/dashboard" element={<PrivateRoute element={<DashboardPage />} />} />
            <Route path="/" element={<PrivateRoute element={<DashboardPage />} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
