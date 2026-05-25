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

export default function RegisterScreen() {
    const [email, setEmail]       = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [role, setRole]         = useState<"seller" | "client">("client");
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const { register, isLoading, error }  = useAuth();

    return (
        <KeyboardAvoidingView
            style={styles.root}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoIcon}>🛍</Text>
                    </View>
                    <Text style={styles.brand}>ShopChat</Text>
                    <Text style={styles.tagline}>MARKETPLACE · REAL TIME</Text>
                </View>

                {/* Card */}
                <View style={styles.card}>
                    <Text style={styles.titleLight}>Crear</Text>
                    <Text style={styles.titleDark}>cuenta.</Text>
                    <Text style={styles.subtitle}>Elige cómo quieres participar.</Text>

                    {error && (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>⚠ {error}</Text>
                        </View>
                    )}

                    {/* Selector de rol */}
                    <Text style={styles.label}>SOY UN</Text>
                    <View style={styles.roleContainer}>
                        <TouchableOpacity
                            style={[styles.roleBtn, role === "client" && styles.roleBtnActive]}
                            onPress={() => setRole("client")}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.roleIcon}>🛒</Text>
                            <Text style={[styles.roleLabel, role === "client" && styles.roleLabelActive]}>
                                Cliente
                            </Text>
                            <Text style={[styles.roleDesc, role === "client" && styles.roleDescActive]}>
                                Hago preguntas
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.roleBtn, role === "seller" && styles.roleBtnActive]}
                            onPress={() => setRole("seller")}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.roleIcon}>🏪</Text>
                            <Text style={[styles.roleLabel, role === "seller" && styles.roleLabelActive]}>
                                Vendedor
                            </Text>
                            <Text style={[styles.roleDesc, role === "seller" && styles.roleDescActive]}>
                                Vendo productos
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>USUARIO</Text>
                            <TextInput
                                style={[styles.input, focusedField === "username" && styles.inputFocused]}
                                placeholder="sin espacios"
                                placeholderTextColor="#9ca3af"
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
                                placeholderTextColor="#9ca3af"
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
                                placeholderTextColor="#9ca3af"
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
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.btnPrimaryText}>Crear Cuenta</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.btnSecondary} activeOpacity={0.7}>
                            <Link href="/(auth)/login" style={styles.btnSecondaryText}>
                                Ya tengo cuenta
                            </Link>
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={styles.footer}>Seguro · Privado · Tiempo Real</Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const DARK       = "#1a1f2e";
const ACCENT     = "#6c63ff";
const SELLER     = "#f59e0b";
const CLIENT     = "#10b981";
const GRAY_MID   = "#6b7280";
const GRAY_LIGHT = "#f8f9ff";
const GRAY_300   = "#e5e7eb";

const styles = StyleSheet.create({
    root:   { flex: 1, backgroundColor: GRAY_LIGHT },
    scroll: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 48 },

    header:        { alignItems: "center", marginBottom: 32 },
    logoContainer: {
        width: 64, height: 64, borderRadius: 20,
        backgroundColor: ACCENT,
        justifyContent: "center", alignItems: "center",
        marginBottom: 12,
    },
    logoIcon: { fontSize: 30 },
    brand:    { fontSize: 26, fontWeight: "700", color: DARK, letterSpacing: -0.5 },
    tagline:  { fontSize: 10, fontWeight: "600", color: GRAY_MID, letterSpacing: 3, marginTop: 4 },

    card: {
        backgroundColor: "#fff",
        borderRadius: 28,
        padding: 28,
        shadowColor: ACCENT,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
        elevation: 8,
    },

    titleLight: { fontSize: 38, fontWeight: "400", color: "#c4c9d4", letterSpacing: -1.5, lineHeight: 42 },
    titleDark:  { fontSize: 38, fontWeight: "700", color: DARK,      letterSpacing: -1.5, lineHeight: 42, marginTop: -4 },
    subtitle:   { fontSize: 14, color: GRAY_MID, marginTop: 6, marginBottom: 20 },

    errorBox:  { backgroundColor: "#fef2f2", borderRadius: 12, padding: 12, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: "#ef4444" },
    errorText: { color: "#dc2626", fontSize: 13 },

    label: { fontSize: 10, fontWeight: "700", color: GRAY_MID, letterSpacing: 2, marginBottom: 10 },

    roleContainer: { flexDirection: "row", gap: 12, marginBottom: 20 },
    roleBtn: {
        flex: 1, borderRadius: 16, padding: 16,
        alignItems: "center", borderWidth: 2,
        borderColor: GRAY_300, backgroundColor: "#fafafa",
    },
    roleBtnActive: { borderColor: ACCENT, backgroundColor: "#f0effe" },
    roleIcon:  { fontSize: 28, marginBottom: 6 },
    roleLabel: { fontSize: 14, fontWeight: "600", color: GRAY_MID },
    roleLabelActive: { color: ACCENT },
    roleDesc:  { fontSize: 11, color: "#9ca3af", marginTop: 2 },
    roleDescActive: { color: ACCENT },

    form:       { gap: 14 },
    fieldGroup: { gap: 6 },
    input: {
        borderWidth: 1.5, borderColor: GRAY_300, borderRadius: 14,
        paddingHorizontal: 16, paddingVertical: 14,
        fontSize: 15, color: DARK, backgroundColor: "#fafafa",
    },
    inputFocused: { borderColor: ACCENT, backgroundColor: "#fff" },

    btnPrimary:     { backgroundColor: ACCENT, borderRadius: 100, paddingVertical: 16, alignItems: "center", marginTop: 6 },
    btnDisabled:    { opacity: 0.6 },
    btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: 15 },
    btnSecondary:   { borderRadius: 100, paddingVertical: 14, alignItems: "center", backgroundColor: GRAY_300 },
    btnSecondaryText: { color: "#374151", fontWeight: "500", fontSize: 15 },

    footer: { textAlign: "center", marginTop: 28, fontSize: 11, color: "#9ca3af", letterSpacing: 2, fontWeight: "500" },
});