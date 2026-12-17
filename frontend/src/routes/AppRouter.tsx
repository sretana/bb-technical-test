import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { PublicRoute } from "./PublicRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { SessionBoundary } from "./SessionBoundary";

import { AppLayout } from "../shared/layouts/AppLayout";

import { LoginPage } from "../features/auth/pages/LoginPage";
import { RegisterPage } from "../features/auth/pages/RegisterPage";

import { RequestListPage } from "../features/requests/pages/RequestListPage";
import { RequestCreatePage } from "../features/requests/pages/RequestCreatePage";
import { RequestDetailPage } from "../features/requests/pages/RequestDetailPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <SessionBoundary>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/register"
              element={<RegisterPage />}
            />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route
                path="/solicitudes"
                element={<RequestListPage />}
              />

              <Route
                path="/solicitudes/nueva"
                element={<RequestCreatePage />}
              />

              <Route
                path="/solicitudes/:id"
                element={<RequestDetailPage />}
              />
            </Route>
          </Route>

          <Route
            path="/"
            element={<Navigate to="/solicitudes" replace />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </SessionBoundary>
    </BrowserRouter>
  );
}