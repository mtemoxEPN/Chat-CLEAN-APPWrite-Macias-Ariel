// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: src/features/chat/presentation/hooks/useRooms.ts
//
// Cambio: Una sola línea — AppwriteChatRepository en lugar de Supabase.
// ─────────────────────────────────────────────────────────────────────────────

import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { CreateRoomUseCase } from "@features/chat/application/use-cases/CreateRoomUseCase";
import { Room } from "@features/chat/domain/entities/Message";

// ↓ ÚNICO CAMBIO: nuevo repositorio
import { AppwriteChatRepository } from "@features/chat/infrastructure/repositories/AppwriteChatRepository";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const chatRepo        = new AppwriteChatRepository();
const createRoomUseCase = new CreateRoomUseCase(chatRepo);

export function useRooms() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const { data: rooms = [], isLoading, error } = useQuery({
    queryKey: ["rooms"],
    queryFn:  () => chatRepo.getRooms(),
    enabled:  !!user,
  });

  const createMutation = useMutation({
    mutationFn: ({
      name, productName, productDescription, productPrice,
    }: {
      name:               string;
      productName?:       string;
      productDescription?: string;
      productPrice?:      number;
    }) => createRoomUseCase.execute(name, user!.id, productName, productDescription, productPrice),
    onSuccess: (newRoom) => {
      queryClient.setQueryData(["rooms"], (old: Room[]) => [newRoom, ...(old ?? [])]);
    },
  });

  return {
    rooms,
    isLoading,
    error:       error?.message ?? null,
    createRoom: (
      name:               string,
      productName?:       string,
      productDescription?: string,
      productPrice?:      number,
      options?:           { onSuccess?: () => void },
    ) => createMutation.mutate({ name, productName, productDescription, productPrice }, options),
    isCreating:  createMutation.isPending,
    createError: createMutation.error?.message ?? null,
  };
}