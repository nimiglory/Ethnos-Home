import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "../../store/useAppStore";

// ── Scan Profiles (matching desktop) ─────────────────────────
const SCAN_PROFILES = {
  quick:  { label: "Quick Scan",       desc: "Common threat locations", est: "~1–3 minutes",   icon: "flash",   batchSize: 20 },
  full:   { label: "Full System Scan", desc: "Every file on your system", est: "~30–60 minutes", icon: "desktop", comingSoon: true },
  custom: { label: "Custom Scan",      desc: "You choose which folders",  est: "Varies",          icon: "folder",  comingSoon: true },
};

// ── Risk helpers ──────────────────────────────────────────────
function getRiskLevel(pct) {
  if (pct > 70) return { label: "High",   color: "#8B0000"  };
  if (pct > 30) return { label: "Medium", color: "#D97706"  };
  return              { label: "Low",    color: "#16A34A"  };
}
function severityPillStyle(s) {
  return s === "high"   ? { bg: "#FEE2E2", text: "#B91C1C" }
    : s === "medium" ? { bg: "#FEF3C7", text: "#92400E" }
    : { bg: "#D1FAE5", text: "#065F46" };
}

// ── Dummy scan data (bypass backend) ─────────────────────────
const DUMMY_TOTAL = 1240;
const DUMMY_THREATS = [
  { name: "trojan.gen.2",       path: "C:/Users/Downloads/setup.exe",         severity: "high",   type: "Trojan",  engines: 42 },
  { name: "adware.installcore", path: "C:/Users/AppData/Temp/installer.tmp",  severity: "medium", type: "Adware",  engines: 18 },
];

