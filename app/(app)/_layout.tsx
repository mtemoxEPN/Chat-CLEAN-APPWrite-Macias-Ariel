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
                    headerStyle: { backgroundColor: "#000" },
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