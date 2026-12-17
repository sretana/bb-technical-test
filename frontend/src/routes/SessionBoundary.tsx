import type { ReactNode } from "react";
import { useAuth } from "../features/auth/hooks/useAuth";

interface SessionBoundaryProps {
  children: ReactNode;
}

export function SessionBoundary({ children }: SessionBoundaryProps) {
  const { isLoading, sessionError, refreshSession } = useAuth();

  if (isLoading) {
    return <p role="status">Verificando sesión...</p>;
  }

  if (sessionError) {
    return (
      <div>
        <p role="alert">{sessionError}</p>

        <button type="button" onClick={refreshSession}>
          Reintentar
        </button>
      </div>
    );
  }

  return <>{children}</>;
}