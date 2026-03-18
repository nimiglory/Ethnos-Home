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

export default function SignupPage() {
  const [name, setName]     = useState("");
  const [email, setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { signup } = useAppStore();

  const validate = () => {
    const e = {};
    if (!name.trim())  e.name  = "Full name is required";
    if (!email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      await signup(name.trim(), email.trim());
      router.push("/activate");
    } catch (err) {
      setErrors({ submit: err?.message || "Unable to sign up right now." });
    } finally {
      setLoading(false);
    }
  };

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
          {/* Logo */}
          <View style={s.logoWrap}>
            <View style={s.logoCircle}>
              <Ionicons name="shield-checkmark" size={36} color="#8B0000" />
            </View>
          </View>

          <Text style={s.title}>
            Ethnos <Text style={s.titleRed}>Home</Text>
          </Text>
          <Text style={s.subtitle}>Sign in to get your license and activate protection</Text>

          <View style={s.card}>
            {/* Name */}
            <View style={s.fieldWrap}>
              <View style={[s.inputRow, errors.name && s.inputError]}>
                <Ionicons name="person-outline" size={18} color="#9C8E87" style={s.icon} />
                <TextInput
                  style={s.input}
                  placeholder="Full Name"
                  placeholderTextColor="#AEA49C"
                  value={name}
                  onChangeText={v => { setName(v); setErrors(p => ({ ...p, name: "" })); }}
                  autoCapitalize="words"
                />
              </View>
              {errors.name ? <Text style={s.errText}>{errors.name}</Text> : null}
            </View>

            {/* Email */}
            <View style={s.fieldWrap}>
              <View style={[s.inputRow, errors.email && s.inputError]}>
                <Ionicons name="mail-outline" size={18} color="#9C8E87" style={s.icon} />
                <TextInput
                  style={s.input}
                  placeholder="Email Address"
                  placeholderTextColor="#AEA49C"
                  value={email}
                  onChangeText={v => { setEmail(v); setErrors(p => ({ ...p, email: "" })); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              {errors.email ? <Text style={s.errText}>{errors.email}</Text> : null}
            </View>

            {errors.submit ? <Text style={[s.errText, { textAlign: "center", marginBottom: 8 }]}>{errors.submit}</Text> : null}

            <TouchableOpacity
              style={[s.btn, loading && s.btnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={s.btnText}>Sign in & Get License</Text>
              }
            </TouchableOpacity>
          </View>

          <Text style={s.copyright}>Copyright © Ethnos Cyber Limited.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: "#F5F0EB" },
  scroll:     { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40 },
  logoWrap:   { alignItems: "center", marginBottom: 20 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#FDF0F0", borderWidth: 2, borderColor: "rgba(139,0,0,0.2)", alignItems: "center", justifyContent: "center" },
  title:      { textAlign: "center", fontSize: 28, fontWeight: "700", color: "#1A1A1A", marginBottom: 6, letterSpacing: -0.5 },
  titleRed:   { color: "#8B0000" },
  subtitle:   { textAlign: "center", color: "#6B6460", fontSize: 13, marginBottom: 32 },
  card:       { backgroundColor: "#fff", borderRadius: 24, padding: 24, borderWidth: 1, borderColor: "#E8E0D8", shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  fieldWrap:  { marginBottom: 16 },
  inputRow:   { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#DDD6CE", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, backgroundColor: "#FAFAF9" },
  inputError: { borderColor: "#EF4444" },
  icon:       { marginRight: 10 },
  input:      { flex: 1, fontSize: 14, color: "#1A1A1A" },
  errText:    { color: "#EF4444", fontSize: 12, marginTop: 4, marginLeft: 4 },
  btn:        { backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 16, alignItems: "center", marginTop: 8, shadowColor: "#8B0000", shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  btnDisabled:{ opacity: 0.65 },
  btnText:    { color: "#fff", fontWeight: "700", fontSize: 15 },
  copyright:  { textAlign: "center", color: "#B0A89E", fontSize: 11, marginTop: 28 },
});