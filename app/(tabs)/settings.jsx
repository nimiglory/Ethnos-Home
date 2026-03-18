import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal, Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "../../store/useAppStore";

export default function SettingsPage() {
  const { userData, logout } = useAppStore();
  const [settings, setSettings] = useState({
    launchOnStartup:   false,
    showNotifications: false,
    scanSettings:      false,
    scanArchives:      false,
    deepScan:          false,
    scanRemovable:     false,
  });
  const [schedules, setSchedules]             = useState([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newSchedule, setNewSchedule]         = useState({ type: "Quick Scan", frequency: "Daily", time: "08:00" });
  const [confirmLogout, setConfirmLogout]     = useState(false);

  const toggle = (key) => setSettings((p) => ({ ...p, [key]: !p[key] }));
  const addSchedule = () => { setSchedules((p) => [...p, { ...newSchedule, id: Date.now() }]); setShowScheduleModal(false); };

  const handleLogout = () => {
    setConfirmLogout(false);
    logout();
    router.replace("/signup");
  };

  const SettingRow = ({ icon, label, sub, settingKey, last }) => (
    <View style={[s.row, !last && s.rowBorder]}>
      <View style={s.rowLeft}>
        <Ionicons name={icon} size={20} color="#1A1A1A" style={s.rowIcon} />
        <View>
          <Text style={s.rowLabel}>{label}</Text>
          <Text style={s.rowSub}>{sub}</Text>
        </View>
      </View>
      <Switch
        value={settings[settingKey]}
        onValueChange={() => toggle(settingKey)}
        trackColor={{ false: "#D1C9C2", true: "#8B0000" }}
        thumbColor="#fff"
      />
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Text style={s.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* General */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Ionicons name="settings-outline" size={18} color="#1A1A1A" />
            <View style={{ marginLeft: 10 }}>
              <Text style={s.sectionTitle}>General</Text>
              <Text style={s.sectionSub}>Configure general application behavior</Text>
            </View>
          </View>
          <SettingRow icon="desktop-outline"       label="Launch on system startup"  sub="Start protection when device boots"      settingKey="launchOnStartup" />
          <SettingRow icon="notifications-outline" label="Show notifications"         sub="Display alerts for threats and updates"  settingKey="showNotifications" last />
        </View>

        {/* Scan Settings */}
        <View style={s.section}>
          <View style={[s.sectionHeader, { justifyContent: "space-between" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="scan-outline" size={18} color="#1A1A1A" />
              <View style={{ marginLeft: 10 }}>
                <Text style={s.sectionTitle}>Scan Settings</Text>
                <Text style={s.sectionSub}>Configure how scans are performed</Text>
              </View>
            </View>
            <Switch value={settings.scanSettings} onValueChange={() => toggle("scanSettings")} trackColor={{ false: "#D1C9C2", true: "#8B0000" }} thumbColor="#fff" />
          </View>
          <SettingRow icon="archive-outline"  label="Scan archives (ZIP, RAR)"         sub="Check inside compressed files"        settingKey="scanArchives" />
          <SettingRow icon="search-outline"   label="Deep scan (slower, more thorough)" sub="Use advanced heuristic analysis"       settingKey="deepScan" />
          <SettingRow icon="hardware-chip-outline" label="Scan removable drives"        sub="Check USB drives when connected"        settingKey="scanRemovable" last />
        </View>

        {/* Scheduled Scans */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Ionicons name="time-outline" size={18} color="#1A1A1A" />
            <Text style={[s.sectionTitle, { marginLeft: 10 }]}>Scheduled Scans</Text>
          </View>
          <TouchableOpacity style={s.addScheduleBtn} onPress={() => setShowScheduleModal(true)}>
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={s.addScheduleBtnText}>Create Schedule</Text>
          </TouchableOpacity>
          {schedules.length === 0 ? (
            <Text style={s.noSchedules}>No scheduled scans configured</Text>
          ) : (
            schedules.map((sch) => (
              <View key={sch.id} style={s.scheduleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.scheduleTitle}>{sch.type}</Text>
                  <Text style={s.scheduleMeta}>{sch.frequency} at {sch.time}</Text>
                </View>
                <TouchableOpacity onPress={() => setSchedules((p) => p.filter((x) => x.id !== sch.id))}>
                  <Ionicons name="close" size={18} color="#9C8E87" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Account */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 }]}>Account</Text>
          <TouchableOpacity style={[s.row, { borderTopWidth: 1, borderTopColor: "#F0EBE5" }]} onPress={() => setConfirmLogout(true)}>
            <Ionicons name="log-out-outline" size={20} color="#DC2626" style={s.rowIcon} />
            <Text style={[s.rowLabel, { color: "#DC2626" }]}>Sign out</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Schedule modal */}
      <Modal visible={showScheduleModal} transparent animationType="slide" onRequestClose={() => setShowScheduleModal(false)}>
        <Pressable style={s.overlay} onPress={() => setShowScheduleModal(false)} />
        <View style={s.modalSheet}>
          <Text style={s.modalTitle}>Create Scheduled Scan</Text>
          <Text style={s.modalLabel}>Scan Type</Text>
          <View style={s.pickerBox}><Text style={s.pickerText}>Quick Scan</Text></View>
          <Text style={s.modalLabel}>Frequency</Text>
          {["Daily", "Weekly", "Monthly"].map((f) => (
            <TouchableOpacity key={f} style={[s.pickerOpt, newSchedule.frequency === f && s.pickerOptActive]} onPress={() => setNewSchedule((p) => ({ ...p, frequency: f }))}>
              <Text style={[s.pickerOptText, newSchedule.frequency === f && { color: "#8B0000", fontWeight: "600" }]}>{f}</Text>
              {newSchedule.frequency === f && <Ionicons name="checkmark" size={16} color="#8B0000" />}
            </TouchableOpacity>
          ))}
          <View style={s.modalBtns}>
            <TouchableOpacity style={s.modalCancel} onPress={() => setShowScheduleModal(false)}>
              <Text style={s.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.modalSave} onPress={addSchedule}>
              <Text style={s.modalSaveText}>Save Schedule</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Confirm logout modal */}
      <Modal visible={confirmLogout} transparent animationType="fade" onRequestClose={() => setConfirmLogout(false)}>
        <Pressable style={s.overlay} onPress={() => setConfirmLogout(false)} />
        <View style={s.confirmSheet}>
          <Text style={s.confirmTitle}>Sign Out?</Text>
          <Text style={s.confirmDesc}>You will need to re-enter your license key to sign back in.</Text>
          <View style={s.confirmBtns}>
            <TouchableOpacity style={s.confirmCancel} onPress={() => setConfirmLogout(false)}>
              <Text style={s.confirmCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.confirmLogout} onPress={handleLogout}>
              <Text style={s.confirmLogoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: "#F5F0EB" },
  header:       { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title:        { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  scroll:       { paddingHorizontal: 20, paddingBottom: 40 },
  section:      { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E3DBD3", marginBottom: 16, overflow: "hidden" },
  sectionHeader:{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#F0EBE5" },
  sectionTitle: { fontWeight: "700", color: "#1A1A1A", fontSize: 14 },
  sectionSub:   { color: "#9C8E87", fontSize: 12, marginTop: 2 },
  row:          { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  rowBorder:    { borderBottomWidth: 1, borderBottomColor: "#F0EBE5" },
  rowLeft:      { flexDirection: "row", alignItems: "center", flex: 1 },
  rowIcon:      { marginRight: 12 },
  rowLabel:     { fontWeight: "600", color: "#1A1A1A", fontSize: 14 },
  rowSub:       { color: "#9C8E87", fontSize: 12, marginTop: 2 },
  addScheduleBtn:{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#8B0000", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, margin: 14, alignSelf: "flex-start" },
  addScheduleBtnText:{ color: "#fff", fontWeight: "700", fontSize: 13 },
  noSchedules:  { color: "#9C8E87", fontSize: 13, paddingHorizontal: 16, paddingBottom: 14 },
  scheduleRow:  { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: "#F0EBE5" },
  scheduleTitle:{ fontWeight: "600", color: "#1A1A1A", fontSize: 13 },
  scheduleMeta: { color: "#9C8E87", fontSize: 12, marginTop: 2 },
  overlay:      { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  modalSheet:   { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle:   { fontWeight: "700", fontSize: 18, color: "#1A1A1A", marginBottom: 16 },
  modalLabel:   { fontSize: 12, fontWeight: "700", color: "#6B6460", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8, marginTop: 12 },
  pickerBox:    { backgroundColor: "#F5F0EB", borderRadius: 10, padding: 12 },
  pickerText:   { color: "#1A1A1A", fontSize: 14 },
  pickerOpt:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  pickerOptActive:{ backgroundColor: "#FDF8F8" },
  pickerOptText:{ fontSize: 14, color: "#1A1A1A" },
  modalBtns:    { flexDirection: "row", gap: 12, marginTop: 20 },
  modalCancel:  { flex: 1, borderWidth: 1.5, borderColor: "#E3DBD3", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  modalCancelText:{ color: "#6B6460", fontWeight: "600" },
  modalSave:    { flex: 1, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  modalSaveText:{ color: "#fff", fontWeight: "700" },
  confirmSheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, alignItems: "center" },
  confirmTitle: { fontSize: 20, fontWeight: "700", color: "#1A1A1A", marginBottom: 8 },
  confirmDesc:  { fontSize: 13, color: "#6B6460", textAlign: "center", lineHeight: 18, marginBottom: 24 },
  confirmBtns:  { flexDirection: "row", gap: 12, width: "100%" },
  confirmCancel:{ flex: 1, borderWidth: 1.5, borderColor: "#E3DBD3", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmCancelText:{ color: "#6B6460", fontWeight: "600" },
  confirmLogout:{ flex: 1, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmLogoutText:{ color: "#fff", fontWeight: "700" },
});