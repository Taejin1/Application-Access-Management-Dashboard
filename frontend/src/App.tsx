import { Routes, Route } from 'react-router-dom';
import LoginPage from './Components/Pages/Login/LoginPage';
import DashboardPage from './Components/Pages/Dashboard/DashboardPage';
import UserProfilePage from './Components/Pages/UserProfile/UserProfilePage';

export default function App(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/dashboard/users/:id" element={<UserProfilePage />} />
    </Routes>
  );
}
