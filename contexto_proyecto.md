# Contexto Completo del Proyecto CV-CREATOR-APP


================================================
📄 ARCHIVO: .claude\settings.json
================================================

{
  "enabledPlugins": {
    "expo@claude-plugins-official": true
  }
}


================================================
📄 ARCHIVO: .env
================================================

EXPO_PUBLIC_SUPABASE_URL="https://vauleodjbthbocismnqb.supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="sb_publishable_hDgFcwVt46uPDegLkC2xSg_L2T5nnv9"

================================================
📄 ARCHIVO: .gitignore
================================================

# Learn more https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files

# dependencies
node_modules/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts

# Native
.kotlin/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env*.local

# typescript
*.tsbuildinfo

app-example

# generated native folders
/ios
/android
.env



================================================
📄 ARCHIVO: AGENTS.md
================================================

# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.


================================================
📄 ARCHIVO: app\(app)\chat\[roomId].tsx
================================================

import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { Message } from "@features/chat/domain/entities/Message";
import { useChat } from "@features/chat/presentation/hooks/useChat";
import { pickAndUploadImage } from "@shared/infrastructure/supabase/StorageService";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ChatScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { messages, sendMessage, isLoading } = useChat(roomId);
  const user = useAuthStore((s) => s.user);
  const isSeller = user?.role === "seller";
  const [input, setInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const handleSend = useCallback(() => {
    if (!input.trim()) return;
    sendMessage({ content: input.trim() });
    setInput("");
  }, [input, sendMessage]);

  const handleImagePick = useCallback(async () => {
    try {
      setIsUploading(true);
      const imageUrl = await pickAndUploadImage();
      if (imageUrl) sendMessage({ content: "", imageUrl });
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsUploading(false);
    }
  }, [sendMessage]);

  const renderMsg = ({ item }: { item: Message }) => {
    const isOwn = item.userId === user?.id;
    const initials = (item.authorUsername ?? "?").charAt(0).toUpperCase();

    return (
      <View style={[styles.row, isOwn && styles.rowOwn]}>
        {/* Avatar de otros usuarios */}
        {!isOwn && (
          <View style={[
            styles.avatar,
            item.authorRole === "seller" ? styles.avatarSeller : styles.avatarClient
          ]}>
            <Text style={styles.avatarText}>
              {item.authorRole === "seller" ? "🏪" : "🛒"}
            </Text>
          </View>
        )}

        <View style={[
          styles.bubble,
          isOwn
            ? (isSeller ? styles.sellerBubble : styles.clientBubble)
            : styles.otherBubble
        ]}>
          {!isOwn && (
            <Text style={styles.author}>{item.authorUsername}</Text>
          )}

          {item.imageUrl && (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.msgImage}
              resizeMode="cover"
            />
          )}

          {!!item.content && (
            <Text style={[styles.msgText, isOwn && styles.msgTextOwn]}>
              {item.content}
            </Text>
          )}

          <Text style={[styles.time, isOwn && styles.timeOwn]}>
            {item.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={DARK} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMsg}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
      />

      {/* Input bar */}
      <View style={styles.inputBar}>
        {/* Botón imagen */}
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={handleImagePick}
          disabled={isUploading}
          activeOpacity={0.7}
        >
          {isUploading ? (
            <ActivityIndicator size="small" color={DARK} />
          ) : (
            <Text style={styles.attachIcon}>⊕</Text>
          )}
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Message..."
          placeholderTextColor="#9ca3af"
          multiline
          maxLength={500}
        />

        <TouchableOpacity
          style={[styles.sendBtn, !input.trim() && styles.sendBtnOff]}
          onPress={handleSend}
          disabled={!input.trim()}
          activeOpacity={0.85}
        >
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const DARK = "#000";
const ACCENT = "#6c63ff";
const SELLER_CLR = "#f59e0b";
const GRAY_MID = "rgba(255,255,255,0.4)";
const GRAY_LIGHT = "#0a0a0a";
const GRAY_300 = "rgba(255,255,255,0.1)";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: GRAY_LIGHT },
  messagesList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },

  // Filas de mensajes
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  rowOwn: { justifyContent: "flex-end" },

  // Avatar
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: DARK,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  avatarText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  // Burbujas
  bubble: {
    maxWidth: "75%",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ownBubble: {
    backgroundColor: DARK,
    borderBottomRightRadius: 4,
  },
  sellerBubble: { backgroundColor: SELLER_CLR, borderBottomRightRadius: 4 },
  clientBubble: { backgroundColor: ACCENT, borderBottomRightRadius: 4 },
  otherBubble: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  avatarSeller: { backgroundColor: SELLER_CLR },
  avatarClient: { backgroundColor: ACCENT },

  author: {
    fontSize: 11, fontWeight: "600",
    color: "rgba(255,255,255,0.4)",
    marginBottom: 4, letterSpacing: 0.3,
  },
  msgText: { fontSize: 15, color: "#fff", lineHeight: 20 },
  msgTextOwn: { color: "#fff" },
  time: { fontSize: 10, color: "#9ca3af", marginTop: 4, alignSelf: "flex-end" },
  timeOwn: { color: "rgba(255,255,255,0.5)" },
  msgImage: {
    width: 200,
    height: 150,
    borderRadius: 10,
    marginBottom: 4,
  },

  // Input bar
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "rgba(0,0,0,0.9)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    gap: 8,
  },
  attachBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    justifyContent: "center", alignItems: "center",
  },
  attachIcon: { fontSize: 20, color: "rgba(255,255,255,0.7)" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 15,
    color: "#fff",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#fff",
    justifyContent: "center", alignItems: "center",
  },
  sendBtnOff: { backgroundColor: "rgba(255,255,255,0.1)" },
  sendIcon: { color: "#000", fontSize: 18, fontWeight: "600" },
});

================================================
📄 ARCHIVO: app\(app)\index.tsx
================================================

