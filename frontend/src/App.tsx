
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AuroraBackground from "./components/AuroraBackground";
import Loader from "./components/ui/Loader";

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07111F] text-white">
      <AuroraBackground />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

function LoginRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader message="Loading VyaparMitra AI..." />;
  }

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <PublicLayout>
      <LoginPage />
    </PublicLayout>
  );
}

function RegisterRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader message="Loading VyaparMitra AI..." />;
  }

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <PublicLayout>
      <RegisterPage />
    </PublicLayout>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/register" element={<RegisterRoute />} />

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
