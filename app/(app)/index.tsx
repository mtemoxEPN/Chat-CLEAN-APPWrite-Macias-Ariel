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
import { VideoView, useVideoPlayer } from "expo-video";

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

  const player = useVideoPlayer(
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260306_074215_04640ca7-042c-45d6-bb56-58b1e8a42489.mp4",
    (p) => {
      p.loop = true;
      p.muted = true;
      p.play();
    }
  );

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
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
      />
      <View style={styles.videoOverlay} pointerEvents="none" />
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
  emptyTitle: { fontSize: 18, fontWeight: "300", color: "#fff", letterSpacing: -0.5 },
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
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  roomAvatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  roomInfo: { flex: 1 },
  roomName: { fontSize: 16, fontWeight: "400", color: "#fff", letterSpacing: -0.5 },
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
  subheaderRole: { fontSize: 13, fontWeight: "300", color: "rgba(255,255,255,0.7)", marginTop: 2 },
  roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  roleBadgeSeller: {
    backgroundColor: "rgba(245,158,11,0.15)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.4)",
  },
  roleBadgeClient: {
    backgroundColor: "rgba(16,185,129,0.15)",
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.4)",
  },
  roleBadgeText: { fontSize: 13, fontWeight: "600", color: "#fff" },
  roomProduct: { fontSize: 12, color: "#6c63ff", marginTop: 2, fontWeight: "500" },
  roomPrice: { fontSize: 13, color: "#10b981", fontWeight: "700", marginTop: 1 },
  roomAvatarProduct: { backgroundColor: "rgba(108,99,255,0.3)", borderColor: "rgba(108,99,255,0.5)" },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.75)",
    zIndex: 0,
  }
});