import { Room } from "@features/chat/domain/entities/Message";
import { useRooms } from "@features/chat/presentation/hooks/useRooms";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@features/auth/presentation/store/authStore";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RoomsScreen() {
  const { rooms, isLoading, createRoom, isCreating, createError } = useRooms();
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");

  const user = useAuthStore((s) => s.user);
  const isSeller = user?.role === "seller";

  const handleCreate = () => {
    if (!roomName.trim() || isCreating) return;
    createRoom(roomName.trim(), productName.trim(), productDescription.trim(), parseFloat(productPrice) || undefined, {
      onSuccess: () => {
        setRoomName("");
        setProductName("");
        setProductDescription("");
        setProductPrice("");
        setModalVisible(false);
      },
    });
  };

  const renderRoom = ({ item, index }: { item: Room; index: number }) => (
    <TouchableOpacity
      style={styles.roomItem}
      onPress={() => router.push(`/chat/${item.id}`)}
      activeOpacity={0.7}
    >
      {/* Avatar inicial */}
      <View style={[styles.roomAvatar, item.productName ? styles.roomAvatarProduct : null]}>
        <Text style={styles.roomAvatarText}>
          {item.productName ? "🛍" : item.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.roomInfo}>
        <Text style={styles.roomName}>{item.name}</Text>
        {item.productName && (
          <Text style={styles.roomProduct}>📦 {item.productName}</Text>
        )}
        {item.productPrice && (
          <Text style={styles.roomPrice}>${item.productPrice.toFixed(2)}</Text>
        )}
        {!item.productName && (
          <Text style={styles.roomDate}>
            {item.createdAt.toLocaleDateString("es-ES", { month: "short", day: "numeric" })}
          </Text>
        )}
      </View>

      <Text style={styles.roomChevron}>›</Text>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={DARK} />
        <Text style={styles.loadingText}>Loading rooms...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Subheader */}
      <View style={styles.subheader}>
        <View>
          <Text style={styles.subheaderLabel}>CANALES DE PRODUCTOS</Text>
          <Text style={styles.subheaderRole}>
            {isSeller ? "🏪 Modo Vendedor" : "🛒 Modo Cliente"}
          </Text>
        </View>
        <View style={[styles.roleBadge, isSeller ? styles.roleBadgeSeller : styles.roleBadgeClient]}>
          <Text style={styles.roleBadgeText}>{rooms.length}</Text>
        </View>
      </View>

      <FlatList
        data={rooms}
        keyExtractor={(r) => r.id}
        renderItem={renderRoom}
        contentContainerStyle={rooms.length === 0 ? { flex: 1 } : { paddingBottom: 100 }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.emptyIcon}>✦</Text>
            <Text style={styles.emptyTitle}>No channels yet</Text>
            <Text style={styles.emptySubtitle}>Create one to start chatting</Text>
          </View>
        }
      />

      {/* FAB */}
      {isSeller && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}

      {/* Modal crear sala */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.dialog}>
            <Text style={styles.dialogLabel}>NEW CHANNEL</Text>
            <Text style={styles.dialogTitle}>Name your</Text>
            <Text style={styles.dialogTitleDark}>channel.</Text>

            {createError && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{createError}</Text>
              </View>
            )}

            <TextInput
              style={styles.dialogInput}
              placeholder="e.g. general, soporte-ventas"
              placeholderTextColor="#9ca3af"
              value={roomName}
              onChangeText={setRoomName}
              autoFocus
              maxLength={50}
            />

            <TextInput
              style={styles.dialogInput}
              placeholder="Nombre del producto (ej: iPhone 15)"
              placeholderTextColor="#9ca3af"
              value={productName}
              onChangeText={setProductName}
              maxLength={80}
            />
            <TextInput
              style={styles.dialogInput}
              placeholder="Descripción breve"
              placeholderTextColor="#9ca3af"
              value={productDescription}
              onChangeText={setProductDescription}
              maxLength={120}
            />
            <TextInput
              style={styles.dialogInput}
              placeholder="Precio (ej: 299.99)"
              placeholderTextColor="#9ca3af"
              value={productPrice}
              onChangeText={setProductPrice}
              keyboardType="decimal-pad"
              maxLength={10}
            />

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.dialogCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.dialogCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dialogCreate, isCreating && { opacity: 0.6 }]}
                onPress={handleCreate}
                disabled={isCreating}
              >
                {isCreating ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.dialogCreateText}>Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const DARK = "#000000";
const ACCENT = "rgba(255,255,255,0.9)";
const GRAY_MID = "rgba(255,255,255,0.45)";
const GRAY_LIGHT = "#0a0a0a";
const GRAY_300 = "rgba(255,255,255,0.1)";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  subheader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  subheaderLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 2.5,
  },
  subheaderCount: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
    backgroundColor: DARK,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
    overflow: "hidden",
  },

  centered: { flex: 1, justifyContent: "center", alignItems: "center", gap: 8 },
  loadingText: { color: "rgba(255,255,255,0.4)", fontSize: 14, marginTop: 8 },
  emptyIcon: { fontSize: 32, color: "rgba(255,255,255,0.15)", marginBottom: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "300", color: "#fff" },
  emptySubtitle: { fontSize: 14, color: "rgba(255,255,255,0.4)" },

  roomItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "transparent",
    gap: 14,
  },
  roomAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: DARK,
    justifyContent: "center",
    alignItems: "center",
  },
  roomAvatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  roomInfo: { flex: 1 },
  roomName: { fontSize: 16, fontWeight: "500", color: "#fff" },
  roomDate: { fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 2 },
  roomChevron: { fontSize: 22, color: "rgba(255,255,255,0.2)", fontWeight: "300" },
  separator: { height: 1, backgroundColor: "rgba(255,255,255,0.06)", marginLeft: 78 },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 28,
    backgroundColor: "#fff",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: { color: "#000", fontSize: 28, lineHeight: 32 },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
    padding: 16,
  },
  dialog: {
    backgroundColor: "rgba(15,15,15,0.97)",
    borderRadius: 24,
    padding: 28,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  dialogLabel: {
    fontSize: 10, fontWeight: "600",
    color: "rgba(255,255,255,0.35)", letterSpacing: 2, marginBottom: 8,
  },
  dialogTitle: {
    fontSize: 32, fontWeight: "300",
    color: "rgba(255,255,255,0.35)", letterSpacing: -1, lineHeight: 36,
  },
  dialogTitleDark: {
    fontSize: 32, fontWeight: "600",
    color: "#fff", letterSpacing: -1, lineHeight: 36,
    marginTop: -4, marginBottom: 20,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#ef4444",
  },
  errorText: { color: "#dc2626", fontSize: 13 },
  dialogInput: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#fff",
    marginBottom: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  dialogActions: { flexDirection: "row", gap: 10 },
  dialogCancel: {
    flex: 1, paddingVertical: 14, borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
  },
  dialogCancelText: { color: "rgba(255,255,255,0.7)", fontWeight: "500", fontSize: 15 },
  dialogCreate: {
    flex: 1, paddingVertical: 14, borderRadius: 100,
    backgroundColor: "#fff", alignItems: "center",
  },
  dialogCreateText: { color: "#000", fontWeight: "600", fontSize: 15 },
  subheaderRole: { fontSize: 13, fontWeight: "600", color: DARK, marginTop: 2 },
  roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  roleBadgeSeller: { backgroundColor: "#fef3c7" },
  roleBadgeClient: { backgroundColor: "#d1fae5" },
  roleBadgeText: { fontSize: 13, fontWeight: "700", color: DARK },
  roomProduct: { fontSize: 12, color: "#6c63ff", marginTop: 2, fontWeight: "500" },
  roomPrice: { fontSize: 13, color: "#10b981", fontWeight: "700", marginTop: 1 },
  roomAvatarProduct: { backgroundColor: "#6c63ff" },
});

================================================
📄 ARCHIVO: app\(app)\_layout.tsx
================================================

import { useAuth } from "@features/auth/presentation/hooks/useAuth";
import { Stack } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuthStore } from "@features/auth/presentation/store/authStore";

export default function AppLayout() {
    const { logout } = useAuth();
    const user = useAuthStore((s) => s.user);
    const isSeller = user?.role === "seller";

    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: "rgba(0,0,0,0.85)" },
                headerTintColor: "#fff",
                headerTitleStyle: { fontWeight: "300", color: "#fff" },
                headerShadowVisible: false,
                headerBackTitle: "",
                contentStyle: { backgroundColor: "#000" },
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    headerTitle: () => (
                        <View style={styles.headerTitle}>
                            <Text style={styles.brand}>ShopChat</Text>
                            <Text style={styles.tagline}>MARKETPLACE · REAL TIME</Text>
                        </View>
                    ),
                    headerRight: () => (
                        <View style={styles.headerRight}>
                            <View style={[
                                styles.rolePill,
                                isSeller ? styles.rolePillSeller : styles.rolePillClient
                            ]}>
                                <Text style={styles.rolePillText}>
                                    {isSeller ? "🏪 Vendedor" : "🛒 Cliente"}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={logout}
                                style={styles.logoutBtn}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.logoutText}>Salir</Text>
                            </TouchableOpacity>
                        </View>
                    ),
                }}
            />
            <Stack.Screen
                name="chat/[roomId]"
                options={({ route }) => ({
                    headerTitle: () => (
                        <View style={styles.chatHeaderTitle}>
                            <Text style={styles.chatTitle}>Canal</Text>
                            <Text style={styles.chatSubtitle}>
                                {isSeller ? "🏪 Vendedor" : "🛒 Cliente"}
                            </Text>
                        </View>
                    ),
                    headerStyle: { backgroundColor: "rgba(0,0,0,0.9)" },
                })}
            />
        </Stack>
    );
}

