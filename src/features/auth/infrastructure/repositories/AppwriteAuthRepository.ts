// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: src/features/auth/infrastructure/repositories/AppwriteAuthRepository.ts
//
// Este archivo es el ÚNICO cambio de la capa de autenticación.
// Implementa la misma interfaz IAuthRepository que antes usaba Supabase.
// Los casos de uso (LoginUseCase, RegisterUseCase) y los hooks (useAuth)
// NO se modifican — solo inyectamos este repo en lugar del anterior.
// ─────────────────────────────────────────────────────────────────────────────

import { ID, Query } from "react-native-appwrite";
import { account, databases, DB_ID } from "@shared/infrastructure/appwrite/client";
import { User } from "@features/auth/domain/entities/User";
import { IAuthRepository } from "@features/auth/domain/repositories/IAuthRepository";

// Colección donde guardamos el perfil extendido (username, role, avatarUrl)
const PROFILES = "profiles";

export class AppwriteAuthRepository implements IAuthRepository {

  // ── Login ────────────────────────────────────────────────────────────────
  // Supabase: supabase.auth.signInWithPassword({ email, password })
  // Appwrite: account.createEmailPasswordSession(email, password)
  async login(email: string, password: string): Promise<User> {
    // 1. Crear sesión (equivale a signInWithPassword)
    await account.createEmailPasswordSession(email, password);

    // 2. Obtener datos de la cuenta Appwrite
    const acc = await account.get();

    // 3. Leer el perfil extendido desde la colección "profiles"
    const profileDocs = await databases.listDocuments(DB_ID, PROFILES, [
      Query.equal("userId", acc.$id),
    ]);
    const profile = profileDocs.documents[0];

    return {
      id: acc.$id,
      email: acc.email,
      username: profile?.username ?? "",
      avatarUrl: profile?.avatarUrl ?? undefined,
      role: profile?.role ?? "client",
    };
  }

  // ── Register ─────────────────────────────────────────────────────────────
  // Supabase: supabase.auth.signUp() + upsert en "profiles"
  // Appwrite: account.create() + databases.createDocument() en "profiles"
  async register(
    email: string,
    password: string,
    username: string,
    role: "seller" | "client" = "client",
  ): Promise<User> {
    const acc = await account.create(ID.unique(), email, password, username);

    try {
      await databases.createDocument(DB_ID, PROFILES, ID.unique(), {
        userId: acc.$id,
        username,
        role,
      });
    } catch (profileError) {
      // Si falla crear el perfil, eliminamos la cuenta para no dejar usuarios huérfanos
      await account.deleteIdentity(acc.$id);
      throw profileError;
    }

    return {
      id: acc.$id,
      email: acc.email,
      username,
      role,
    };
  }

  // ── Logout ───────────────────────────────────────────────────────────────
  // Supabase: supabase.auth.signOut()
  // Appwrite: account.deleteSession("current")
  async logout(): Promise<void> {
    await account.deleteSession("current");
  }

  // ── getCurrentUser ───────────────────────────────────────────────────────
  // Supabase: supabase.auth.getUser() + select de "profiles"
  // Appwrite: account.get() + listDocuments en "profiles"
  async getCurrentUser(): Promise<User | null> {
    try {
      const acc = await account.get();

      const profileDocs = await databases.listDocuments(DB_ID, PROFILES, [
        Query.equal("userId", acc.$id),
      ]);
      const profile = profileDocs.documents[0];

      return {
        id: acc.$id,
        email: acc.email,
        username: profile?.username ?? "",
        avatarUrl: profile?.avatarUrl ?? undefined,
        role: profile?.role ?? "client",
      };
    } catch {
      // No hay sesión activa → usuario no autenticado
      return null;
    }
  }
}