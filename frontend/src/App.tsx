import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/AdminRoute';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminEventsPage } from './pages/AdminEventsPage';
import { EventsPage } from './pages/EventsPage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { RegisterPage } from './pages/RegisterPage';

/**
 * Root application shell wiring AuthProvider, navigation bar, protected routes, and admin routes.
 */
export function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#f6f7fb] text-slate-900">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<EventsPage />} />
              <Route path="/bookings" element={<MyBookingsPage />} />
            </Route>

            <Route element={<AdminRoute />}>
              <Route path="/admin/events" element={<AdminEventsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

export default App;