// ── Result Overlay ────────────────────────────────────────────
function ResultOverlay({ result, onClose, onViewQuarantine }) {
  if (!result) return null;
  const hasThreats = result.threats > 0;
  const finishTime = result.timestamp ? new Date(result.timestamp) : new Date();
  const startTime  = result.durationSec
    ? new Date(finishTime.getTime() - result.durationSec * 1000)
    : finishTime;
  const fmt = (d) => d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const riskPill = result.riskLevel === "High"
    ? { bg: "#FEE2E2", text: "#B91C1C" }
    : result.riskLevel === "Medium"
    ? { bg: "#FEF3C7", text: "#92400E" }
    : { bg: "#D1FAE5", text: "#065F46" };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={ov.safe}>
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          <View style={ov.header}>
            <View style={[ov.iconCircle, { backgroundColor: hasThreats ? "#FEF2F2" : "#F0FDF4" }]}>
              <Ionicons name={hasThreats ? "warning" : "shield-checkmark"} size={36} color={hasThreats ? "#8B0000" : "#16A34A"} />
            </View>
            <Text style={ov.title}>{result.type || "Quick Scan"} Analysis</Text>
            <Text style={ov.subtitle}>
              {hasThreats ? "Detected threats have been automatically quarantined for your safety." : "No threats detected. Your system is clean and protected."}
            </Text>
          </View>
          <View style={ov.divider} />

          {/* Stats */}
          <View style={ov.grid}>
            {[
              { label: "Items Scanned", value: result.items?.toLocaleString() || "—" },
              { label: "Threats Found", value: String(result.threats ?? 0), red: hasThreats },
              { label: "Duration",      value: result.durationSec ? `${result.durationSec}s` : "—" },
              { label: "Scan Type",     value: result.scanProfile ? result.scanProfile.charAt(0).toUpperCase() + result.scanProfile.slice(1) : "Quick" },
            ].map((stat) => (
              <View key={stat.label} style={ov.statCell}>
                <Text style={ov.statLabel}>{stat.label}</Text>
                <Text style={[ov.statValue, stat.red && { color: "#8B0000" }]}>{stat.value}</Text>
              </View>
            ))}
          </View>

          {/* Timestamps */}
          <View style={ov.timestamps}>
            <Ionicons name="time-outline" size={12} color="#9C8E87" style={{ marginRight: 6 }} />
            <Text style={ov.timestampText}>Started: {fmt(startTime)}  ·  Finished: {fmt(finishTime)}</Text>
          </View>

          {/* Risk badge */}
          <View style={ov.riskRow}>
            <View style={[ov.riskBadge, { backgroundColor: riskPill.bg }]}>
              <Text style={[ov.riskBadgeText, { color: riskPill.text }]}>{result.riskLevel} Risk</Text>
            </View>
            {result.engines > 0 && <Text style={ov.enginesText}>{result.engines} VT engines flagged</Text>}
            {result.vtApiUsed === false && <Text style={ov.demoTag}>Demo data</Text>}
          </View>

          {/* Threat details */}
          {hasThreats && result.threatDetails?.length > 0 && (
            <View style={ov.threats}>
              <View style={ov.threatsHeader}>
                <Text style={ov.threatsTitle}>Threat Details:</Text>
                <View style={ov.threatsBadge}><Text style={ov.threatsBadgeText}>{result.threatDetails.length}</Text></View>
              </View>
              {result.threatDetails.map((t, i) => {
                const sp = severityPillStyle(t.severity);
                return (
                  <View key={i} style={ov.threatCard}>
                    <View style={ov.threatIcon}><Ionicons name="warning-outline" size={16} color="#8B0000" /></View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={ov.threatName} numberOfLines={1}>{t.name || "Unknown Threat"}</Text>
                      <Text style={ov.threatPath} numberOfLines={1}>{t.path || "—"}</Text>
                      <Text style={ov.threatStatus}>
                        {t.type ? `Type: ${t.type}  ·  ` : ""}
                        <Text style={{ color: "#059669", fontWeight: "600" }}>Quarantined</Text>
                      </Text>
                    </View>
                    <View style={[ov.sevPill, { backgroundColor: sp.bg }]}>
                      <Text style={[ov.sevText, { color: sp.text }]}>{t.severity || "medium"}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {!hasThreats && (
            <View style={ov.cleanBanner}>
              <Ionicons name="shield-checkmark" size={18} color="#16A34A" />
              <View style={{ marginLeft: 10 }}>
                <Text style={ov.cleanTitle}>All {result.items?.toLocaleString() || "0"} files are clean</Text>
                <Text style={ov.cleanSub}>No known malicious hashes were detected.</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={ov.buttons}>
          {hasThreats && (
            <TouchableOpacity style={ov.outlineBtn} onPress={() => { onClose(); onViewQuarantine(); }} activeOpacity={0.85}>
              <Text style={ov.outlineBtnText}>View Quarantine</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={ov.doneBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={ov.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// ── Scan Page ─────────────────────────────────────────────────
export default function ScanPage() {
  const { addScanResult, scanHistory } = useAppStore();

  const [scanState,     setScanState]     = useState("idle");
  const [progress,      setProgress]      = useState(0);
  const [itemsScanned,  setItemsScanned]  = useState(0);
  const [threatsFound,  setThreatsFound]  = useState(0);
  const [currentFile,   setCurrentFile]   = useState("");
  const [elapsed,       setElapsed]       = useState(0);
  const [threats,       setThreats]       = useState([]);
  const [showResult,    setShowResult]    = useState(false);
  const [lastResult,    setLastResult]    = useState(null);
  const [viewResult,    setViewResult]    = useState(null);
  const [histFilter,    setHistFilter]    = useState("All");
  const [showFilterMenu,setShowFilterMenu]= useState(false);

  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const cancelRef  = useRef(false);
  const intervalRef = useRef(null);
  const timerRef   = useRef(null);
  const startRef   = useRef(null);

  const isActive = scanState === "checking";

  const R = 54, CIRC = 2 * Math.PI * R;
  const dash = CIRC - (progress / 100) * CIRC;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 900, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [isActive]);

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearInterval(timerRef.current);
    };
  }, []);

  const startScan = () => {
    cancelRef.current = false;
    setScanState("checking");
    setProgress(0); setItemsScanned(0); setThreatsFound(0);
    setCurrentFile(""); setElapsed(0); setThreats([]);
    setShowResult(false);
    startRef.current = Date.now();

    // Elapsed timer
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);

    // ── DUMMY SCAN (remove when backend ready) ────────────────
    let checked = 0;
    const detectedThreats = [];
    const checkpoints = [Math.floor(DUMMY_TOTAL * 0.3), Math.floor(DUMMY_TOTAL * 0.7)];

    intervalRef.current = setInterval(() => {
      if (cancelRef.current) { clearInterval(intervalRef.current); clearInterval(timerRef.current); setScanState("idle"); return; }

      checked = Math.min(checked + Math.floor(Math.random() * 40 + 20), DUMMY_TOTAL);
      const pct = Math.round((checked / DUMMY_TOTAL) * 100);
      setItemsScanned(checked);
      setProgress(pct);
      setCurrentFile(`C:/Windows/System32/file_${checked}.dll`);

      DUMMY_THREATS.forEach((t, i) => {
        if (checked >= checkpoints[i] && !detectedThreats.find((d) => d.name === t.name)) {
          detectedThreats.push(t);
          setThreats([...detectedThreats]);
          setThreatsFound(detectedThreats.length);
        }
      });

      if (checked >= DUMMY_TOTAL) {
        clearInterval(intervalRef.current);
        clearInterval(timerRef.current);
        const durationSec = Math.round((Date.now() - startRef.current) / 1000);
        const pctThreats  = (detectedThreats.length / DUMMY_TOTAL) * 100;
        const risk        = getRiskLevel(pctThreats);
        const result = {
          type:         "Quick Scan",
          date:         new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
          threats:      detectedThreats.length,
          items:        DUMMY_TOTAL,
          riskLevel:    risk.label,
          status:       detectedThreats.length > 0 ? "blocked" : "cleaned",
          timestamp:    Date.now(),
          durationSec,
          engines:      detectedThreats.reduce((s, t) => s + (t.engines || 0), 0),
          threatDetails: detectedThreats,
          vtApiUsed:    false,
          scanProfile:  "quick",
        };
        setProgress(100); setCurrentFile("");
        setScanState("complete");
        addScanResult(result);
        setLastResult(result);
        setTimeout(() => setShowResult(true), 400);
      }
    }, 150);
    // ── END DUMMY SCAN ────────────────────────────────────────

    // ── REAL SCAN: uncomment when backend ready ───────────────
    // window.electronAPI?.startScan({ profilePaths: SCAN_PROFILES.quick.paths });
    // listen via onScanEvent, onScanProgress, onScanSuspicious, onScanDone, onScanError
    // ─────────────────────────────────────────────────────────
  };

  const cancelScan = () => {
    cancelRef.current = true;
    clearInterval(intervalRef.current);
    clearInterval(timerRef.current);
    setScanState("idle");
    setProgress(0); setItemsScanned(0); setThreatsFound(0);
    setCurrentFile(""); setElapsed(0); setThreats([]);
  };

  const formatTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  const ringColor = scanState === "complete"
    ? (threatsFound > 0 ? "#8B0000" : "#16A34A")
    : "#8B0000";

  const filteredScans = histFilter === "All" ? scanHistory : scanHistory.filter((s) => s.riskLevel === histFilter);

  return (
    <SafeAreaView style={sc.safe}>
      <View style={sc.pageHeader}>
        <Text style={sc.pageTitle}>System Scan</Text>
      </View>

      <ScrollView contentContainerStyle={sc.scroll} showsVerticalScrollIndicator={false}>

        {/* Scan profile cards */}
        {scanState === "idle" && (
          <View style={sc.profileList}>
            {Object.entries(SCAN_PROFILES).map(([key, profile]) => (
              <TouchableOpacity
                key={key}
                style={[sc.profileCard, profile.comingSoon && sc.profileCardDisabled]}
                onPress={() => !profile.comingSoon && startScan()}
                activeOpacity={profile.comingSoon ? 1 : 0.75}
              >
                {profile.comingSoon && (
                  <View style={sc.soonPill}><Text style={sc.soonText}>Soon</Text></View>
                )}
                <View style={sc.profileIcon}>
                  <Ionicons name={profile.icon} size={22} color={profile.comingSoon ? "#9C8E87" : "#8B0000"} />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={[sc.profileLabel, profile.comingSoon && { color: "#9C8E87" }]}>{profile.label}</Text>
                  <Text style={sc.profileDesc}>{profile.desc}</Text>
                  <Text style={sc.profileEst}>{profile.est}</Text>
                </View>
                {!profile.comingSoon && (
                  <View style={sc.startBtn}>
                    <Ionicons name="play" size={14} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Active / complete scan panel */}
        {scanState !== "idle" && (
          <View style={sc.scanPanel}>
            {/* Top band */}
            <View style={[sc.topBand,
              scanState === "complete" && threatsFound === 0 && { backgroundColor: "#F0FDF4" },
              scanState === "complete" && threatsFound > 0  && { backgroundColor: "#FEF2F2" },
            ]}>
              {isActive && <View style={sc.spinner}><Ionicons name="sync" size={14} color="#8B0000" /></View>}
              {scanState === "complete" && threatsFound === 0 && <Ionicons name="checkmark-circle" size={16} color="#16A34A" style={{ marginRight: 8 }} />}
              {scanState === "complete" && threatsFound > 0  && <Ionicons name="warning"           size={16} color="#8B0000" style={{ marginRight: 8 }} />}
              <Text style={sc.topBandText}>
                {isActive ? "Scanning…" : threatsFound > 0 ? "Threats Found" : "Scan Complete"}
              </Text>
              <Text style={sc.elapsed}>{formatTime(elapsed)}</Text>
            </View>

            <View style={sc.panelBody}>
              {/* Ring + stats */}
              <View style={sc.ringRow}>
                <Animated.View style={[sc.ringWrap, isActive && { transform: [{ scale: pulseAnim }] }]}>
                  {/* SVG-like ring using border trick */}
                  <View style={[sc.ringOuter, { borderColor: ringColor }]}>
                    <Text style={[sc.ringPercent, { color: ringColor }]}>{progress}%</Text>
                    <Text style={sc.ringStatus}>
                      {scanState === "complete" ? "done" : "progress"}
                    </Text>
                  </View>
                </Animated.View>

                <View style={sc.statsGrid}>
                  {[
                    { label: "Files", value: `${itemsScanned}/${DUMMY_TOTAL}` },
                    { label: "Threats", value: threatsFound, red: threatsFound > 0 },
                    { label: "Phase", value: isActive ? "Checking" : "Done" },
                    { label: "VT Engines", value: threats.reduce((s, t) => s + (t.engines || 0), 0) || "—" },
                  ].map((stat) => (
                    <View key={stat.label} style={sc.statCell}>
                      <Text style={[sc.statValue, stat.red && { color: "#8B0000" }]}>{stat.value}</Text>
                      <Text style={sc.statLabel}>{stat.label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Progress bar */}
              <View style={sc.progressTrack}>
                <View style={[sc.progressFill, { width: `${progress}%`, backgroundColor: ringColor }]} />
              </View>

              {/* Current file */}
              {isActive && currentFile ? (
                <Text style={sc.currentFile} numberOfLines={1}>{currentFile}</Text>
              ) : null}

              {/* Live detections */}
              {threats.length > 0 && (
                <View style={sc.detections}>
                  <Text style={sc.detectionsTitle}>Live Detections  {threats.length}</Text>
                  {threats.map((t, i) => {
                    const sp = severityPillStyle(t.severity);
                    return (
                      <View key={i} style={sc.detectionRow}>
                        <View style={sc.detectionIcon}><Ionicons name="warning-outline" size={14} color="#8B0000" /></View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                          <Text style={sc.detectionName} numberOfLines={1}>{t.name}</Text>
                          <Text style={sc.detectionPath} numberOfLines={1}>{t.path}</Text>
                        </View>
                        <View style={[sc.sevPill, { backgroundColor: sp.bg }]}>
                          <Text style={[sc.sevText, { color: sp.text }]}>{t.severity}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Controls */}
              {(scanState === "complete" || scanState === "error") ? (
                <TouchableOpacity style={sc.primaryBtn} onPress={startScan} activeOpacity={0.85}>
                  <Ionicons name="play" size={16} color="#fff" />
                  <Text style={sc.primaryBtnText}>Start New Scan</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={sc.cancelBtn} onPress={cancelScan} activeOpacity={0.85}>
                  <Ionicons name="close" size={16} color="#6B6460" />
                  <Text style={sc.cancelBtnText}>Cancel Scan</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Recent Scans */}
        <View style={sc.section}>
          <View style={sc.sectionHeader}>
            <Text style={sc.sectionTitle}>Recent Scans</Text>
            {scanHistory.length > 0 && (
              <TouchableOpacity style={sc.filterBtn} onPress={() => setShowFilterMenu(true)}>
                <Ionicons name="filter" size={13} color="#8B0000" />
                <Text style={sc.filterBtnText}>{histFilter === "All" ? "Filter" : `${histFilter}`}</Text>
              </TouchableOpacity>
            )}
          </View>

          {scanHistory.length === 0 ? (
            <View style={sc.emptyBox}>
              <Ionicons name="scan-outline" size={32} color="#DDD6CE" />
              <Text style={sc.emptyText}>No scans yet</Text>
            </View>
          ) : filteredScans.length === 0 ? (
            <Text style={[sc.emptyText, { padding: 20 }]}>No {histFilter.toLowerCase()} risk scans.</Text>
          ) : (
            filteredScans.slice(0, 8).map((s, i) => {
              const pill = s.riskLevel === "High"
                ? { bg: "#FEE2E2", text: "#B91C1C" }
                : s.riskLevel === "Medium"
                ? { bg: "#FEF3C7", text: "#92400E" }
                : { bg: "#D1FAE5", text: "#065F46" };
              return (
                <TouchableOpacity key={i} style={sc.histRow} onPress={() => setViewResult(s)} activeOpacity={0.75}>
                  <View style={[sc.histIcon, { backgroundColor: s.threats > 0 ? "#FEF2F2" : "#F0FDF4" }]}>
                    <Ionicons name={s.threats > 0 ? "warning" : "checkmark-circle"} size={16} color={s.threats > 0 ? "#8B0000" : "#16A34A"} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={sc.histTitle}>{s.type}</Text>
                    <Text style={sc.histMeta}>{s.date} · {s.items?.toLocaleString()} files</Text>
                  </View>
                  <View style={[sc.riskPill, { backgroundColor: pill.bg }]}>
                    <Text style={[sc.riskPillText, { color: pill.text }]}>{s.riskLevel}</Text>
                  </View>
                  <Text style={[sc.histThreats, { color: s.threats > 0 ? "#8B0000" : "#059669" }]}>{s.threats}</Text>
                  <Ionicons name="chevron-forward" size={14} color="#9C8E87" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Filter modal */}
      <Modal visible={showFilterMenu} transparent animationType="fade" onRequestClose={() => setShowFilterMenu(false)}>
        <Pressable style={sc.overlay} onPress={() => setShowFilterMenu(false)} />
        <View style={sc.filterSheet}>
          <Text style={sc.filterTitle}>Filter by Risk</Text>
          {["All","High","Medium","Low"].map((f) => (
            <TouchableOpacity key={f} style={[sc.filterOpt, histFilter === f && sc.filterOptActive]} onPress={() => { setHistFilter(f); setShowFilterMenu(false); }}>
              <Text style={[sc.filterOptText, histFilter === f && { color: "#8B0000", fontWeight: "600" }]}>
                {f === "All" ? "All Scans" : `${f} Risk`}
              </Text>
              {histFilter === f && <Ionicons name="checkmark" size={16} color="#8B0000" />}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Result overlays */}
      {showResult && lastResult && (
        <ResultOverlay result={lastResult} onClose={() => setShowResult(false)} onViewQuarantine={() => { setShowResult(false); router.push("/(tabs)/quarantine"); }} />
      )}
      {viewResult && !showResult && (
        <ResultOverlay result={viewResult} onClose={() => setViewResult(null)} onViewQuarantine={() => { setViewResult(null); router.push("/(tabs)/quarantine"); }} />
      )}
    </SafeAreaView>
  );
}

import { Pressable } from "react-native";

const sc = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: "#F5F0EB" },
  pageHeader:   { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  pageTitle:    { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  scroll:       { paddingHorizontal: 20, paddingBottom: 40 },
  profileList:  { gap: 10, marginBottom: 20 },
  profileCard:  { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#E3DBD3" },
  profileCardDisabled: { opacity: 0.45 },
  soonPill:     { position: "absolute", top: 10, right: 10, backgroundColor: "#F5F0EB", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  soonText:     { fontSize: 9, color: "#9C8E87", fontWeight: "700" },
  profileIcon:  { width: 44, height: 44, borderRadius: 12, backgroundColor: "#FDF0F0", alignItems: "center", justifyContent: "center" },
  profileLabel: { fontWeight: "700", color: "#1A1A1A", fontSize: 14 },
  profileDesc:  { color: "#9C8E87", fontSize: 12, marginTop: 2 },
  profileEst:   { color: "#C0B8B0", fontSize: 10, marginTop: 2 },
  startBtn:     { width: 36, height: 36, borderRadius: 18, backgroundColor: "#8B0000", alignItems: "center", justifyContent: "center" },
  scanPanel:    { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E3DBD3", marginBottom: 20, overflow: "hidden" },
  topBand:      { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "#FDF8F6", borderBottomWidth: 1, borderBottomColor: "#F0E8E4" },
  spinner:      { marginRight: 8 },
  topBandText:  { flex: 1, fontWeight: "700", color: "#1A1A1A", fontSize: 14 },
  elapsed:      { fontFamily: "monospace", color: "#9C8E87", fontSize: 12 },
  panelBody:    { padding: 16 },
  ringRow:      { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 16 },
  ringWrap:     { alignItems: "center", justifyContent: "center" },
  ringOuter:    { width: 110, height: 110, borderRadius: 55, borderWidth: 6, alignItems: "center", justifyContent: "center" },
  ringPercent:  { fontSize: 24, fontWeight: "700" },
  ringStatus:   { fontSize: 10, color: "#9C8E87", marginTop: 2 },
  statsGrid:    { flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statCell:     { width: "46%", backgroundColor: "#F7F5F2", borderRadius: 10, padding: 10, alignItems: "center" },
  statValue:    { fontSize: 16, fontWeight: "700", color: "#1A1A1A" },
  statLabel:    { fontSize: 10, color: "#9C8E87", marginTop: 2 },
  progressTrack:{ height: 5, backgroundColor: "#F0EDE8", borderRadius: 3, overflow: "hidden", marginBottom: 12 },
  progressFill: { height: 5, borderRadius: 3 },
  currentFile:  { fontSize: 10, color: "#9C8E87", fontFamily: "monospace", textAlign: "center", marginBottom: 10 },
  detections:   { marginBottom: 12 },
  detectionsTitle:{ fontWeight: "700", color: "#8B0000", fontSize: 13, marginBottom: 8 },
  detectionRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#FDF8F8", borderWidth: 1, borderColor: "#FED7D7", borderRadius: 10, padding: 10, marginBottom: 6 },
  detectionIcon:{ width: 28, height: 28, borderRadius: 8, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center" },
  detectionName:{ fontWeight: "600", color: "#1A1A1A", fontSize: 12 },
  detectionPath:{ color: "#9C8E87", fontSize: 10, fontFamily: "monospace", marginTop: 1 },
  sevPill:      { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 6 },
  sevText:      { fontSize: 9, fontWeight: "700" },
  primaryBtn:   { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14 },
  primaryBtnText:{ color: "#fff", fontWeight: "700", fontSize: 14 },
  cancelBtn:    { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#F5F0EB", borderRadius: 12, paddingVertical: 14 },
  cancelBtnText:{ color: "#6B6460", fontWeight: "600", fontSize: 14 },
  section:      { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E3DBD3", overflow: "hidden", marginBottom: 16 },
  sectionHeader:{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  sectionTitle: { fontWeight: "700", color: "#1A1A1A", fontSize: 15 },
  filterBtn:    { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F5F0EB", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  filterBtnText:{ color: "#8B0000", fontSize: 12, fontWeight: "600" },
  emptyBox:     { alignItems: "center", padding: 28, gap: 8 },
  emptyText:    { color: "#9C8E87", fontSize: 13 },
  histRow:      { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F5F0EB" },
  histIcon:     { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  histTitle:    { fontWeight: "600", color: "#1A1A1A", fontSize: 13 },
  histMeta:     { color: "#9C8E87", fontSize: 11, marginTop: 1 },
  riskPill:     { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6 },
  riskPillText: { fontSize: 10, fontWeight: "700" },
  histThreats:  { fontWeight: "700", fontSize: 13, minWidth: 20, textAlign: "right" },
  overlay:      { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  filterSheet:  { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  filterTitle:  { fontWeight: "700", fontSize: 17, color: "#1A1A1A", marginBottom: 16 },
  filterOpt:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  filterOptActive:{ backgroundColor: "#FDF8F8" },
  filterOptText:{ fontSize: 15, color: "#1A1A1A" },
});

const ov = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: "#fff" },
  header:      { alignItems: "center", paddingTop: 32, paddingHorizontal: 24, paddingBottom: 20 },
  iconCircle:  { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  title:       { fontSize: 20, fontWeight: "700", color: "#1A1A1A", textAlign: "center", marginBottom: 8 },
  subtitle:    { fontSize: 13, color: "#9C8E87", textAlign: "center", lineHeight: 18 },
  divider:     { height: 1, backgroundColor: "#F0EDE8", marginHorizontal: 24, marginBottom: 4 },
  grid:        { flexDirection: "row", flexWrap: "wrap", gap: 12, padding: 20 },
  statCell:    { width: "46%", backgroundColor: "#F7F5F2", borderRadius: 14, padding: 14 },
  statLabel:   { fontSize: 11, color: "#9C8E87", fontWeight: "600", marginBottom: 6 },
  statValue:   { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  timestamps:  { flexDirection: "row", alignItems: "center", marginHorizontal: 20, backgroundColor: "#F7F5F2", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14 },
  timestampText:{ fontSize: 10, color: "#9C8E87", flex: 1 },
  riskRow:     { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, marginBottom: 16, gap: 10 },
  riskBadge:   { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  riskBadgeText:{ fontSize: 12, fontWeight: "700" },
  enginesText: { fontSize: 12, color: "#9C8E87" },
  demoTag:     { fontSize: 10, color: "#C0B8B0", backgroundColor: "#F5F0EB", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  threats:     { paddingHorizontal: 20, paddingBottom: 20 },
  threatsHeader:{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  threatsTitle: { fontWeight: "700", fontSize: 14, color: "#1A1A1A" },
  threatsBadge: { backgroundColor: "#8B0000", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  threatsBadgeText:{ color: "#fff", fontSize: 10, fontWeight: "700" },
  threatCard:  { flexDirection: "row", alignItems: "center", backgroundColor: "#FDF8F8", borderWidth: 1, borderColor: "#FED7D7", borderRadius: 14, padding: 12, marginBottom: 8 },
  threatIcon:  { width: 36, height: 36, borderRadius: 10, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center" },
  threatName:  { fontWeight: "700", color: "#1A1A1A", fontSize: 13 },
  threatPath:  { color: "#9C8E87", fontSize: 10, marginTop: 2 },
  threatStatus:{ color: "#9C8E87", fontSize: 10, marginTop: 4 },
  sevPill:     { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8 },
  sevText:     { fontSize: 10, fontWeight: "700" },
  cleanBanner: { flexDirection: "row", alignItems: "flex-start", backgroundColor: "#F0FDF4", borderWidth: 1, borderColor: "#BBF7D0", borderRadius: 14, padding: 14, marginHorizontal: 20, marginBottom: 20 },
  cleanTitle:  { fontWeight: "700", color: "#065F46", fontSize: 13 },
  cleanSub:    { color: "#059669", fontSize: 11, marginTop: 2 },
  buttons:     { flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: "#F0EDE8", backgroundColor: "#fff" },
  outlineBtn:  { flex: 1, borderWidth: 1.5, borderColor: "#E3DBD3", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  outlineBtnText:{ color: "#1A1A1A", fontWeight: "600", fontSize: 14 },
  doneBtn:     { flex: 1, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  doneBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});