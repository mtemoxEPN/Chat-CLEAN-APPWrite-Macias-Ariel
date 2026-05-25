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
    const [emailSent, setEmailSent] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");
    const [role, setRole] = useState<"seller" | "client">("client");
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const { register, isLoading, error } = useAuth();

    const player = useVideoPlayer(
        "https://stream.mux.com/NcU3HlHeF7CUL86azTTzpy3Tlb00d6iF3BmCdFslMJYM.m3u8",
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
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.header}>
                        <Text style={styles.brand}>ShopChat</Text>
                        <Text style={styles.tagline}>MARKETPLACE · REAL TIME</Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.titleLight}>Crear</Text>
                        <Text style={styles.titleDark}>cuenta.</Text>
                        <Text style={styles.subtitle}>Elige cómo quieres participar.</Text>

                        {emailSent ? (
                            // ✅ Pantalla de éxito
                            <View style={styles.successBox}>
                                <Text style={styles.successIcon}>✉️</Text>
                                <Text style={styles.successTitle}>¡Revisa tu correo!</Text>
                                <Text style={styles.successText}>
                                    Te enviamos un enlace de verificación a{"\n"}
                                    <Text style={styles.successEmail}>{email}</Text>
                                </Text>
                                <Link href="/(auth)/login" asChild>
                                    <TouchableOpacity
                                        style={[styles.btnPrimary, { marginTop: 16 }]}
                                        activeOpacity={0.85}
                                    >
                                        <Text style={styles.btnPrimaryText}>Ir al Login</Text>
                                    </TouchableOpacity>
                                </Link>
                            </View>
                        ) : (
                            // ✅ Formulario normal
                            <>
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
                                        <Text style={[styles.roleLabel, role === "client" && styles.roleLabelActive]}>
                                            Cliente
                                        </Text>
                                        <Text style={styles.roleDesc}>Hago preguntas</Text>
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
                                        onPress={() => {
                                            register(
                                                { email, password, username, role },
                                                {
                                                    onSuccess: () => setEmailSent(true),
                                                    onError: () => setEmailSent(true), // siempre muestra la pantalla de éxito
                                                }
                                            );
                                        }}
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
                            </>
                        )}
                    </View>

                    <Text style={styles.footer}>Seguro · Privado · Tiempo Real</Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#000" },
    keyboardView: { flex: 1, zIndex: 2 },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.6)",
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
    brand: { fontSize: 32, fontWeight: "300", color: "#fff", letterSpacing: -1.5 },
    tagline: { fontSize: 10, fontWeight: "600", color: "rgba(255,255,255,0.45)", letterSpacing: 4, marginTop: 6 },

    card: {
        backgroundColor: "rgba(0,0,0,0.5)",
        borderRadius: 24,
        padding: 28,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.12)",
    },

    titleLight: { fontSize: 40, fontWeight: "300", color: "rgba(255,255,255,0.45)", letterSpacing: -1.5, lineHeight: 44 },
    titleDark: { fontSize: 40, fontWeight: "600", color: "#fff", letterSpacing: -1.5, lineHeight: 44, marginTop: -4 },
    subtitle: { fontSize: 14, color: "rgba(255,255,255,0.45)", marginTop: 8, marginBottom: 28 },

    errorBox: { backgroundColor: "rgba(239,68,68,0.15)", borderRadius: 12, padding: 12, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: "#ef4444" },
    errorText: { color: "#ef4444", fontSize: 13 },

    successBox: { alignItems: "center", paddingVertical: 20, gap: 12 },
    successIcon: { fontSize: 48 },
    successTitle: { fontSize: 24, fontWeight: "600", color: "#fff", letterSpacing: -0.5 },
    successText: { fontSize: 14, color: "rgba(255,255,255,0.5)", textAlign: "center", lineHeight: 22 },
    successEmail: { color: "rgba(255,255,255,0.85)", fontWeight: "500" },

    form: { gap: 16 },
    fieldGroup: { gap: 6 },
    label: { fontSize: 10, fontWeight: "600", color: "rgba(255,255,255,0.45)", letterSpacing: 2, marginBottom: 4 },
    input: {
        borderWidth: 1, borderColor: "rgba(255,255,255,0.12)", borderRadius: 14,
        paddingHorizontal: 16, paddingVertical: 14,
        fontSize: 15, color: "#fff", backgroundColor: "rgba(255,255,255,0.06)",
    },
    inputFocused: { borderColor: "rgba(255,255,255,0.4)", backgroundColor: "rgba(255,255,255,0.1)" },

    btnPrimary: { backgroundColor: "#fff", borderRadius: 100, paddingVertical: 16, alignItems: "center", marginTop: 8 },
    btnDisabled: { opacity: 0.5 },
    btnPrimaryText: { color: "#000", fontWeight: "600", fontSize: 15, letterSpacing: -0.3 },
    btnSecondary: { borderRadius: 100, paddingVertical: 15, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.15)", backgroundColor: "rgba(255,255,255,0.04)" },
    btnSecondaryText: { color: "rgba(255,255,255,0.8)", fontWeight: "500", fontSize: 15 },

    footer: { textAlign: "center", marginTop: 32, fontSize: 11, color: "rgba(255,255,255,0.25)", letterSpacing: 3, fontWeight: "500" },

    roleContainer: { flexDirection: "row", gap: 12, marginBottom: 20, marginTop: 4 },
    roleBtn: { flex: 1, borderRadius: 16, padding: 16, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.04)" },
    roleBtnActive: { borderColor: "rgba(255,255,255,0.5)", backgroundColor: "rgba(255,255,255,0.1)" },
    roleIcon: { fontSize: 28, marginBottom: 6 },
    roleLabel: { fontSize: 14, fontWeight: "600", color: "rgba(255,255,255,0.5)" },
    roleLabelActive: { color: "#fff" },
    roleDesc: { fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 },
});