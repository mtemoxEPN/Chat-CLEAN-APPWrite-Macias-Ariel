// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: src/features/chat/infrastructure/repositories/AppwriteChatRepository.ts
//
// Implementa IChatRepository usando Appwrite Databases + Realtime.
// La interfaz del dominio no cambia ni una línea. Solo este archivo es nuevo.
//
// Equivalencias clave:
//   supabase.from("rooms").select()          → databases.listDocuments()
//   supabase.from("rooms").insert()          → databases.createDocument()
//   supabase.channel().on("INSERT")          → realtime.subscribe()
//   supabase.storage.from().upload()         → storage.createFile()
// ─────────────────────────────────────────────────────────────────────────────

import { ID, Query } from "react-native-appwrite";
import {
  databases,
  realtime,
  DB_ID,
  ROOMS_COLLECTION,
  MESSAGES_COLLECTION,
} from "@shared/infrastructure/appwrite/client";
import { Message, Room } from "@features/chat/domain/entities/Message";
import { IChatRepository } from "@features/chat/domain/repositories/IChatRepository";

export class AppwriteChatRepository implements IChatRepository {

  // ── getRooms ─────────────────────────────────────────────────────────────
  // Supabase: supabase.from("rooms").select("*").order("created_at", desc)
  // Appwrite: databases.listDocuments() con Query.orderDesc
  async getRooms(): Promise<Room[]> {
    const res = await databases.listDocuments(DB_ID, ROOMS_COLLECTION, [
      Query.orderDesc("$createdAt"),
      Query.limit(100),
    ]);
    return res.documents.map(this.mapRoom);
  }

  // ── createRoom ───────────────────────────────────────────────────────────
  // Supabase: supabase.from("rooms").insert({ name, created_by, ... })
  // Appwrite: databases.createDocument(DB_ID, ROOMS_COLLECTION, ID.unique(), data)
  async createRoom(
    name:                string,
    userId:              string,
    productName?:        string,
    productDescription?: string,
    productPrice?:       number,
  ): Promise<Room> {
    const doc = await databases.createDocument(
      DB_ID,
      ROOMS_COLLECTION,
      ID.unique(), // Appwrite genera el ID automáticamente (antes era auto en Supabase)
      {
        name,
        createdBy:          userId,
        productName:        productName        ?? null,
        productDescription: productDescription ?? null,
        productPrice:       productPrice       ?? null,
      },
    );
    return this.mapRoom(doc);
  }

  // ── getMessages ──────────────────────────────────────────────────────────
  // Supabase: supabase.from("messages").select("..., profiles(username,role)")
  //           con JOIN automático por foreign key
  // Appwrite: No hay JOINs. Hacemos dos llamadas: mensajes + perfiles en paralelo.
  async getMessages(roomId: string): Promise<Message[]> {
    const res = await databases.listDocuments(DB_ID, MESSAGES_COLLECTION, [
      Query.equal("roomId", roomId),
      Query.orderAsc("$createdAt"),
      Query.limit(50),
    ]);

    // Enricher: buscar usernames en paralelo para todos los mensajes
    const messages = await Promise.all(
      res.documents.map(async (doc) => {
        const profile = await this.getProfile(doc.userId);
        return this.mapMessage(doc, profile);
      }),
    );
    return messages;
  }

  // ── sendMessage ──────────────────────────────────────────────────────────
  // Supabase: supabase.from("messages").insert().select("..., profiles(...)")
  // Appwrite: createDocument + lookup de perfil separado
  async sendMessage(
    roomId:    string,
    userId:    string,
    content:   string,
    imageUrl?: string,
  ): Promise<Message> {
    const doc = await databases.createDocument(
      DB_ID,
      MESSAGES_COLLECTION,
      ID.unique(),
      {
        roomId,
        userId,
        content,
        imageUrl: imageUrl ?? null,
      },
    );
    const profile = await this.getProfile(userId);
    return this.mapMessage(doc, profile);
  }

  // ── subscribeToRoom ───────────────────────────────────────────────────────
  // Supabase: supabase.channel(`room:${roomId}`).on("postgres_changes", ...)
  // Appwrite: realtime.subscribe() con el canal de colección filtrado por roomId
  //
  // El canal Appwrite usa el formato:
  //   "databases.<DB_ID>.collections.<COL_ID>.documents"
  subscribeToRoom(roomId: string, onMessage: (msg: Message) => void): () => void {
    const channel = `databases.${DB_ID}.collections.${MESSAGES_COLLECTION}.documents`;

    const unsubscribe = realtime.subscribe(channel, async (response) => {
      // Solo procesar eventos de creación (INSERT), igual que antes
      if (!response.events.includes("databases.*.collections.*.documents.*.create")) {
        return;
      }

      const payload = response.payload as any;

      // Filtrar solo mensajes del room actual (Appwrite no filtra en el canal)
      if (payload.roomId !== roomId) return;

      const profile = await this.getProfile(payload.userId);
      onMessage(this.mapMessage(payload, profile));
    });

    // Devolver función de limpieza (mismo contrato que Supabase)
    return () => unsubscribe();
  }

  // ── Helpers privados ─────────────────────────────────────────────────────

  /** Obtiene username y role de la colección "profiles" por userId */
  private async getProfile(
    userId: string,
  ): Promise<{ username: string; role: string } | null> {
    try {
      const res = await databases.listDocuments(DB_ID, "profiles", [
        Query.equal("userId", userId),
        Query.limit(1),
      ]);
      const doc = res.documents[0];
      return doc ? { username: doc.username, role: doc.role } : null;
    } catch {
      return null;
    }
  }

  /** Convierte documento Appwrite → entidad Room del dominio */
  private mapRoom = (doc: any): Room => ({
    id:                 doc.$id,          // Appwrite usa $id en lugar de id
    name:               doc.name,
    createdBy:          doc.createdBy,
    createdAt:          new Date(doc.$createdAt), // Appwrite: $createdAt
    productName:        doc.productName        ?? undefined,
    productDescription: doc.productDescription ?? undefined,
    productPrice:       doc.productPrice       ?? undefined,
  });

  /** Convierte documento Appwrite → entidad Message del dominio */
  private mapMessage = (
    doc: any,
    profile: { username: string; role: string } | null,
  ): Message => ({
    id:             doc.$id,
    roomId:         doc.roomId,
    userId:         doc.userId,
    content:        doc.content,
    createdAt:      new Date(doc.$createdAt ?? doc.createdAt),
    authorUsername: profile?.username,
    authorRole:     (profile?.role ?? "client") as "seller" | "client",
    imageUrl:       doc.imageUrl ?? undefined,
  });
}