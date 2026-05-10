import { Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar"
import ProtectedRoute from "./components/ProtectedRoute"
import RoleRoute from "./components/RoleRoute"
import HomeDashboardPage from "./pages/HomeDashboardPage"
import BrowseEventsPage from "./pages/BrowseEventsPage"
import AboutPage from "./pages/AboutPage"
import EventDetailsPage from "./pages/EventDetailsPage"
import EventFormPage from "./pages/EventFormPage"
import ProfilePage from "./pages/ProfilePage"
import AdminDashboardPage from "./pages/AdminDashboardPage"
import UserPreferencesPage from "./pages/UserPreferencesPage"
import SavedEventsPage from "./pages/SavedEventsPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"
import NotFoundPage from "./pages/NotFoundPage"

export default function App() {
  return (
    <div className="container">
      <Navbar />

      <Routes>
        <Route path="/" element={<HomeDashboardPage />} />
        <Route
          path="/browse"
          element={
            <ProtectedRoute>
              <BrowseEventsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/events/:id"
          element={
            <ProtectedRoute>
              <EventDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/event-form"
          element={
            <ProtectedRoute>
              <RoleRoute roles={["host", "admin"]}>
                <EventFormPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/preferences"
          element={
            <ProtectedRoute>
              <UserPreferencesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved-events"
          element={
            <ProtectedRoute>
              <SavedEventsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute roles={["admin"]}>
                <AdminDashboardPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}
