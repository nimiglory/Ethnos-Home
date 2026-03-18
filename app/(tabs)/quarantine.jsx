import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal, Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "../../store/useAppStore";

const severityStyle = (s) =>
  s === "high"   ? { bg: "#FEE2E2", text: "#B91C1C" } :
  s === "medium" ? { bg: "#FEF3C7", text: "#92400E" } :
                   { bg: "#D1FAE5", text: "#065F46" };

export default function QuarantinePage() {
  const { quarantineItems, deleteItem, restoreItem, deleteAll } = useAppStore();
  const [search, setSearch]               = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [showAll, setShowAll]             = useState(false);
  const SHOW_MAX = 8;

  const filtered = quarantineItems.filter((i) => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) ||
      (i.path || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = severityFilter === "All" || i.severity === severityFilter.toLowerCase();
    return matchSearch && matchFilter;
  });
  const visible = showAll ? filtered : filtered.slice(0, SHOW_MAX);

  return (
    <SafeAreaView style={q.safe}>
      <View style={q.header}>
        <View style={q.titleRow}>
          <Text style={q.title}>Quarantine</Text>
          {quarantineItems.length > 0 && (
            <View style={q.countPill}>
              <Text style={q.countText}>{quarantineItems.length} items</Text>
            </View>
          )}
        </View>
        {quarantineItems.length > 0 && (
          <TouchableOpacity style={q.deleteAllBtn} onPress={() => setConfirmDeleteAll(true)}>
            <Ionicons name="trash" size={14} color="#fff" />
            <Text style={q.deleteAllText}>Delete All</Text>
          </TouchableOpacity>
        )}
      </View>

      {quarantineItems.length === 0 ? (
        <View style={q.emptyWrap}>
          <View style={q.emptyIcon}>
            <Ionicons name="checkmark-circle" size={40} color="#16A34A" />
          </View>
          <Text style={q.emptyTitle}>Quarantine is empty</Text>
          <Text style={q.emptyDesc}>No threats have been quarantined yet. Run a Quick Scan to check your system.</Text>
          <TouchableOpacity style={q.scanBtn} onPress={() => router.push("/(tabs)/scan")}>
            <Ionicons name="scan" size={16} color="#fff" />
            <Text style={q.scanBtnText}>Run a Scan</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Search + filter */}
          <View style={q.toolbar}>
            <View style={q.searchRow}>
              <Ionicons name="search" size={16} color="#9C8E87" style={{ marginRight: 8 }} />
              <TextInput
                style={q.searchInput}
                placeholder="Search by name or path…"
                placeholderTextColor="#C0B8B0"
                value={search}
                onChangeText={(v) => { setSearch(v); setShowAll(false); }}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Ionicons name="close-circle" size={16} color="#C0B8B0" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity style={q.filterBtn} onPress={() => setShowFilterMenu(true)}>
              <Ionicons name="filter" size={14} color="#8B0000" />
              <Text style={q.filterBtnText}>{severityFilter === "All" ? "All" : severityFilter}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={q.scroll} showsVerticalScrollIndicator={false}>
            {filtered.length === 0 ? (
              <View style={q.emptyBox}>
                <Text style={q.emptyDesc}>No items match your search or filter.</Text>
              </View>
            ) : (
              <>
                {visible.map((item) => {
                  const sp = severityStyle(item.severity);
                  return (
                    <View key={item.id} style={q.itemCard}>
                      <View style={q.itemTop}>
                        <View style={q.itemIcon}>
                          <Ionicons name="warning-outline" size={18} color="#8B0000" />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <View style={q.itemNameRow}>
                            <Text style={q.itemName} numberOfLines={1}>{item.name}</Text>
                            <View style={[q.sevPill, { backgroundColor: sp.bg }]}>
                              <Text style={[q.sevText, { color: sp.text }]}>{item.severity}</Text>
                            </View>
                            <View style={q.typePill}>
                              <Text style={q.typeText}>{item.type}</Text>
                            </View>
                          </View>
                          <Text style={q.itemDate}>Detected: {item.date}</Text>
                          <Text style={q.itemPath} numberOfLines={1}>{item.path}</Text>
                        </View>
                      </View>
                      <View style={q.itemActions}>
                        <TouchableOpacity style={q.restoreBtn} onPress={() => restoreItem(item.id)}>
                          <Ionicons name="refresh" size={14} color="#6B6460" />
                          <Text style={q.restoreBtnText}>Restore</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={q.deleteBtn} onPress={() => deleteItem(item.id)}>
                          <Ionicons name="trash" size={14} color="#fff" />
                          <Text style={q.deleteBtnText}>Delete</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
                {filtered.length > SHOW_MAX && (
                  <TouchableOpacity style={q.showMoreBtn} onPress={() => setShowAll((p) => !p)}>
                    <Text style={q.showMoreText}>
                      {showAll ? "Show less" : `Show ${filtered.length - SHOW_MAX} more items`}
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </ScrollView>
        </>
      )}

      {/* Severity filter modal */}
      <Modal visible={showFilterMenu} transparent animationType="fade" onRequestClose={() => setShowFilterMenu(false)}>
        <Pressable style={q.overlay} onPress={() => setShowFilterMenu(false)} />
        <View style={q.sheet}>
          <Text style={q.sheetTitle}>Filter by Severity</Text>
          {["All", "High", "Medium", "Low"].map((f) => (
            <TouchableOpacity
              key={f}
              style={[q.sheetOpt, severityFilter === f && q.sheetOptActive]}
              onPress={() => { setSeverityFilter(f); setShowFilterMenu(false); setShowAll(false); }}
            >
              <Text style={[q.sheetOptText, severityFilter === f && { color: "#8B0000", fontWeight: "600" }]}>
                {f === "All" ? "All Severity" : `${f} severity`}
              </Text>
              {severityFilter === f && <Ionicons name="checkmark" size={16} color="#8B0000" />}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Confirm delete all modal */}
      <Modal visible={confirmDeleteAll} transparent animationType="fade" onRequestClose={() => setConfirmDeleteAll(false)}>
        <Pressable style={q.overlay} onPress={() => setConfirmDeleteAll(false)} />
        <View style={q.confirmSheet}>
          <View style={q.confirmIcon}>
            <Ionicons name="warning" size={28} color="#DC2626" />
          </View>
          <Text style={q.confirmTitle}>Delete All Items?</Text>
          <Text style={q.confirmDesc}>
            This will permanently delete all {quarantineItems.length} quarantined items. This cannot be undone.
          </Text>
          <View style={q.confirmBtns}>
            <TouchableOpacity style={q.confirmCancel} onPress={() => setConfirmDeleteAll(false)}>
              <Text style={q.confirmCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={q.confirmDelete} onPress={() => { deleteAll(); setConfirmDeleteAll(false); }}>
              <Text style={q.confirmDeleteText}>Delete All</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const q = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: "#F5F0EB" },
  header:       { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  titleRow:     { flexDirection: "row", alignItems: "center", gap: 10 },
  title:        { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  countPill:    { backgroundColor: "#F0EDE8", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  countText:    { color: "#9C8E87", fontSize: 12, fontWeight: "600" },
  deleteAllBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#8B0000", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  deleteAllText:{ color: "#fff", fontWeight: "700", fontSize: 13 },
  emptyWrap:    { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  emptyIcon:    { width: 80, height: 80, borderRadius: 40, backgroundColor: "#F0FDF4", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle:   { fontSize: 20, fontWeight: "700", color: "#1A1A1A", marginBottom: 8 },
  emptyDesc:    { fontSize: 13, color: "#9C8E87", textAlign: "center", lineHeight: 18, maxWidth: 280 },
  scanBtn:      { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#8B0000", borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, marginTop: 20 },
  scanBtnText:  { color: "#fff", fontWeight: "700", fontSize: 14 },
  toolbar:      { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginBottom: 8 },
  searchRow:    { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: "#E3DBD3" },
  searchInput:  { flex: 1, fontSize: 14, color: "#1A1A1A" },
  filterBtn:    { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: "#E3DBD3" },
  filterBtnText:{ color: "#8B0000", fontWeight: "600", fontSize: 13 },
  scroll:       { paddingHorizontal: 20, paddingBottom: 32 },
  emptyBox:     { alignItems: "center", padding: 28 },
  itemCard:     { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#E3DBD3" },
  itemTop:      { flexDirection: "row", alignItems: "flex-start", marginBottom: 12 },
  itemIcon:     { width: 40, height: 40, borderRadius: 20, backgroundColor: "#FDF0F0", alignItems: "center", justifyContent: "center" },
  itemNameRow:  { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 },
  itemName:     { fontWeight: "700", color: "#1A1A1A", fontSize: 13, flexShrink: 1 },
  sevPill:      { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  sevText:      { fontSize: 10, fontWeight: "700" },
  typePill:     { backgroundColor: "#F0EBE5", borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  typeText:     { fontSize: 10, color: "#6B6460", fontWeight: "600" },
  itemDate:     { fontSize: 11, color: "#9C8E87" },
  itemPath:     { fontSize: 10, color: "#9C8E87", fontFamily: "monospace", marginTop: 2 },
  itemActions:  { flexDirection: "row", gap: 10 },
  restoreBtn:   { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1, borderColor: "#E3DBD3", borderRadius: 10, paddingVertical: 10 },
  restoreBtnText:{ color: "#6B6460", fontWeight: "600", fontSize: 13 },
  deleteBtn:    { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: "#8B0000", borderRadius: 10, paddingVertical: 10 },
  deleteBtnText:{ color: "#fff", fontWeight: "700", fontSize: 13 },
  showMoreBtn:  { alignItems: "center", paddingVertical: 12 },
  showMoreText: { color: "#8B0000", fontWeight: "600", fontSize: 13 },
  overlay:      { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet:        { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  sheetTitle:   { fontWeight: "700", fontSize: 17, color: "#1A1A1A", marginBottom: 16 },
  sheetOpt:     { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  sheetOptActive:{ backgroundColor: "#FDF8F8" },
  sheetOptText: { fontSize: 15, color: "#1A1A1A" },
  confirmSheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, alignItems: "center" },
  confirmIcon:  { width: 56, height: 56, borderRadius: 28, backgroundColor: "#FEF2F2", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  confirmTitle: { fontSize: 20, fontWeight: "700", color: "#1A1A1A", marginBottom: 8 },
  confirmDesc:  { fontSize: 13, color: "#6B6460", textAlign: "center", lineHeight: 18, marginBottom: 24 },
  confirmBtns:  { flexDirection: "row", gap: 12, width: "100%" },
  confirmCancel:{ flex: 1, borderWidth: 1.5, borderColor: "#E3DBD3", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmCancelText:{ color: "#6B6460", fontWeight: "600", fontSize: 14 },
  confirmDelete:{ flex: 1, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmDeleteText:{ color: "#fff", fontWeight: "700", fontSize: 14 },
});