const styles = StyleSheet.create({
    headerTitle:    { alignItems: "center" },
    brand: {
        fontSize: 18,
        fontWeight: "300",
        color: "#fff",
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: 9,
        fontWeight: "600",
        color: "rgba(255,255,255,0.4)",
        letterSpacing: 2.5,
        marginTop: 1,
    },
    headerRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    rolePill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
        borderWidth: 1,
    },
    rolePillSeller: {
        backgroundColor: "rgba(245,158,11,0.15)",
        borderColor: "rgba(245,158,11,0.4)",
    },
    rolePillClient: {
        backgroundColor: "rgba(16,185,129,0.15)",
        borderColor: "rgba(16,185,129,0.4)",
    },
    rolePillText: {
        fontSize: 11,
        fontWeight: "600",
        color: "#fff",
    },
    logoutBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 100,
        backgroundColor: "rgba(255,255,255,0.08)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.12)",
    },
    logoutText: {
        fontSize: 12,
        fontWeight: "500",
        color: "rgba(255,255,255,0.8)",
    },
    chatHeaderTitle: { alignItems: "center" },
    chatTitle: {
        fontSize: 16,
        fontWeight: "300",
        color: "#fff",
        letterSpacing: -0.3,
    },
    chatSubtitle: {
        fontSize: 10,
        color: "rgba(255,255,255,0.4)",
        marginTop: 1,
    },
});

================================================
📄 ARCHIVO: app\(auth)\login.tsx
================================================

import { useAuth } from "@features/auth/presentation/hooks/useAuth";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const { login, isLoading, error } = useAuth();
  const player = useVideoPlayer(
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260429_182501_0216c2be-1b2f-40d3-8716-0d4f42e73b44.mp4",
    (p) => {
      p.loop = true;
      p.muted = true;
      p.play();
    }
  );

  return (
    <View style={styles.root}>
      {/* Background Video */}
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
      />

      {/* Dark overlay */}
      <View style={styles.overlay} pointerEvents="none" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.brand}>ShopChat</Text>
            <Text style={styles.tagline}>MARKETPLACE · REAL TIME</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.titleLight}>Bienvenido</Text>
            <Text style={styles.titleDark}>de vuelta.</Text>
            <Text style={styles.subtitle}>Tus conversaciones te esperan.</Text>

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠ {error}</Text>
              </View>
            )}

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>EMAIL</Text>
                <TextInput
                  style={[styles.input, focusedField === "email" && styles.inputFocused]}
                  placeholder="tu@email.com"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>CONTRASEÑA</Text>
                <TextInput
                  style={[styles.input, focusedField === "password" && styles.inputFocused]}
                  placeholder="••••••••"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>

              <TouchableOpacity
                style={[styles.btnPrimary, isLoading && styles.btnDisabled]}
                onPress={() => login({ email, password })}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                {isLoading
                  ? <ActivityIndicator color="#000" />
                  : <Text style={styles.btnPrimaryText}>Iniciar Sesión</Text>
                }
              </TouchableOpacity>

              <Link href="/(auth)/register" asChild>
                <TouchableOpacity style={styles.btnSecondary} activeOpacity={0.7}>
                  <Text style={styles.btnSecondaryText}>Crear una cuenta</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>

          <Text style={styles.footer}>Seguro · Privado · Tiempo Real</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  flex: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
    zIndex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
    zIndex: 2,
  },

  header: { alignItems: "center", marginBottom: 40 },
  brand: {
    fontSize: 32,
    fontWeight: "300",
    color: "#fff",
    letterSpacing: -1.5,
  },
  tagline: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 4,
    marginTop: 6,
  },

  card: {
    backgroundColor: "rgba(0, 0, 0, 0.36)",
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },

  titleLight: {
    fontSize: 40,
    fontWeight: "300",
    color: "rgba(255,255,255,0.45)",
    letterSpacing: -1.5,
    lineHeight: 44,
  },
  titleDark: {
    fontSize: 40,
    fontWeight: "600",
    color: "#fff",
    letterSpacing: -1.5,
    lineHeight: 44,
    marginTop: -4,
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.45)",
    marginTop: 8,
    marginBottom: 28,
  },

  errorBox: {
    backgroundColor: "rgba(239,68,68,0.15)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: "#ef4444",
  },
  errorText: { color: "#ef4444", fontSize: 13 },

  form: { gap: 16 },
  fieldGroup: { gap: 6 },
  label: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#fff",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  inputFocused: {
    borderColor: "rgba(255,255,255,0.4)",
    backgroundColor: "rgba(255,255,255,0.1)",
  },

  btnPrimary: {
    backgroundColor: "#fff",
    borderRadius: 100,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  btnDisabled: { opacity: 0.5 },
  btnPrimaryText: { color: "#000", fontWeight: "600", fontSize: 15, letterSpacing: -0.3 },

  btnSecondary: {
    borderRadius: 100,
    paddingVertical: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  btnSecondaryText: { color: "rgba(255,255,255,0.8)", fontWeight: "500", fontSize: 15 },

  footer: {
    textAlign: "center",
    marginTop: 32,
    fontSize: 11,
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 3,
    fontWeight: "500",
  },
  keyboardView: {
    flex: 1,
    zIndex: 2,
  },
});

================================================
📄 ARCHIVO: app\(auth)\register.tsx
================================================

import { useAuth } from "@features/auth/presentation/hooks/useAuth";
import { Link } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";

export default function RegisterScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [role, setRole] = useState<"seller" | "client">("client");
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const { register, isLoading, error } = useAuth();
    const player = useVideoPlayer(
        "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_171521_25968ba2-b594-4b32-aab7-f6b69398a6fa.mp4",
        (p) => {
            p.loop = true;
            p.muted = true;
            p.play();
        }
    );

    return (
        <View style={styles.root}>
            <VideoView
                player={player}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                nativeControls={false}
            />
            <View style={styles.overlay} pointerEvents="none" />
            <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === "ios" ? "padding" : "height"}>
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

                    <View style={styles.header}>
                        <Text style={styles.brand}>ShopChat</Text>
                        <Text style={styles.tagline}>MARKETPLACE · REAL TIME</Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.titleLight}>Crear</Text>
                        <Text style={styles.titleDark}>cuenta.</Text>
                        <Text style={styles.subtitle}>Elige cómo quieres participar.</Text>

                        {error && (
                            <View style={styles.errorBox}>
                                <Text style={styles.errorText}>⚠ {error}</Text>
                            </View>
                        )}

                        <Text style={styles.label}>SOY UN</Text>
                        <View style={styles.roleContainer}>
                            <TouchableOpacity
                                style={[styles.roleBtn, role === "client" && styles.roleBtnActive]}
                                onPress={() => setRole("client")}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.roleIcon}>🛒</Text>
                                <Text style={[styles.roleLabel, role === "client" && styles.roleLabelActive]}>Cliente</Text>
                                <Text style={styles.roleDesc}>Hago preguntas</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.roleBtn, role === "seller" && styles.roleBtnActive]}
                                onPress={() => setRole("seller")}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.roleIcon}>🏪</Text>
                                <Text style={[styles.roleLabel, role === "seller" && styles.roleLabelActive]}>Vendedor</Text>
                                <Text style={styles.roleDesc}>Vendo productos</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.form}>
                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>USUARIO</Text>
                                <TextInput
                                    style={[styles.input, focusedField === "username" && styles.inputFocused]}
                                    placeholder="sin espacios"
                                    placeholderTextColor="rgba(255,255,255,0.3)"
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    onFocus={() => setFocusedField("username")}
                                    onBlur={() => setFocusedField(null)}
                                />
                            </View>
                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>EMAIL</Text>
                                <TextInput
                                    style={[styles.input, focusedField === "email" && styles.inputFocused]}
                                    placeholder="tu@email.com"
                                    placeholderTextColor="rgba(255,255,255,0.3)"
                                    value={email}
                                    onChangeText={setEmail}
                                    autoCapitalize="none"
                                    keyboardType="email-address"
                                    onFocus={() => setFocusedField("email")}
                                    onBlur={() => setFocusedField(null)}
                                />
                            </View>
                            <View style={styles.fieldGroup}>
                                <Text style={styles.label}>CONTRASEÑA</Text>
                                <TextInput
                                    style={[styles.input, focusedField === "password" && styles.inputFocused]}
                                    placeholder="mín. 6 caracteres"
                                    placeholderTextColor="rgba(255,255,255,0.3)"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                    onFocus={() => setFocusedField("password")}
                                    onBlur={() => setFocusedField(null)}
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.btnPrimary, isLoading && styles.btnDisabled]}
                                onPress={() => register({ email, password, username, role })}
                                disabled={isLoading}
                                activeOpacity={0.85}
                            >
                                {isLoading
                                    ? <ActivityIndicator color="#000" />
                                    : <Text style={styles.btnPrimaryText}>Crear Cuenta</Text>
                                }
                            </TouchableOpacity>

                            <Link href="/(auth)/login" asChild>
                                <TouchableOpacity style={styles.btnSecondary} activeOpacity={0.7}>
                                    <Text style={styles.btnSecondaryText}>Ya tengo cuenta</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>

                    <Text style={styles.footer}>Seguro · Privado · Tiempo Real</Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const DARK = "#1a1f2e";
