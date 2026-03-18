import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal, Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "../../store/useAppStore";

export default function LicensePage() {
  const { userData } = useAppStore();
  const [showChange, setShowChange]       = useState(false);
  const [showDeactivate, setShowDeactivate] = useState(false);

  const licenseKey    = userData?.licenseKey || "N/A";
  const daysRemaining = userData?.daysRemaining ?? 3;
  const isActive      = userData?.status === "active";

  const urgencyBg   = daysRemaining <= 3  ? "#FFFBEB" : daysRemaining <= 7 ? "#FFFBEB" : "#F0FDF4";
  const urgencyBorder = daysRemaining <= 3 ? "#FCD34D" : daysRemaining <= 7 ? "#FDE68A" : "#BBF7D0";
  const urgencyText = daysRemaining <= 3  ? "#92400E" : daysRemaining <= 7 ? "#92400E" : "#065F46";
  const urgencyIcon = daysRemaining <= 3  ? "#D97706" : "#16A34A";

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>License</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Current License Status card */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Ionicons name="key-outline" size={18} color="#1A1A1A" />
            <Text style={s.cardTitle}>Current License Status</Text>
          </View>

          {/* Status row */}
          <View style={s.statusRow}>
            {/* Big icon */}
            <View style={[s.statusIcon, { backgroundColor: isActive ? "#D1FAE5" : "#FEE2E2" }]}>
              <Ionicons name={isActive ? "checkmark-circle" : "close-circle"} size={44} color={isActive ? "#059669" : "#DC2626"} />
            </View>

            {/* Details grid */}
            <View style={s.statusDetails}>
              <View style={s.detailRow}>
                <View style={s.detailCell}>
                  <Text style={s.detailLabel}>Status</Text>
                  <Text style={[s.detailValue, { color: isActive ? "#059669" : "#DC2626" }]}>
                    {isActive ? "ACTIVE" : "INACTIVE"}
                  </Text>
                </View>
                <View style={s.detailCell}>
                  <Text style={s.detailLabel}>Type</Text>
                  <Text style={s.detailValue}>{userData?.type || "Trial"}</Text>
                </View>
              </View>
              <View style={s.detailRow}>
                <View style={s.detailCell}>
                  <Text style={s.detailLabel}>Expires</Text>
                  <Text style={s.detailValue}>{userData?.expires || "—"}</Text>
                </View>
                <View style={s.detailCell}>
                  <Text style={s.detailLabel}>Devices</Text>
                  <Text style={s.detailValue}>{userData?.devicesUsed ?? 1} / {userData?.devicesTotal ?? 3}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* License key box */}
          <View style={s.keyBox}>
            <Text style={s.keyLabel}>License Key</Text>
            <Text style={s.keyValue}>{licenseKey}</Text>
          </View>

          {/* Days remaining banner */}
          <View style={[s.daysBanner, { backgroundColor: urgencyBg, borderColor: urgencyBorder }]}>
            <Ionicons name="calendar-outline" size={16} color={urgencyIcon} style={{ marginRight: 8 }} />
            <Text style={[s.daysText, { color: urgencyText }]}>
              {daysRemaining} day{daysRemaining !== 1 ? "s" : ""} remaining
            </Text>
          </View>
        </View>

        {/* License Actions card */}
        <View style={s.card}>
          <Text style={s.cardTitle}>License Actions</Text>
          <Text style={s.cardSub}>Manage your license and device activation</Text>

          <View style={s.actionsRow}>
            <TouchableOpacity style={s.actionBtn} onPress={() => setShowChange(true)} activeOpacity={0.85}>
              <Ionicons name="refresh" size={15} color="#fff" />
              <Text style={s.actionBtnText}>Change License Key</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.actionBtn} onPress={() => setShowDeactivate(true)} activeOpacity={0.85}>
              <Ionicons name="desktop-outline" size={15} color="#fff" />
              <Text style={s.actionBtnText}>Deactivate License</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>

      {/* Change key modal */}
      <Modal visible={showChange} transparent animationType="slide" onRequestClose={() => setShowChange(false)}>
        <Pressable style={s.overlay} onPress={() => setShowChange(false)} />
        <View style={s.sheet}>
          <Text style={s.sheetTitle}>Change License Key</Text>
          <Text style={s.sheetDesc}>This feature will be available once the backend is connected.</Text>
          <TouchableOpacity style={s.sheetBtn} onPress={() => setShowChange(false)}>
            <Text style={s.sheetBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Deactivate modal */}
      <Modal visible={showDeactivate} transparent animationType="slide" onRequestClose={() => setShowDeactivate(false)}>
        <Pressable style={s.overlay} onPress={() => setShowDeactivate(false)} />
        <View style={[s.sheet, { alignItems: "center" }]}>
          <View style={s.deactivateIcon}>
            <Ionicons name="warning" size={28} color="#DC2626" />
          </View>
          <Text style={s.sheetTitle}>Deactivate License?</Text>
          <Text style={[s.sheetDesc, { textAlign: "center" }]}>
            This will remove this device from your license. You can reactivate later.
          </Text>
          <View style={s.deactivateBtns}>
            <TouchableOpacity style={s.deactivateCancelBtn} onPress={() => setShowDeactivate(false)}>
              <Text style={s.deactivateCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.deactivateConfirmBtn} onPress={() => setShowDeactivate(false)}>
              <Text style={s.deactivateConfirmText}>Deactivate</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: "#F5F0EB" },
  header:         { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title:          { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  scroll:         { paddingHorizontal: 20, paddingBottom: 40 },
  card:           { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E3DBD3", padding: 16, marginBottom: 16 },
  cardHeader:     { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "#F0EBE5" },
  cardTitle:      { fontWeight: "700", color: "#1A1A1A", fontSize: 15 },
  cardSub:        { color: "#9C8E87", fontSize: 13, marginTop: 4, marginBottom: 14 },
  statusRow:      { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 16 },
  statusIcon:     { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  statusDetails:  { flex: 1, gap: 10 },
  detailRow:      { flexDirection: "row", gap: 20 },
  detailCell:     { flex: 1 },
  detailLabel:    { fontSize: 11, color: "#9C8E87", marginBottom: 2 },
  detailValue:    { fontWeight: "700", color: "#1A1A1A", fontSize: 13 },
  keyBox:         { backgroundColor: "#F5F0EB", borderRadius: 12, padding: 14, marginBottom: 10 },
  keyLabel:       { fontSize: 11, color: "#9C8E87", marginBottom: 6 },
  keyValue:       { fontWeight: "700", color: "#1A1A1A", fontSize: 15, letterSpacing: 2, fontFamily: "monospace" },
  daysBanner:     { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, borderWidth: 1 },
  daysText:       { fontWeight: "600", fontSize: 13 },
  actionsRow:     { flexDirection: "row", gap: 10 },
  actionBtn:      { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 12 },
  actionBtnText:  { color: "#fff", fontWeight: "700", fontSize: 12 },
  overlay:        { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet:          { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  sheetTitle:     { fontWeight: "700", fontSize: 18, color: "#1A1A1A", marginBottom: 8 },
  sheetDesc:      { fontSize: 13, color: "#6B6460", lineHeight: 18, marginBottom: 20 },
  sheetBtn:       { backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  sheetBtnText:   { color: "#fff", fontWeight: "700", fontSize: 14 },
  deactivateIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  deactivateBtns: { flexDirection: "row", gap: 12, width: "100%", marginTop: 4 },
  deactivateCancelBtn:{ flex: 1, borderWidth: 1.5, borderColor: "#E3DBD3", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  deactivateCancelText:{ color: "#6B6460", fontWeight: "600" },
  deactivateConfirmBtn:{ flex: 1, backgroundColor: "#DC2626", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  deactivateConfirmText:{ color: "#fff", fontWeight: "700" },
});