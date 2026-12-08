import React, { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuroraBackground } from "./components/AuroraBackground";
import { Navbar } from "./components/Navbar";
import { ToastContainer } from "./components/ToastContainer";
import { DashboardPage } from "./pages/DashboardPage";
import { LandingPage } from "./pages/LandingPage";
import { ResultsPage } from "./pages/ResultsPage";
import { API_BASE_URL, checkBackendHealth } from "./services/api";
import type {
  BackendHealthStatus,
  ToastMessage,
  VerificationResult,
} from "./types/truthlens";

export const App: React.FC = () => {
  const [health, setHealth] = useState<BackendHealthStatus>({
    state: "checking",
    url: `${API_BASE_URL}/api/health`,
    detail: "Checking connection to FastAPI backend…",
  });

  const [results, setResults] = useState<VerificationResult[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (
      tone: ToastMessage["tone"],
      title: string,
      description?: string
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshHealth = useCallback(async () => {
    setHealth((prev) => ({
      ...prev,
      state: "checking",
      detail: "Checking connection to FastAPI backend…",
    }));
    const status = await checkBackendHealth();
    setHealth(status);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkBackendHealth(controller.signal).then((status) => {
      if (!controller.signal.aborted) {
        setHealth(status);
      }
    });
    return () => controller.abort();
  }, []);

  const handleAddResult = useCallback((result: VerificationResult) => {
    setResults((prev) => [result, ...prev]);
  }, []);

  const handleClearResults = useCallback(() => {
    setResults([]);
    pushToast("info", "Session log cleared");
  }, [pushToast]);

  return (
    <BrowserRouter>
      <div className="relative min-h-screen text-[#475569]">
        <AuroraBackground />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar health={health} onRefreshHealth={refreshHealth} />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage health={health} />} />
              <Route
                path="/dashboard"
                element={
                  <DashboardPage
                    health={health}
                    onRefreshHealth={refreshHealth}
                    results={results}
                    onAddResult={handleAddResult}
                    onClearResults={handleClearResults}
                    onNotify={pushToast}
                  />
                }
              />
              <Route
                path="/results"
                element={
                  <ResultsPage
                    results={results}
                    onClearResults={handleClearResults}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="px-4 pb-6 sm:px-6">
            <div className="glass-panel mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 rounded-2xl px-5 py-3.5 text-xs text-[#64748B] sm:flex-row">
              <span>TruthLens · Detect. Verify. Understand.</span>
              <span>
                Media authenticity and claim fact-checking are distinct checks.
              </span>
            </div>
          </footer>
        </div>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </BrowserRouter>
  );
};

export default App;