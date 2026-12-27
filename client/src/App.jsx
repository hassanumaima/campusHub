import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Events from './pages/Events.jsx';
import EventDetails from './pages/EventDetails.jsx';
import Societies from './pages/Societies.jsx';
import SocietyProfile from './pages/SocietyProfile.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import OrganizerDashboard from './pages/OrganizerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Attendance from './pages/Attendance.jsx';
import CertificatePage from './pages/CertificatePage.jsx';
import Verify from './pages/Verify.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetails />} />
        <Route path="societies" element={<Societies />} />
        <Route path="societies/:id" element={<SocietyProfile />} />
        <Route path="verify/:certificateId?" element={<Verify />} />

        <Route element={<GuestRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute role="student" />}>
          <Route path="student" element={<StudentDashboard />} />
          <Route path="student/certificates/:id" element={<CertificatePage />} />
        </Route>
        <Route element={<ProtectedRoute role="organizer" />}>
          <Route path="organizer" element={<OrganizerDashboard />} />
          <Route path="organizer/events/:id/attendance" element={<Attendance />} />
        </Route>
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
