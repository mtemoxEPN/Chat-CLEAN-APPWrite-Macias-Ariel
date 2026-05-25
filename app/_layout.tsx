// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: app/_layout.tsx
//
// Cambios:
//   1. Importar AppwriteAuthRepository en lugar de SupabaseAuthRepository
//   2. Reemplazar supabase.auth.onAuthStateChange → client.subscribe() de Appwrite
//      para detectar cambios de sesión en tiempo real.
//   El resto (QueryClientProvider, AuthGuard, routing) es idéntico.
// ─────────────────────────────────────────────────────────────────────────────

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";

// ↓ CAMBIO 1: cliente Appwrite en lugar de Supabase
import client from "@shared/infrastructure/appwrite/client";

// ↓ CAMBIO 2: nuevo repositorio de autenticación
import { AppwriteAuthRepository } from "@features/auth/infrastructure/repositories/AppwriteAuthRepository";

import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { requestNotificationPermissions } from "@shared/infrastructure/notifications/NotificationService";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

// ↓ Misma inyección, diferente implementación concreta
const authRepo = new AppwriteAuthRepository();

function AuthGuard() {
  const { user, setUser } = useAuthStore();
  const segments = useSegments();
  const router   = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Restaurar sesión existente al arrancar la app (igual que antes)
    async function restoreSession() {
      const currentUser = await authRepo.getCurrentUser();
      setUser(currentUser);
      setIsReady(true);
    }
    restoreSession();

    // ── CAMBIO 3: Appwrite Realtime para detectar cambios de sesión ──────
    // Supabase: supabase.auth.onAuthStateChange((_event, session) => {...})
    // Appwrite: client.subscribe() escucha el canal "account"
    const unsubscribe = client.subscribe("account", async (response) => {
      // El evento "users.*.sessions.*.create" indica login exitoso
      // El evento "users.*.sessions.*.delete" indica logout
      const events = response.events as string[];

      if (events.some((e) => e.includes("sessions.*.create"))) {
        const currentUser = await authRepo.getCurrentUser();
        setUser(currentUser);
      } else if (events.some((e) => e.includes("sessions.*.delete"))) {
        setUser(null);
      }
      setIsReady(true);
    });

    requestNotificationPermissions();

    // Limpieza al desmontar (mismo patrón que subscription.unsubscribe())
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isReady) return;
    const inAuth = segments[0] === "(auth)";
    if (!user && !inAuth) router.replace("/(auth)/login");
    if (user && inAuth)  router.replace("/(app)");
  }, [user, segments, isReady]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGuard />
    </QueryClientProvider>
  );
}