const ACCENT = "#6c63ff";
const SELLER = "#f59e0b";
const CLIENT = "#10b981";
const GRAY_MID = "#6b7280";
const GRAY_LIGHT = "#f8f9ff";
const GRAY_300 = "#e5e7eb";

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#000" },
    flex: { flex: 1 },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.55)",
        zIndex: 1,
    },
    scroll: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 48,
        zIndex: 2,
    },

    header: { alignItems: "center", marginBottom: 40 },
    brand: {
        fontSize: 32,
        fontWeight: "300",
        color: "#fff",
        letterSpacing: -1.5,
    },
    tagline: {
        fontSize: 10,
        fontWeight: "600",
        color: "rgba(255,255,255,0.45)",
        letterSpacing: 4,
        marginTop: 6,
    },

    card: {
        backgroundColor: "rgba(0, 0, 0, 0.36)",
        borderRadius: 24,
        padding: 28,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.12)",
    },

    titleLight: {
        fontSize: 40,
        fontWeight: "300",
        color: "rgba(255,255,255,0.45)",
        letterSpacing: -1.5,
        lineHeight: 44,
    },
    titleDark: {
        fontSize: 40,
        fontWeight: "600",
        color: "#fff",
        letterSpacing: -1.5,
        lineHeight: 44,
        marginTop: -4,
    },
    subtitle: {
        fontSize: 14,
        color: "rgba(255,255,255,0.45)",
        marginTop: 8,
        marginBottom: 28,
    },

    errorBox: {
        backgroundColor: "rgba(239,68,68,0.15)",
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderLeftWidth: 3,
        borderLeftColor: "#ef4444",
    },
    errorText: { color: "#ef4444", fontSize: 13 },

    form: { gap: 16 },
    fieldGroup: { gap: 6 },
    label: {
        fontSize: 10,
        fontWeight: "600",
        color: "rgba(255,255,255,0.45)",
        letterSpacing: 2,
    },
    input: {
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.12)",
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: "#fff",
        backgroundColor: "rgba(255,255,255,0.06)",
    },
    inputFocused: {
        borderColor: "rgba(255,255,255,0.4)",
        backgroundColor: "rgba(255,255,255,0.1)",
    },

    btnPrimary: {
        backgroundColor: "#fff",
        borderRadius: 100,
        paddingVertical: 16,
        alignItems: "center",
        marginTop: 8,
    },
    btnDisabled: { opacity: 0.5 },
    btnPrimaryText: { color: "#000", fontWeight: "600", fontSize: 15, letterSpacing: -0.3 },

    btnSecondary: {
        borderRadius: 100,
        paddingVertical: 15,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.15)",
        backgroundColor: "rgba(255,255,255,0.04)",
    },
    btnSecondaryText: { color: "rgba(255,255,255,0.8)", fontWeight: "500", fontSize: 15 },

    footer: {
        textAlign: "center",
        marginTop: 32,
        fontSize: 11,
        color: "rgba(255,255,255,0.25)",
        letterSpacing: 3,
        fontWeight: "500",
    },
    keyboardView: {
        flex: 1,
        zIndex: 2,
    },
    roleContainer: { flexDirection: "row", gap: 12, marginBottom: 20, marginTop: 4 },
    roleBtn: {
        flex: 1, borderRadius: 16, padding: 16,
        alignItems: "center", borderWidth: 1,
        borderColor: "rgba(255,255,255,0.1)",
        backgroundColor: "rgba(255,255,255,0.04)",
    },
    roleBtnActive: {
        borderColor: "rgba(255,255,255,0.5)",
        backgroundColor: "rgba(255,255,255,0.1)",
    },
    roleIcon: { fontSize: 28, marginBottom: 6 },
    roleLabel: { fontSize: 14, fontWeight: "600", color: "rgba(255,255,255,0.5)" },
    roleLabelActive: { color: "#fff" },
    roleDesc: { fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 },
});

================================================
📄 ARCHIVO: app\(auth)\_layout.tsx
================================================

import { Stack } from "expo-router";

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}


================================================
📄 ARCHIVO: app\_layout.tsx
================================================

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Slot, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { supabase } from '@shared/infrastructure/supabase/client';
import { useAuthStore } from '@features/auth/presentation/store/authStore';
import { SupabaseAuthRepository } from '@features/auth/infrastructure/repositories/SupabaseAuthRepository';
import { requestNotificationPermissions } from '@shared/infrastructure/notifications/NotificationService';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } }
});
const authRepo = new SupabaseAuthRepository();

function AuthGuard() {
  const { user, setUser } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false); // 👈 clave del fix

  useEffect(() => {
    async function restoreSession() {
      const user = await authRepo.getCurrentUser();
      setUser(user);
      setIsReady(true);
    }
    restoreSession(); // ✅ función async interna, no async directo en useEffect

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        async function syncUser() {
          if (session) {
            const user = await authRepo.getCurrentUser();
            setUser(user);
          } else {
            setUser(null);
          }
          setIsReady(true); // 👈 movido aquí: cubre ambos casos (con y sin sesión)
        }
        syncUser();
      }
    );
    requestNotificationPermissions(); 
    return () => subscription.unsubscribe(); // ✅ cleanup síncrono
  }, []);

  useEffect(() => {
    if (!isReady) return; // 👈 no navegar hasta estar montado

    const inAuth = segments[0] === '(auth)';
    if (!user && !inAuth) router.replace('/(auth)/login');
    if (user && inAuth) router.replace('/(app)');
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

================================================
📄 ARCHIVO: app.json
================================================

{
  "expo": {
    "name": "chat-web-socket",
    "slug": "chat-web-socket",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "chatwebsocket",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "edgeToEdgeEnabled": true,
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      "expo-notifications",
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 200,
          "resizeMode": "contain",
          "backgroundColor": "#ffffff",
          "dark": {
            "backgroundColor": "#000000"
          }
        }
      ],
      "expo-secure-store",
      "expo-video"
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}


================================================
📄 ARCHIVO: CLAUDE.md
================================================

@AGENTS.md


================================================
📄 ARCHIVO: components\external-link.tsx
================================================

import { Href, Link } from 'expo-router';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { type ComponentProps } from 'react';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: Href & string };

