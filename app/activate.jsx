import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "../store/useAppStore";

function formatKey(raw) {
  const clean = raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16);
  return (clean.match(/.{1,4}/g) || []).join("-");
}

export default function ActivatePage() {
  const { pendingUser, activate } = useAppStore();

  const prefilled = pendingUser?.licenseKey ? formatKey(pendingUser.licenseKey.replace(/-/g, "")) : "";
  const [key, setKey]         = useState(prefilled);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleKeyChange = (v) => {
    let raw = v.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16);
    setKey((raw.match(/.{1,4}/g) || []).join("-"));
    setError("");
  };

  const handleActivate = async () => {
    const stripped = key.replace(/-/g, "");
    if (stripped.length < 1) { setError("Please enter your license key."); return; }
    setLoading(true);
    setError("");
    try {
      await activate(stripped);
      router.replace("/(tabs)/dashboard");
    } catch (err) {
      setError(err?.message || "Activation failed. Check your key and try again.");
    } finally {
      setLoading(false);
    }
  };

  const emailSent      = pendingUser?.emailSent === true;
  const hasPrefilled   = Boolean(prefilled);

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <TouchableOpacity style={s.back} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#6B6460" />
            <Text style={s.backText}>Back</Text>
          </TouchableOpacity>

          {/* Logo */}
          <View style={s.logoWrap}>
            <View style={s.logoCircle}>
              <Ionicons name="key" size={34} color="#8B0000" />
            </View>
          </View>

          <Text style={s.title}>
            <Text style={{ color: "#1A1A1A" }}>Ethnos</Text>
            <Text style={s.titleRed}>Home</Text>
          </Text>

          <View style={s.card}>
            {/* Status message */}
            {hasPrefilled && !emailSent ? (
              <View style={s.infoBanner}>
                <Ionicons name="time-outline" size={16} color="#D97706" style={{ marginTop: 1 }} />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={s.infoTitle}>Email service not yet configured</Text>
                  <Text style={s.infoBody}>
                    Your key has been pre-filled below. Copy it somewhere safe before continuing.
                  </Text>
                </View>
              </View>
            ) : emailSent ? (
              <Text style={s.emailHint}>
                Your license key was sent to{" "}
                <Text style={{ fontWeight: "700", color: "#1A1A1A" }}>{pendingUser?.email}</Text>.
                Check your inbox and enter it below.
              </Text>
            ) : null}

            {/* Key input */}
            <Text style={s.label}>License Key</Text>
            <View style={[s.inputRow, error && s.inputError]}>
              <Ionicons name="key-outline" size={18} color="#9C8E87" style={{ marginRight: 10 }} />
              <TextInput
                style={[s.input, { fontFamily: Platform.OS === "ios" ? "Courier" : "monospace", letterSpacing: 4 }]}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                placeholderTextColor="#C0B8B0"
                value={key}
                onChangeText={handleKeyChange}
                autoCapitalize="characters"
                autoCorrect={false}
              />
            </View>
            {error ? <Text style={s.errText}>{error}</Text> : <View style={{ height: 16 }} />}

            <TouchableOpacity
              style={[s.btn, loading && s.btnDisabled]}
              onPress={handleActivate}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={s.btnText}>Activate Licence</Text>
              }
            </TouchableOpacity>

            <Text style={s.contactText}>
              Don't have a license?{" "}
              <Text style={{ color: "#8B0000", fontWeight: "600" }}>Contact Admin</Text>
            </Text>
          </View>

          <Text style={s.copyright}>Protected by Ethnos Home Security</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: "#F0EDE8" },
  scroll:     { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40 },
  back:       { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 32 },
  backText:   { color: "#6B6460", fontSize: 14 },
  logoWrap:   { alignItems: "center", marginBottom: 16 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: "#8B0000", backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  title:      { textAlign: "center", fontSize: 26, fontWeight: "700", marginBottom: 20, letterSpacing: -0.5 },
  titleRed:   { color: "#8B0000" },
  card:       { backgroundColor: "#fff", borderRadius: 24, padding: 24, borderWidth: 1, borderColor: "#E3DBD3", shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  infoBanner: { flexDirection: "row", alignItems: "flex-start", backgroundColor: "#FFFBEB", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#FDE68A", marginBottom: 16 },
  infoTitle:  { color: "#92400E", fontWeight: "700", fontSize: 13, marginBottom: 4 },
  infoBody:   { color: "#B45309", fontSize: 12, lineHeight: 17 },
  emailHint:  { color: "#6B6460", fontSize: 13, textAlign: "center", marginBottom: 16, lineHeight: 18 },
  label:      { fontSize: 11, fontWeight: "700", color: "#6B6460", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  inputRow:   { flexDirection: "row", alignItems: "center", borderWidth: 2, borderColor: "#DDD6CE", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, backgroundColor: "#FAFAF9" },
  inputError: { borderColor: "#EF4444" },
  input:      { flex: 1, fontSize: 14, color: "#1A1A1A" },
  errText:    { color: "#EF4444", fontSize: 12, marginTop: 6, marginLeft: 4 },
  btn:        { backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 16, alignItems: "center", marginTop: 16, shadowColor: "#8B0000", shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  btnDisabled:{ opacity: 0.65 },
  btnText:    { color: "#fff", fontWeight: "700", fontSize: 15 },
  contactText:{ textAlign: "center", color: "#9C8E87", fontSize: 12, marginTop: 16 },
  copyright:  { textAlign: "center", color: "#B0A89E", fontSize: 11, marginTop: 28 },
});