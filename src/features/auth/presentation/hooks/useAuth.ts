// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: src/features/auth/presentation/hooks/useAuth.ts
//
// Cambio: Una sola línea — importar AppwriteAuthRepository en lugar de
//         SupabaseAuthRepository. Toda la lógica del hook queda igual.
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LoginUseCase } from "@features/auth/application/use-cases/LoginUseCase";
import { RegisterUseCase } from "@features/auth/application/use-cases/RegisterUseCase";

// ↓ ÚNICO CAMBIO: importar el nuevo repositorio de Appwrite
import { AppwriteAuthRepository } from "@features/auth/infrastructure/repositories/AppwriteAuthRepository";

import { useAuthStore } from "../store/authStore";

type RegisterDto = {
  email:    string;
  password: string;
  username: string;
  role:     "seller" | "client";
};

// ↓ Inyección de dependencia: solo cambia la implementación concreta
const authRepo        = new AppwriteAuthRepository();
const loginUseCase    = new LoginUseCase(authRepo);
const registerUseCase = new RegisterUseCase(authRepo);

export function useAuth() {
  const { user, setUser } = useAuthStore();
  const router = useRouter();

  // Todo lo de abajo es exactamente igual que antes — no toca el dominio
  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      loginUseCase.execute(email, password),
    onSuccess: (user) => {
      setUser(user);
      router.replace("/(app)");
    },
  });

  const registerMutation = useMutation({
    mutationFn: ({ email, password, username, role }: RegisterDto) =>
      registerUseCase.execute(email, password, username, role),
    onSuccess: (user) => {
      if ((user as any).needsVerification) return;
      setUser(user);
      router.replace("/(app)");
    },
  });

  const logout = async () => {
    try {
      await authRepo.logout();
    } finally {
      setUser(null);
      router.replace("/(auth)/login");
    }
  };

  return {
    user,
    login:     loginMutation.mutate,
    register:  registerMutation.mutate,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    error:     loginMutation.error?.message ?? registerMutation.error?.message ?? null,
  };
}