export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {
        if (process.env.EXPO_OS !== 'web') {
          // Prevent the default behavior of linking to the default browser on native.
          event.preventDefault();
          // Open the link in an in-app browser.
          await openBrowserAsync(href, {
            presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
          });
        }
      }}
    />
  );
}


================================================
📄 ARCHIVO: components\haptic-tab.tsx
================================================

import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';

export function HapticTab(props: BottomTabBarButtonProps) {
  return (
    <PlatformPressable
      {...props}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios') {
          // Add a soft haptic feedback when pressing down on the tabs.
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}


================================================
📄 ARCHIVO: components\hello-wave.tsx
================================================

import Animated from 'react-native-reanimated';

export function HelloWave() {
  return (
    <Animated.Text
      style={{
        fontSize: 28,
        lineHeight: 32,
        marginTop: -6,
        animationName: {
          '50%': { transform: [{ rotate: '25deg' }] },
        },
        animationIterationCount: 4,
        animationDuration: '300ms',
      }}>
      👋
    </Animated.Text>
  );
}


================================================
📄 ARCHIVO: components\parallax-scroll-view.tsx
================================================

import type { PropsWithChildren, ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
} from 'react-native-reanimated';

import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';

const HEADER_HEIGHT = 250;

type Props = PropsWithChildren<{
  headerImage: ReactElement;
  headerBackgroundColor: { dark: string; light: string };
}>;

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
}: Props) {
  const backgroundColor = useThemeColor({}, 'background');
  const colorScheme = useColorScheme() ?? 'light';
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollOffset(scrollRef);
  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollOffset.value,
            [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
            [-HEADER_HEIGHT / 2, 0, HEADER_HEIGHT * 0.75]
          ),
        },
        {
          scale: interpolate(scrollOffset.value, [-HEADER_HEIGHT, 0, HEADER_HEIGHT], [2, 1, 1]),
        },
      ],
    };
  });

  return (
    <Animated.ScrollView
      ref={scrollRef}
      style={{ backgroundColor, flex: 1 }}
      scrollEventThrottle={16}>
      <Animated.View
        style={[
          styles.header,
          { backgroundColor: headerBackgroundColor[colorScheme] },
          headerAnimatedStyle,
        ]}>
        {headerImage}
      </Animated.View>
      <ThemedView style={styles.content}>{children}</ThemedView>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: HEADER_HEIGHT,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: 32,
    gap: 16,
    overflow: 'hidden',
  },
});


================================================
📄 ARCHIVO: components\themed-text.tsx
================================================

import { StyleSheet, Text, type TextProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: 16,
    lineHeight: 24,
  },
  defaultSemiBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    lineHeight: 30,
    fontSize: 16,
    color: '#0a7ea4',
  },
});


================================================
📄 ARCHIVO: components\themed-view.tsx
================================================

import { View, type ViewProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}


================================================
📄 ARCHIVO: components\ui\collapsible.tsx
================================================

import { PropsWithChildren, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useColorScheme() ?? 'light';

  return (
    <ThemedView>
      <TouchableOpacity
        style={styles.heading}
        onPress={() => setIsOpen((value) => !value)}
        activeOpacity={0.8}>
        <IconSymbol
          name="chevron.right"
          size={18}
          weight="medium"
          color={theme === 'light' ? Colors.light.icon : Colors.dark.icon}
          style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}
        />

        <ThemedText type="defaultSemiBold">{title}</ThemedText>
      </TouchableOpacity>
      {isOpen && <ThemedView style={styles.content}>{children}</ThemedView>}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  content: {
    marginTop: 6,
    marginLeft: 24,
  },
});


================================================
📄 ARCHIVO: components\ui\icon-symbol.ios.tsx
================================================

import { SymbolView, SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { StyleProp, ViewStyle } from 'react-native';

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = 'regular',
}: {
  name: SymbolViewProps['name'];
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  return (
    <SymbolView
      weight={weight}
      tintColor={color}
      resizeMode="scaleAspectFit"
      name={name}
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    />
  );
}


================================================
📄 ARCHIVO: components\ui\icon-symbol.tsx
================================================

// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}


================================================
📄 ARCHIVO: constants\theme.ts
================================================

/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});


================================================
📄 ARCHIVO: env.d.ts
================================================

declare const process: {
    env: {
        readonly EXPO_PUBLIC_SUPABASE_URL: string;
        readonly EXPO_PUBLIC_SUPABASE_ANON_KEY: string;
        readonly [key: string]: string | undefined;
    };
};

================================================
📄 ARCHIVO: eslint.config.js
================================================

// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
]);


================================================
📄 ARCHIVO: expo-env.d.ts
================================================

/// <reference types="expo/types" />

// NOTE: This file should not be edited and should be in your git ignore

================================================
📄 ARCHIVO: hooks\use-color-scheme.ts
================================================

export { useColorScheme } from 'react-native';


================================================
📄 ARCHIVO: hooks\use-color-scheme.web.ts
================================================

import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
export function useColorScheme() {
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const colorScheme = useRNColorScheme();

  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}


================================================
📄 ARCHIVO: hooks\use-theme-color.ts
================================================

/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark
) {
  const theme = useColorScheme() ?? 'light';
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}


================================================
📄 ARCHIVO: package.json
================================================

{
  "name": "chat-web-socket",
  "main": "expo-router/entry",
  "version": "1.0.0",
  "scripts": {
    "start": "expo start",
    "reset-project": "node ./scripts/reset-project.js",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "lint": "expo lint"
  },
  "dependencies": {
    "@expo/vector-icons": "^15.0.3",
    "@react-navigation/bottom-tabs": "^7.4.0",
    "@react-navigation/elements": "^2.6.3",
    "@react-navigation/native": "^7.1.8",
    "@supabase/supabase-js": "^2.106.1",
    "@tanstack/react-query": "^5.100.13",
    "base64-arraybuffer": "^1.0.2",
    "expo": "~54.0.33",
    "expo-av": "~16.0.8",
    "expo-constants": "~18.0.13",
    "expo-file-system": "~19.0.22",
    "expo-font": "~14.0.11",
    "expo-haptics": "~15.0.8",
    "expo-image": "~3.0.11",
    "expo-image-picker": "~17.0.11",
    "expo-linking": "~8.0.11",
    "expo-notifications": "~0.32.17",
    "expo-router": "~6.0.23",
    "expo-secure-store": "~15.0.8",
    "expo-splash-screen": "~31.0.13",
    "expo-status-bar": "~3.0.9",
    "expo-symbols": "~1.0.8",
    "expo-system-ui": "~6.0.9",
    "expo-video": "~3.0.16",
    "expo-web-browser": "~15.0.10",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "react-native": "0.81.5",
    "react-native-gesture-handler": "~2.28.0",
    "react-native-reanimated": "~4.1.1",
    "react-native-safe-area-context": "~5.6.0",
    "react-native-screens": "~4.16.0",
    "react-native-web": "~0.21.0",
    "react-native-worklets": "0.5.1",
    "zustand": "^5.0.13"
  },
  "devDependencies": {
    "@types/react": "~19.1.0",
    "eslint": "^9.25.0",
    "eslint-config-expo": "~10.0.0",
    "typescript": "~5.9.2"
  },
  "private": true
}


================================================
📄 ARCHIVO: README.md
================================================

# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.


================================================
📄 ARCHIVO: scripts\reset-project.js
================================================

#!/usr/bin/env node

