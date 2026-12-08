import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import Navbar from "./components/Navbar";
import AuroraBackground from "./components/AuroraBackground";
import Loader from "./components/ui/Loader";

function PublicLayout({
  children,
  showNavbar = false,
}: {
  children: React.ReactNode;
  showNavbar?: boolean;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07111F] text-white">
      <AuroraBackground />
      {showNavbar && <Navbar />}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function HomeRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
<Loader message="Loading VyaparMitra AI..." />
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <PublicLayout showNavbar>
      <LandingPage />
    </PublicLayout>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
      <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
