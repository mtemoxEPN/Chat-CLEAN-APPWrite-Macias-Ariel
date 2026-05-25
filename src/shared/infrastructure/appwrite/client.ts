// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: src/shared/infrastructure/appwrite/client.ts
//
// ¿Qué cambia? Antes usábamos createClient() de @supabase/supabase-js.
// Ahora inicializamos el SDK de Appwrite (Client + Account + Databases + Storage
// + Realtime). El resto de la arquitectura (dominio, casos de uso, hooks) no
// se toca en absoluto — eso es la ventaja de Clean Architecture.
// ─────────────────────────────────────────────────────────────────────────────

import { Client, Account, Databases, Storage, Realtime } from "react-native-appwrite";
import * as SecureStore from "expo-secure-store";

export const APPWRITE_ENDPOINT   = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!;
export const APPWRITE_PROJECT    = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;
export const DB_ID               = process.env.EXPO_PUBLIC_APPWRITE_DB_ID!;
export const ROOMS_COLLECTION    = "rooms";
export const MESSAGES_COLLECTION = "messages";
export const STORAGE_BUCKET      = "chat-images";

// Appwrite Realtime busca localStorage globalmente.
// Lo simulamos con un Map en memoria — suficiente para mantener
// la sesión activa durante el uso de la app.
const memoryStorage = new Map<string, string>();

if (typeof localStorage === "undefined") {
  (global as any).localStorage = {
    getItem:    (key: string): string | null => memoryStorage.get(key) ?? null,
    setItem:    (key: string, value: string): void => { memoryStorage.set(key, value); },
    removeItem: (key: string): void => { memoryStorage.delete(key); },
  };
}

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT);

export const account   = new Account(client);
export const databases = new Databases(client);
export const storage   = new Storage(client);
export const realtime  = new Realtime(client);

export default client;