/**
 * This script is used to reset the project to a blank state.
 * It deletes or moves the /app, /components, /hooks, /scripts, and /constants directories to /app-example based on user input and creates a new /app directory with an index.tsx and _layout.tsx file.
 * You can remove the `reset-project` script from package.json and safely delete this file after running it.
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const root = process.cwd();
const oldDirs = ["app", "components", "hooks", "constants", "scripts"];
const exampleDir = "app-example";
const newAppDir = "app";
const exampleDirPath = path.join(root, exampleDir);

const indexContent = `import { Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Edit app/index.tsx to edit this screen.</Text>
    </View>
  );
}
`;

const layoutContent = `import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
`;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const moveDirectories = async (userInput) => {
  try {
    if (userInput === "y") {
      // Create the app-example directory
      await fs.promises.mkdir(exampleDirPath, { recursive: true });
      console.log(`📁 /${exampleDir} directory created.`);
    }

    // Move old directories to new app-example directory or delete them
    for (const dir of oldDirs) {
      const oldDirPath = path.join(root, dir);
      if (fs.existsSync(oldDirPath)) {
        if (userInput === "y") {
          const newDirPath = path.join(root, exampleDir, dir);
          await fs.promises.rename(oldDirPath, newDirPath);
          console.log(`➡️ /${dir} moved to /${exampleDir}/${dir}.`);
        } else {
          await fs.promises.rm(oldDirPath, { recursive: true, force: true });
          console.log(`❌ /${dir} deleted.`);
        }
      } else {
        console.log(`➡️ /${dir} does not exist, skipping.`);
      }
    }

    // Create new /app directory
    const newAppDirPath = path.join(root, newAppDir);
    await fs.promises.mkdir(newAppDirPath, { recursive: true });
    console.log("\n📁 New /app directory created.");

    // Create index.tsx
    const indexPath = path.join(newAppDirPath, "index.tsx");
    await fs.promises.writeFile(indexPath, indexContent);
    console.log("📄 app/index.tsx created.");

    // Create _layout.tsx
    const layoutPath = path.join(newAppDirPath, "_layout.tsx");
    await fs.promises.writeFile(layoutPath, layoutContent);
    console.log("📄 app/_layout.tsx created.");

    console.log("\n✅ Project reset complete. Next steps:");
    console.log(
      `1. Run \`npx expo start\` to start a development server.\n2. Edit app/index.tsx to edit the main screen.${
        userInput === "y"
          ? `\n3. Delete the /${exampleDir} directory when you're done referencing it.`
          : ""
      }`
    );
  } catch (error) {
    console.error(`❌ Error during script execution: ${error.message}`);
  }
};

rl.question(
  "Do you want to move existing files to /app-example instead of deleting them? (Y/n): ",
  (answer) => {
    const userInput = answer.trim().toLowerCase() || "y";
    if (userInput === "y" || userInput === "n") {
      moveDirectories(userInput).finally(() => rl.close());
    } else {
      console.log("❌ Invalid input. Please enter 'Y' or 'N'.");
      rl.close();
    }
  }
);


================================================
📄 ARCHIVO: src\features\auth\application\use-cases\LoginUseCase.ts
================================================

import { AuthError } from '../../../../shared/domain/errors/AppError';
import { User } from '../../domain/entities/User';
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';

export class LoginUseCase {
    constructor(private readonly authRepo: IAuthRepository) {}

    async execute(email: string, password: string): Promise<User> {
        if (!email || !password) 
            throw new AuthError('Email y contraseña son requeridos');
        try {
            return await this.authRepo.login(email, password);
        } catch (error) {
            throw new AuthError('Credenciales inválidas', error);
        }
    }
};

================================================
📄 ARCHIVO: src\features\auth\application\use-cases\RegisterUseCase.ts
================================================

import { AuthError } from '@shared/domain/errors/AppError';
import { User } from '../../domain/entities/User';
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';

export class RegisterUseCase {
    constructor(private readonly authRepo: IAuthRepository) {}

    async execute(
        email:    string,
        password: string,
        username: string,
        role:     "seller" | "client" = "client",
    ): Promise<User> {
        if (!email || !password || !username)
            throw new AuthError('Todos los campos son obligatorios');
        if (password.length < 6)
            throw new AuthError('La contraseña debe tener al menos 6 caracteres');
        if (username.includes(' '))
            throw new AuthError('El nombre de usuario no puede contener espacios');
        try {
            return await this.authRepo.register(email, password, username, role);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error al registrar usuario';
            throw new AuthError(message);
        }
    }
}

================================================
📄 ARCHIVO: src\features\auth\domain\entities\User.ts
================================================

export type UserRole = 'seller' | 'client';

export interface User {
    id:         string;
    email:      string;
    username:   string;
    avatarUrl?: string;
    role:       UserRole;
}

================================================
📄 ARCHIVO: src\features\auth\domain\repositories\IAuthRepository.ts
================================================

import { User } from '../entities/User';

export interface IAuthRepository {
    login(email: string, password: string):                                          Promise<User>;
    register(email: string, password: string, username: string, role?: "seller" | "client"): Promise<User>;
    logout():                                                                        Promise<void>;
    getCurrentUser():                                                                Promise<User | null>;
}

================================================
📄 ARCHIVO: src\features\auth\infrastructure\repositories\SupabaseAuthRepository.ts
================================================

import { supabase } from "@shared/infrastructure/supabase/client";
import { User } from "@features/auth/domain/entities/User";
import { IAuthRepository } from "@features/auth/domain/repositories/IAuthRepository";

export class SupabaseAuthRepository implements IAuthRepository {

    async login(email: string, password: string): Promise<User> {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user) throw error;

        const { data: profile } = await supabase
            .from("profiles")
            .select("username, avatar_url, role")
            .eq("id", data.user.id)
            .single();

        return {
            id: data.user.id,
            email: data.user.email!,
            username: profile?.username ?? "",
            avatarUrl: profile?.avatar_url ?? undefined,
            role: profile?.role ?? "client",
        };
    }

    async register(email: string, password: string, username: string, role: "seller" | "client" = "client"): Promise<User> {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { username, role },
            },
        });
        if (error) throw error;
        if (!data.user) throw new Error("No se pudo crear el usuario");

        const { error: profileError } = await supabase
            .from("profiles")
            .upsert(
                { id: data.user.id, username, role },
                { onConflict: "id" }
            );
        if (profileError) throw new Error(profileError.message);

        return {
            id: data.user.id,
            email: data.user.email!,
            username,
            role,
        };
    }

    async logout(): Promise<void> {
        await supabase.auth.signOut();
    }

    async getCurrentUser(): Promise<User | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data: profile } = await supabase
            .from("profiles")
            .select("username, avatar_url, role")
            .eq("id", user.id)
            .single();

        return {
            id: user.id,
            email: user.email!,
            username: profile?.username ?? "",
            avatarUrl: profile?.avatar_url ?? undefined,
            role: profile?.role ?? "client",
        };
    }
}

================================================
📄 ARCHIVO: src\features\auth\presentation\hooks\useAuth.ts
================================================

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LoginUseCase } from "@features/auth/application/use-cases/LoginUseCase";
import { RegisterUseCase } from "@features/auth/application/use-cases/RegisterUseCase";
import { SupabaseAuthRepository } from "@features/auth/infrastructure/repositories/SupabaseAuthRepository";
import { useAuthStore } from "../store/authStore";

type RegisterDto = {
    email:    string;
    password: string;
    username: string;
    role:     "seller" | "client";
};

const authRepo       = new SupabaseAuthRepository();
const loginUseCase   = new LoginUseCase(authRepo);
const registerUseCase = new RegisterUseCase(authRepo);

export function useAuth() {
    const { user, setUser } = useAuthStore();
    const router = useRouter();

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

================================================
📄 ARCHIVO: src\features\auth\presentation\store\authStore.ts
================================================

import { create } from 'zustand';
import { User } from '../../domain/entities/User';

interface AuthState {
    user: User | null;
    setUser: (user: User | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    setUser: (user) => set({ user }),
}));

================================================
📄 ARCHIVO: src\features\chat\application\use-cases\CreateRoomUseCase.ts
================================================

import { ChatError } from '../../../../shared/domain/errors/AppError';
import { Room } from '../../domain/entities/Message';
import { IChatRepository } from '../../domain/repositories/IChatRepository';

export class CreateRoomUseCase {
    constructor(private readonly chatRepo: IChatRepository) { }

    async execute(
        name: string,
        userId: string,
        productName?: string,
        productDescription?: string,
        productPrice?: number,
    ): Promise<Room> {
        if (!name.trim()) throw new ChatError('El nombre de la sala es requerido');
        return this.chatRepo.createRoom(name.trim(), userId, productName, productDescription, productPrice);
    }
}

================================================
📄 ARCHIVO: src\features\chat\application\use-cases\GetMessagesUseCase.ts
================================================

import { Message } from '../../domain/entities/Message';
import { IChatRepository } from '../../domain/repositories/IChatRepository';

export class GetMessagesUseCase {
    constructor(private readonly chatRepo: IChatRepository) {}

    execute(roomId: string): Promise<Message[]> {
        return this.chatRepo.getMessages(roomId)
    }
}

================================================
📄 ARCHIVO: src\features\chat\application\use-cases\SendMessageUseCase.ts
================================================

import { ChatError } from '../../../../shared/domain/errors/AppError';
import { Message } from '../../domain/entities/Message';
import { IChatRepository } from '../../domain/repositories/IChatRepository';

export class SendMessageUseCase {
    constructor(private readonly chatRepo: IChatRepository) {}

    async execute(
        roomId: string,
        userId: string,
        content: string,
        imageUrl?: string,
    ): Promise<Message> {
        const trimmed = content.trim();

        // ✅ Válido si hay texto O imagen
        if (!trimmed && !imageUrl)
            throw new ChatError('El mensaje no puede estar vacío');
        if (trimmed.length > 500)
            throw new ChatError('El mensaje no puede tener más de 500 caracteres');

        return this.chatRepo.sendMessage(roomId, userId, trimmed, imageUrl);
    }
}

================================================
📄 ARCHIVO: src\features\chat\application\use-cases\SubscribeToRoomUseCase.ts
================================================

import { Message } from '../../domain/entities/Message'
import { IChatRepository } from '../../domain/repositories/IChatRepository'

export class SubscribeToRoomUseCase {
    constructor(private readonly chatRepo: IChatRepository) {}

    execute(roomId: string, onMessage: (msg: Message) => void): () => void {
        return this.chatRepo.subscribeToRoom(roomId, onMessage);
    }
}

================================================
📄 ARCHIVO: src\features\chat\domain\entities\Message.ts
================================================

export interface Message {
    id:              string;
    roomId:          string;
    userId:          string;
    content:         string;
    createdAt:       Date;
    authorUsername?: string;
    authorRole?:     'seller' | 'client';
    imageUrl?:       string;
}

export interface Room {
    id:                  string;
    name:                string;
    createdBy:           string;
    createdAt:           Date;
    productName?:        string;
    productDescription?: string;
    productPrice?:       number;
}

================================================
📄 ARCHIVO: src\features\chat\domain\entities\Room.ts
================================================



================================================
📄 ARCHIVO: src\features\chat\domain\repositories\IChatRepository.ts
================================================

import { Message, Room } from '../entities/Message';

export interface IChatRepository {
    getRooms():                                   Promise<Room[]>;
    createRoom(
        name:                string,
        userId:              string,
        productName?:        string,
        productDescription?: string,
        productPrice?:       number,
    ):                                            Promise<Room>;
    getMessages(roomId: string):                  Promise<Message[]>;
    sendMessage(
        roomId:    string,
        userId:    string,
        content:   string,
        imageUrl?: string,
    ):                                            Promise<Message>;
    subscribeToRoom(
        roomId:    string,
        onMessage: (msg: Message) => void,
    ):                                            () => void;
}

================================================
📄 ARCHIVO: src\features\chat\infrastructure\repositories\SupabaseChatRepository.ts
================================================

import { supabase } from "@shared/infrastructure/supabase/client";
import { Message, Room } from "@features/chat/domain/entities/Message";
import { IChatRepository } from "@features/chat/domain/repositories/IChatRepository";

export class SupabaseChatRepository implements IChatRepository {

    async getRooms(): Promise<Room[]> {
        const { data, error } = await supabase
            .from("rooms")
            .select("*")
            .order("created_at", { ascending: false });
        if (error) throw error;
        return (data ?? []).map(this.mapRoom);
    }

    async createRoom(
        name:                string,
        userId:              string,
        productName?:        string,
        productDescription?: string,
        productPrice?:       number,
    ): Promise<Room> {
        const { data, error } = await supabase
            .from("rooms")
            .insert({
                name,
                created_by:          userId,
                product_name:        productName,
                product_description: productDescription,
                product_price:       productPrice,
            })
            .select()
            .single();
        if (error) throw error;
        return this.mapRoom(data);
    }

    async getMessages(roomId: string): Promise<Message[]> {
        const { data, error } = await supabase
            .from("messages")
            .select("id, room_id, user_id, content, created_at, image_url, profiles(username, role)")
            .eq("room_id", roomId)
            .order("created_at", { ascending: true })
            .limit(50);
        if (error) throw error;
        return (data ?? []).map(this.mapMessage);
    }

    async sendMessage(
        roomId:    string,
        userId:    string,
        content:   string,
        imageUrl?: string,
    ): Promise<Message> {
        const { data, error } = await supabase
            .from("messages")
            .insert({ room_id: roomId, user_id: userId, content, image_url: imageUrl })
            .select("id, room_id, user_id, content, created_at, image_url, profiles(username, role)")
            .single();
        if (error) throw error;
        return this.mapMessage(data);
    }

    subscribeToRoom(roomId: string, onMessage: (msg: Message) => void): () => void {
        const channel = supabase
            .channel(`room:${roomId}`)
            .on(
                "postgres_changes",
                { event: "INSERT", schema: "public", table: "messages", filter: `room_id=eq.${roomId}` },
                async (payload) => {
                    const { data: profile } = await supabase
                        .from("profiles")
                        .select("username, role")
                        .eq("id", payload.new.user_id)
                        .single();

                    onMessage({
                        id:             payload.new.id,
                        roomId:         payload.new.room_id,
                        userId:         payload.new.user_id,
                        content:        payload.new.content,
                        createdAt:      new Date(payload.new.created_at),
                        authorUsername: profile?.username,
                        authorRole:     profile?.role ?? "client",
                        imageUrl:       payload.new.image_url ?? undefined,
                    });
                }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }

    private mapRoom = (raw: any): Room => ({
        id:                 raw.id,
        name:               raw.name,
        createdBy:          raw.created_by,
        createdAt:          new Date(raw.created_at),
        productName:        raw.product_name ?? undefined,
        productDescription: raw.product_description ?? undefined,
        productPrice:       raw.product_price ?? undefined,
    });

    private mapMessage = (raw: any): Message => ({
        id:             raw.id,
        roomId:         raw.room_id,
        userId:         raw.user_id,
        content:        raw.content,
        createdAt:      new Date(raw.created_at),
        authorUsername: raw.profiles?.username,
        authorRole:     raw.profiles?.role ?? "client",
        imageUrl:       raw.image_url ?? undefined,
    });
}

================================================
📄 ARCHIVO: src\features\chat\presentation\hooks\useChat.ts
================================================

import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { GetMessagesUseCase } from "@features/chat/application/use-cases/GetMessagesUseCase";
import { SendMessageUseCase } from "@features/chat/application/use-cases/SendMessageUseCase";
import { SubscribeToRoomUseCase } from "@features/chat/application/use-cases/SubscribeToRoomUseCase";
import { Message } from "@features/chat/domain/entities/Message";
import { SupabaseChatRepository } from "@features/chat/infrastructure/repositories/SupabaseChatRepository";
import { showMessageNotification } from "@shared/infrastructure/notifications/NotificationService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

const chatRepo = new SupabaseChatRepository();
const sendMessageUseCase = new SendMessageUseCase(chatRepo);
const getMessagesUseCase = new GetMessagesUseCase(chatRepo);
const subscribeUseCase = new SubscribeToRoomUseCase(chatRepo);

export function useChat(roomId: string) {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["messages", roomId],
    queryFn: () => getMessagesUseCase.execute(roomId),
    enabled: !!user,
    staleTime: Infinity,
  });

  useEffect(() => {
    const unsubscribe = subscribeUseCase.execute(roomId, (newMsg) => {
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => {
        const exists = old.some((m) => m.id === newMsg.id);
        return exists ? old : [...old, newMsg];
      });

      if (newMsg.userId !== user?.id) {
        showMessageNotification(
          roomId,
          newMsg.authorUsername ?? "Alguien",
          newMsg.content,
        );
      }
    });

    return unsubscribe;
  }, [roomId]);

  const sendMutation = useMutation({
    mutationFn: ({ content, imageUrl }: { content: string; imageUrl?: string }) =>
      sendMessageUseCase.execute(roomId, user!.id, content, imageUrl),

    onMutate: async ({ content, imageUrl }) => {
      const tempMsg: Message = {
        id: `temp-${Date.now()}`,
        roomId,
        userId: user!.id,
        content,
        imageUrl,
        createdAt: new Date(),
        authorUsername: user!.username,
      };
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => [
        ...old,
        tempMsg,
      ]);
      return { tempMsg };
    },

    onSuccess: (realMsg, _vars, context) => {
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) =>
        old.map((m) => (m.id === context?.tempMsg.id ? realMsg : m)),
      );
    },

    onError: (_err, _vars, context) => {
      if (context?.tempMsg) {
        queryClient.setQueryData(["messages", roomId], (old: Message[] = []) =>
          old.filter((m) => m.id !== context.tempMsg.id),
        );
      }
    },
  }); // ✅ cierra useMutation

  return {
    messages,
    sendMessage: sendMutation.mutate,
    isLoading,
    isSending: sendMutation.isPending,
  };
} // ✅ cierra useChat

================================================
📄 ARCHIVO: src\features\chat\presentation\hooks\useRooms.ts
================================================

import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { CreateRoomUseCase } from "@features/chat/application/use-cases/CreateRoomUseCase";
import { Room } from "@features/chat/domain/entities/Message";
import { SupabaseChatRepository } from "@features/chat/infrastructure/repositories/SupabaseChatRepository";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const chatRepo = new SupabaseChatRepository();
const createRoomUseCase = new CreateRoomUseCase(chatRepo);

export function useRooms() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  // useQuery obtiene la lista de salas y la cachea bajo la clave ['rooms']
  const {
    data: rooms = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => chatRepo.getRooms(),
    enabled: !!user, // Solo fetchar si hay usuario autenticado
  });

  // useMutation para crear una sala nueva
  const createMutation = useMutation({
    mutationFn: ({
    name, productName, productDescription, productPrice
    }: {
        name: string;
        productName?: string;
        productDescription?: string;
        productPrice?: number;
    }) => createRoomUseCase.execute(name, user!.id, productName, productDescription, productPrice),
    onSuccess: (newRoom) => {
      // Actualizar el cache 
      queryClient.setQueryData(["rooms"], (old: Room[]) => [
        newRoom,
        ...(old ?? []),
      ]);
    },
  });

  return {
    rooms,
    isLoading,
    error: error?.message ?? null,
    createRoom: (
        name: string,
        productName?: string,
        productDescription?: string,
        productPrice?: number,
        options?: { onSuccess?: () => void }
    ) => createMutation.mutate(
        { name, productName, productDescription, productPrice },
        options
    ),
    isCreating: createMutation.isPending,
    createError: createMutation.error?.message ?? null,
  };
}


================================================
📄 ARCHIVO: src\shared\domain\errors\AppError.ts
================================================

export class AppError extends Error {
    constructor(
        public readonly code: string,
        message: string,
        public readonly cause?: unknown
    ) {
        super(message);
        this.name = 'AppError';
    }
}

export class AuthError extends AppError {
    constructor(message: string, cause?: unknown) {
        super('AUTH_ERROR', message, cause);
    }
}

export class ChatError extends AppError {
    constructor(message: string, cause?: unknown) {
        super('CHAT_ERROR', message, cause);
    }
}

================================================
📄 ARCHIVO: src\shared\infrastructure\notifications\NotificationService.ts
================================================

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Verificar si estamos en Expo Go
const isExpoGo = process.env.EXPO_OS !== undefined &&
  typeof (global as any).expo?.modules?.ExpoNotifications === 'undefined';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,  // ✅ reemplaza shouldShowAlert
    shouldShowList: true,    // ✅ nuevo campo requerido
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('chat-messages', {
        name: 'Mensajes de chat',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
      });
    }
    return true;
  } catch (e) {
    // En Expo Go Android simplemente no hay soporte — no crashear
    console.warn('Notificaciones no disponibles en Expo Go Android:', e);
    return false;
  }
}

export async function showMessageNotification(
  roomName: string,
  authorUsername: string,
  content: string,
): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `💬 ${roomName}`,
        body: `${authorUsername}: ${content}`,
        sound: 'default',
        data: { roomName },
      },
      trigger: null, // null = inmediata (notificación local)
    });
  } catch (e) {
    // Silenciar error en Expo Go Android — no interrumpir el flujo del chat
    console.warn('No se pudo mostrar notificación:', e);
  }
}

================================================
📄 ARCHIVO: src\shared\infrastructure\supabase\client.ts
================================================

import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// Supbase espera métodos getItem/setItem/removeItem pero expo-secure-store 
// expone getItemAsync/setItemAsynbc/removeItemAsync - este adaptador los mejora
const SecureStoreAdapter = {
    getItem: (key: string) =>
        SecureStore.getItemAsync(key),
    setItem: (key: string, value: string) =>
        SecureStore.setItemAsync(key, value),
    removeItem: (key: string) =>
        SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
    {
        auth: {
            storage: SecureStoreAdapter,
            autoRefreshToken: true,
            persistSession: true,
        },
    }
);

================================================
📄 ARCHIVO: src\shared\infrastructure\supabase\StorageService.ts
================================================

import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './client';
import { decode } from 'base64-arraybuffer';

export async function pickAndUploadImage(): Promise<string | null> {
  // Pedir permiso a la galería
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Se necesita permiso para acceder a la galería');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images, // ✅ más compatible
    allowsEditing: true,
    quality: 0.7,
    base64: true, // ✅ pedir base64 directo desde el picker
  });

  if (result.canceled || !result.assets || result.assets.length === 0) return null;

  const asset = result.assets[0];

  // ✅ Usar base64 directo del asset si está disponible
  let base64: string;
  if (asset.base64) {
    base64 = asset.base64;
  } else if (asset.uri) {
    // Fallback: leer desde el sistema de archivos
    base64 = await FileSystem.readAsStringAsync(asset.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } else {
    throw new Error('No se pudo obtener la imagen');
  }

  const ext = asset.uri?.split('.').pop()?.toLowerCase() ?? 'jpg';
  const fileName = `${Date.now()}.${ext}`;
  const filePath = `public/${fileName}`;

  const { error } = await supabase.storage
    .from('chat-images')
    .upload(filePath, decode(base64), {
      contentType: `image/${ext}`,
      upsert: false,
    });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage
    .from('chat-images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

================================================
📄 ARCHIVO: tsconfig.json
================================================

{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./*"],
      "@features/*": ["src/features/*"],
      "@shared/*": ["src/shared/*"]
    },
    "baseUrl": ".",
    "lib": ["ESNext"],
    "ignoreDeprecations": "6.0"
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts",
    "env.d.ts"
  ]
}
