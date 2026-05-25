// ─────────────────────────────────────────────────────────────────────────────
// MIGRACIÓN SUPABASE → APPWRITE
// Archivo: src/shared/infrastructure/appwrite/StorageService.ts
//
// Antes: supabase.storage.from("chat-images").upload(path, decode(base64))
// Ahora: storage.createFile(bucketId, ID.unique(), file)
//
// La firma pública (pickAndUploadImage) es idéntica — los componentes de
// presentación (ChatScreen) no cambian.
// ─────────────────────────────────────────────────────────────────────────────

import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { ID } from "react-native-appwrite";
import { storage, APPWRITE_ENDPOINT, APPWRITE_PROJECT, STORAGE_BUCKET } from "./client";

export async function pickAndUploadImage(): Promise<string | null> {
  // Pedir permiso (igual que antes)
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") {
    throw new Error("Se necesita permiso para acceder a la galería");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 0.7,
    base64: true,
  });

  if (result.canceled || !result.assets?.length) return null;

  const asset = result.assets[0];

  // ── Leer base64 del asset ────────────────────────────────────────────────
  let base64: string;
  if (asset.base64) {
    base64 = asset.base64;
  } else if (asset.uri) {
    base64 = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } else {
    throw new Error("No se pudo obtener la imagen");
  }

  const ext      = asset.uri?.split(".").pop()?.toLowerCase() ?? "jpg";
  const mimeType = `image/${ext}`;
  const fileId   = ID.unique(); // Appwrite necesita un ID único para cada archivo

  // ── Subir a Appwrite Storage ──────────────────────────────────────────────
  // Appwrite Storage.createFile espera un objeto tipo File/Blob.
  // En React Native construimos el objeto manualmente con uri + type + name.
  const file = {
    uri:  asset.uri,
    type: mimeType,
    name: `${fileId}.${ext}`,
    size: asset.fileSize ?? 0,
  } as any; // react-native-appwrite acepta este formato

  await storage.createFile(STORAGE_BUCKET, fileId, file);

  // ── Construir URL pública ─────────────────────────────────────────────────
  // Supabase: data.publicUrl directo del SDK
  // Appwrite: URL construida manualmente con endpoint + projectId + fileId
  const publicUrl =
    `${APPWRITE_ENDPOINT}/storage/buckets/${STORAGE_BUCKET}` +
    `/files/${fileId}/view?project=${APPWRITE_PROJECT}`;

  return publicUrl;
}