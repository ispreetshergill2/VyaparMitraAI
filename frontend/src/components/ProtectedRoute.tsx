
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./ui/Loader";
import { useEffect, useState } from "react";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const [minimumTimePassed, setMinimumTimePassed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinimumTimePassed(true);
    }, 900);

    return () => window.clearTimeout(timer);
  }, []);

  if (loading || !minimumTimePassed) {
    return <Loader message="Loading VyaparMitra AI..." />;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
