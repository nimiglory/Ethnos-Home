import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { useAppStore } from "../../store/useAppStore";

// ── Helpers ───────────────────────────────────────────────────
function getRiskLabel(pct) {
  if (pct > 70) return "High";
  if (pct > 30) return "Medium";
  return "Low";
}
const riskDotColor = (l) => l === "High" ? "#8B0000" : l === "Medium" ? "#D97706" : "#16A34A";
const riskBgColor  = (l) => l === "High" ? "#FEE2E2" : l === "Medium" ? "#FEF3C7" : "#D1FAE5";
const riskPillStyle = (l) => l === "High"
  ? { bg: "#FEE2E2", text: "#B91C1C" }
  : l === "Medium"
  ? { bg: "#FEF3C7", text: "#92400E" }
  : { bg: "#D1FAE5", text: "#065F46" };

function fmtTime(d) {
  const diff = Math.floor((Date.now() - new Date(d)) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ── Scan Result Overlay ───────────────────────────────────────
function ScanResultOverlay({ result, onClose, onViewQuarantine }) {
  if (!result) return null;
  const hasThreats = result.threats > 0;
  const finishTime = result.timestamp ? new Date(result.timestamp) : new Date();
  const startTime  = result.durationSec
    ? new Date(finishTime.getTime() - result.durationSec * 1000)
    : finishTime;
  const fmt = (d) => d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const riskPill = riskPillStyle(result.riskLevel);

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={ov.safe}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          {/* Header */}
          <View style={ov.header}>
            <View style={[ov.iconCircle, { backgroundColor: hasThreats ? "#FEF2F2" : "#F0FDF4" }]}>
              <Ionicons name={hasThreats ? "warning" : "shield-checkmark"} size={36} color={hasThreats ? "#8B0000" : "#16A34A"} />
            </View>
            <Text style={ov.title}>{result.type || "Quick Scan"} Analysis</Text>
            <Text style={ov.subtitle}>
              {hasThreats
                ? "Detected threats have been automatically quarantined for your safety."
                : "No threats detected. Your system is clean and protected."}
            </Text>
          </View>

          <View style={ov.divider} />

          {/* Stats 2x2 */}
          <View style={ov.grid}>
            {[
              { label: "Items Scanned", value: result.items?.toLocaleString() || "—" },
              { label: "Threats Found", value: String(result.threats ?? 0), red: hasThreats },
              { label: "Duration",      value: result.durationSec ? `${result.durationSec}s` : "—" },
              { label: "Scan Type",     value: result.scanProfile ? result.scanProfile.charAt(0).toUpperCase() + result.scanProfile.slice(1) : (result.type?.replace(" Scan", "") || "Quick") },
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
            <Text style={ov.timestampText}>
              Started: {fmt(startTime)}  ·  Finished: {fmt(finishTime)}
            </Text>
          </View>

          {/* Risk badge */}
          <View style={ov.riskRow}>
            <View style={[ov.riskBadge, { backgroundColor: riskPill.bg }]}>
              <Text style={[ov.riskBadgeText, { color: riskPill.text }]}>{result.riskLevel} Risk</Text>
            </View>
            {result.engines > 0 && (
              <Text style={ov.enginesText}>{result.engines} VT engine{result.engines !== 1 ? "s" : ""} flagged</Text>
            )}
          </View>

          {/* Threat details */}
          {hasThreats && result.threatDetails?.length > 0 && (
            <View style={ov.threats}>
              <View style={ov.threatsHeader}>
                <Text style={ov.threatsTitle}>Threat Details:</Text>
                <View style={ov.threatsBadge}>
                  <Text style={ov.threatsBadgeText}>{result.threatDetails.length}</Text>
                </View>
              </View>
              {result.threatDetails.map((t, i) => {
                const sp = riskPillStyle(t.severity === "high" ? "High" : t.severity === "medium" ? "Medium" : "Low");
                return (
                  <View key={i} style={ov.threatCard}>
                    <View style={ov.threatIcon}>
                      <Ionicons name="warning-outline" size={16} color="#8B0000" />
                    </View>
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

          {/* Clean banner */}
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

        {/* Bottom buttons */}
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

// ── Risk Scans Panel ──────────────────────────────────────────
function RiskScansPanel({ riskLevel, scans, onClose, onViewResult }) {
  const colors = {
    High:   { bg: "#FEF2F2", border: "#FCA5A5", text: "#B91C1C", dot: "#8B0000", pill: { bg: "#FEE2E2", text: "#B91C1C" } },
    Medium: { bg: "#FFFBEB", border: "#FCD34D", text: "#92400E", dot: "#D97706", pill: { bg: "#FEF3C7", text: "#92400E" } },
    Low:    { bg: "#F0FDF4", border: "#86EFAC", text: "#065F46", dot: "#16A34A", pill: { bg: "#D1FAE5", text: "#065F46" } },
  }[riskLevel];

  return (
    <View style={[rp.panel, { borderColor: colors.border }]}>
      {/* Panel header */}
      <View style={[rp.header, { backgroundColor: colors.bg, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={rp.backBtn} onPress={onClose}>
          <Ionicons name="chevron-back" size={16} color="#6B6460" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={[rp.title, { color: colors.text }]}>{riskLevel} Risk Scans</Text>
          <Text style={rp.sub}>{scans.length} scan{scans.length !== 1 ? "s" : ""} found</Text>
        </View>
        <View style={[rp.pill, { backgroundColor: colors.pill.bg }]}>
          <Text style={[rp.pillText, { color: colors.pill.text }]}>
            {riskLevel === "High" ? ">70%" : riskLevel === "Medium" ? "30–70%" : "<30%"}
          </Text>
        </View>
      </View>

      {scans.length === 0 ? (
        <View style={rp.empty}>
          <Text style={rp.emptyText}>No {riskLevel.toLowerCase()} risk scans yet</Text>
        </View>
      ) : (
        scans.map((entry, i) => (
          <TouchableOpacity key={i} style={rp.row} onPress={() => onViewResult(entry)} activeOpacity={0.75}>
            <View style={[rp.dot, { backgroundColor: colors.dot }]} />
            <View style={{ flex: 1 }}>
              <Text style={rp.rowTitle}>{entry.type || "Quick Scan"}</Text>
              <Text style={rp.rowMeta}>{entry.date} · {entry.items?.toLocaleString()} files</Text>
            </View>
            <Text style={[rp.threats, { color: entry.threats > 0 ? "#8B0000" : "#059669" }]}>
              {entry.threats} threats
            </Text>
            <Ionicons name="chevron-forward" size={14} color="#9C8E87" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}


// ── Threat Chart ──────────────────────────────────────────────
function ThreatChart({ scanHistory, onViewResult }) {
  const W = 340, H = 160, PL = 36, PR = 10, PT = 12, PB = 28;
  const iW = W - PL - PR, iH = H - PT - PB;
  const scans  = [...scanHistory].reverse().slice(-10);
  const nScans = scans.length;

  const pts = scans.map((s, i) => {
    const pct  = s.items > 0 ? Math.min((s.threats / s.items) * 100, 100) : 0;
    const risk = pct > 70 ? "High" : pct > 30 ? "Medium" : "Low";
    const x    = nScans > 1 ? PL + (i / (nScans - 1)) * iW : PL + iW / 2;
    const y    = PT + iH - (pct / 100) * iH;
    return { x, y, pct, risk, s };
  });

  let linePath = "";
  if (pts.length >= 2) {
    linePath = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const cx = (pts[i-1].x + pts[i].x) / 2;
      linePath += ` C${cx},${pts[i-1].y} ${cx},${pts[i].y} ${pts[i].x},${pts[i].y}`;
    }
  }
  const fillPath = pts.length >= 2
    ? `${linePath} L${pts[pts.length-1].x},${PT+iH} L${pts[0].x},${PT+iH} Z`
    : "";

  const y30 = PT + iH - 0.30 * iH;
  const y70 = PT + iH - 0.70 * iH;
  const dotColor = (r) => r === "High" ? "#8B0000" : r === "Medium" ? "#D97706" : "#16A34A";
  const dotBg    = (r) => r === "High" ? "#FEE2E2" : r === "Medium" ? "#FEF3C7" : "#D1FAE5";

  return (
    <View style={ch.wrap}>
      <View style={ch.header}>
        <View>
          <Text style={ch.title}>Weekly Threat Trend</Text>
          <Text style={ch.sub}>Tap any dot to view scan result</Text>
        </View>
        <View style={ch.legend}>
          {[["#8B0000","High"],["#D97706","Med"],["#16A34A","Low"]].map(([c,l]) => (
            <View key={l} style={ch.legendItem}>
              <View style={[ch.legendDot, { backgroundColor: c }]} />
              <Text style={ch.legendText}>{l}</Text>
            </View>
          ))}
        </View>
      </View>
      <Svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 160 }}>
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#8B0000" stopOpacity="0.12" />
            <Stop offset="100%" stopColor="#8B0000" stopOpacity="0" />
          </LinearGradient>
          <ClipPath id="area">
            <Rect x={PL} y={PT} width={iW} height={iH} />
          </ClipPath>
        </Defs>
        <Rect x={PL} y={PT}  width={iW} height={y30-PT}    fill="#FEE2E2" opacity="0.3" clipPath="url(#area)" />
        <Rect x={PL} y={y30} width={iW} height={y70-y30}   fill="#FEF3C7" opacity="0.3" clipPath="url(#area)" />
        <Rect x={PL} y={y70} width={iW} height={PT+iH-y70} fill="#D1FAE5" opacity="0.3" clipPath="url(#area)" />
        <Line x1={PL} y1={y30} x2={W-PR} y2={y30} stroke="#D97706" strokeWidth="0.8" strokeDasharray="3,3" opacity="0.7" />
        <Line x1={PL} y1={y70} x2={W-PR} y2={y70} stroke="#8B0000" strokeWidth="0.8" strokeDasharray="3,3" opacity="0.7" />
        <SvgText x={W-PR+1} y={y30+3} fontSize="7" fill="#D97706">30%</SvgText>
        <SvgText x={W-PR+1} y={y70+3} fontSize="7" fill="#8B0000">70%</SvgText>
        {[0,25,50,75,100].map(v => {
          const y = PT + iH - (v / 100) * iH;
          return (
            <G key={v}>
              <Line x1={PL} y1={y} x2={W-PR} y2={y} stroke="#EAE6E0" strokeWidth="0.8" strokeDasharray={v === 0 ? "0" : "2,3"} />
              <SvgText x={PL-3} y={y+3} textAnchor="end" fontSize="7" fill="#C0B8B0">{v}%</SvgText>
            </G>
          );
        })}
        <Line x1={PL} y1={PT} x2={PL} y2={PT+iH} stroke="#D9D3CC" strokeWidth="1" />
        {nScans === 0 && (
          <SvgText x={W/2} y={H/2} textAnchor="middle" fontSize="10" fill="#C0B8B0">
            Run a scan to see your risk trend
          </SvgText>
        )}
        <G clipPath="url(#area)">
          {fillPath ? <Path d={fillPath} fill="url(#grad)" /> : null}
          {linePath ? <Path d={linePath} fill="none" stroke="#8B0000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </G>
        {pts.map((p, i) => (
          <G key={i} onPress={() => onViewResult(p.s)}>
            <Circle cx={p.x} cy={p.y} r="7"  fill={dotBg(p.risk)} stroke={dotColor(p.risk)} strokeWidth="1.2" />
            <Circle cx={p.x} cy={p.y} r="3"  fill={dotColor(p.risk)} />
          </G>
        ))}
        {pts.map((p, i) => (
          <SvgText key={i} x={p.x} y={H-2} textAnchor="middle" fontSize="7" fill="#B0A89E">S{i+1}</SvgText>
        ))}
      </Svg>
    </View>
  );
}

// ── Dashboard Page ────────────────────────────────────────────
export default function DashboardPage() {
  const { userData, scanHistory, stats, notifications, markAllRead, markOneRead, logout } = useAppStore();
  const [showNotifs,  setShowNotifs]  = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [viewResult, setViewResult] = useState(null);
  const [riskPanel,  setRiskPanel]  = useState(null);
  const [histFilter, setHistFilter] = useState("All");
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const unread      = notifications.filter((n) => !n.read).length;
  const highCount   = scanHistory.filter((s) => s.riskLevel === "High").length;
  const mediumCount = scanHistory.filter((s) => s.riskLevel === "Medium").length;
  const lowCount    = scanHistory.filter((s) => s.riskLevel === "Low").length;

  const filtered = histFilter === "All" ? scanHistory : scanHistory.filter((s) => s.riskLevel === histFilter);

  const statCards = [
    { label: "Total Scans", value: stats.totalScans, icon: "scan",             color: "#8B0000", onPress: () => router.push("/(tabs)/scan") },
    { label: "High Risk",   value: highCount,         icon: "warning",          color: "#DC2626", riskLevel: "High"   },
    { label: "Medium Risk", value: mediumCount,        icon: "alert-circle",     color: "#D97706", riskLevel: "Medium" },
    { label: "Low Risk",    value: lowCount,           icon: "checkmark-circle", color: "#16A34A", riskLevel: "Low"    },
  ];

  return (
    <SafeAreaView style={d.safe}>
      {/* Header */}
      <View style={d.header}>
        <View>
          <Text style={d.greeting}>Welcome back</Text>
          <Text style={d.username}>{userData?.name || "User"}</Text>
        </View>
        <View style={d.headerRight}>
          <TouchableOpacity style={d.bellBtn} onPress={() => setShowNotifs(true)}>
            <Ionicons name="notifications-outline" size={22} color="#1A1A1A" />
            {unread > 0 && (
              <View style={d.bellBadge}>
                <Text style={d.bellBadgeText}>{unread > 9 ? "9+" : unread}</Text>
              </View>
            )}
          </TouchableOpacity>
          <View style={{ position: "relative" }}>
            <TouchableOpacity style={d.avatar} onPress={() => setShowAvatarMenu(p => !p)}>
              <Text style={d.avatarText}>{userData?.name?.charAt(0)?.toUpperCase() || "U"}</Text>
            </TouchableOpacity>
            {showAvatarMenu && (
              <View style={d.avatarMenu}>
                <View style={d.avatarMenuTop}>
                  <Text style={d.avatarMenuName}>{userData?.name}</Text>
                  <Text style={d.avatarMenuWelcome}>Welcome back!</Text>
                </View>
                <TouchableOpacity style={d.avatarMenuLogout} onPress={() => { setShowAvatarMenu(false); logout(); }}>
                  <Ionicons name="log-out-outline" size={15} color="#8B0000" />
                  <Text style={d.avatarMenuLogoutText}>Sign out</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={d.scroll} showsVerticalScrollIndicator={false}>

        {/* Stat cards */}
        <View style={d.statsGrid}>
          {statCards.map((c) => (
            <TouchableOpacity
              key={c.label}
              style={[d.statCard, riskPanel === c.riskLevel && { borderColor: c.color, backgroundColor: `${c.color}08` }]}
              onPress={c.onPress || (() => setRiskPanel(c.riskLevel === riskPanel ? null : c.riskLevel))}
              activeOpacity={0.75}
            >
              <View style={[d.statIcon, { backgroundColor: `${c.color}18` }]}>
                <Ionicons name={c.icon} size={18} color={c.color} />
              </View>
              <Text style={[d.statValue, { color: c.label === "Total Scans" ? "#1A1A1A" : c.color }]}>{c.value}</Text>
              <Text style={d.statLabel}>{c.label}</Text>
              <Ionicons name="chevron-forward" size={12} color="#9C8E87" style={{ marginTop: 2 }} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Risk panel */}
        {riskPanel && (
          <RiskScansPanel
            riskLevel={riskPanel}
            scans={scanHistory.filter((s) => s.riskLevel === riskPanel)}
            onClose={() => setRiskPanel(null)}
            onViewResult={setViewResult}
          />
        )}

        {/* Threat chart */}
        <ThreatChart scanHistory={scanHistory} onViewResult={setViewResult} />

        {/* Quick actions — Quick Scan, Full Scan (soon), Custom Scan (soon) */}
        <View style={d.actionsRow}>
          <TouchableOpacity style={d.quickScanBtn} onPress={() => router.push("/(tabs)/scan")} activeOpacity={0.85}>
            <Ionicons name="flash" size={15} color="#fff" />
            <Text style={d.quickScanText}>Quick Scan</Text>
          </TouchableOpacity>
          <View style={d.soonBtn}>
            <View style={d.soonPill}><Text style={d.soonPillText}>Soon</Text></View>
            <Ionicons name="desktop-outline" size={15} color="#9C8E87" />
            <Text style={d.soonBtnText}>Full Scan</Text>
          </View>
          <View style={d.soonBtn}>
            <View style={d.soonPill}><Text style={d.soonPillText}>Soon</Text></View>
            <Ionicons name="folder-outline" size={15} color="#9C8E87" />
            <Text style={d.soonBtnText}>Custom Scan</Text>
          </View>
        </View>

        {/* Scan History */}
        <View style={d.section}>
          <View style={d.sectionHeader}>
            <Text style={d.sectionTitle}>Scan History</Text>
            {scanHistory.length > 0 && (
              <TouchableOpacity style={d.filterBtn} onPress={() => setShowFilterMenu(true)}>
                <Ionicons name="filter" size={13} color="#8B0000" />
                <Text style={d.filterBtnText}>{histFilter === "All" ? "Filter" : `${histFilter} Risk`}</Text>
              </TouchableOpacity>
            )}
          </View>

          {scanHistory.length === 0 ? (
            <View style={d.emptyBox}>
              <Ionicons name="scan-outline" size={36} color="#DDD6CE" />
              <Text style={d.emptyTitle}>No scans yet</Text>
              <Text style={d.emptyDesc}>Tap Quick Scan to get started</Text>
              <TouchableOpacity style={d.emptyBtn} onPress={() => router.push("/(tabs)/scan")}>
                <Text style={d.emptyBtnText}>Start First Scan</Text>
              </TouchableOpacity>
            </View>
          ) : filtered.length === 0 ? (
            <Text style={d.emptyDesc}>No {histFilter.toLowerCase()} risk scans.</Text>
          ) : (
            filtered.slice(0, 8).map((scan, i) => {
              const pill = riskPillStyle(scan.riskLevel);
              return (
                <TouchableOpacity key={i} style={d.scanRow} onPress={() => setViewResult(scan)} activeOpacity={0.75}>
                  <View style={[d.scanDot, { backgroundColor: riskDotColor(scan.riskLevel) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={d.scanType}>{scan.type || "Quick Scan"}</Text>
                    <Text style={d.scanMeta}>{scan.date} · {scan.items?.toLocaleString()} files</Text>
                  </View>
                  <View style={[d.riskPill, { backgroundColor: pill.bg }]}>
                    <Text style={[d.riskPillText, { color: pill.text }]}>{scan.riskLevel}</Text>
                  </View>
                  <Text style={[d.threats, { color: scan.threats > 0 ? "#8B0000" : "#059669" }]}>
                    {scan.threats}
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color="#9C8E87" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Filter modal */}
      <Modal visible={showFilterMenu} transparent animationType="fade" onRequestClose={() => setShowFilterMenu(false)}>
        <Pressable style={d.overlay} onPress={() => setShowFilterMenu(false)} />
        <View style={d.filterSheet}>
          <Text style={d.filterSheetTitle}>Filter by Risk</Text>
          {["All", "High", "Medium", "Low"].map((f) => (
            <TouchableOpacity
              key={f}
              style={[d.filterOption, histFilter === f && d.filterOptionActive]}
              onPress={() => { setHistFilter(f); setShowFilterMenu(false); }}
            >
              <Text style={[d.filterOptionText, histFilter === f && d.filterOptionTextActive]}>
                {f === "All" ? "All Scans" : `${f} Risk`}
              </Text>
              {histFilter === f && <Ionicons name="checkmark" size={16} color="#8B0000" />}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Notifications modal */}
      <Modal visible={showNotifs} transparent animationType="slide" onRequestClose={() => setShowNotifs(false)}>
        <Pressable style={d.overlay} onPress={() => setShowNotifs(false)} />
        <View style={d.notifSheet}>
          <View style={d.notifHeader}>
            <Text style={d.notifTitle}>Notifications</Text>
            {unread > 0 && (
              <TouchableOpacity onPress={markAllRead}>
                <Text style={d.markAll}>Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>
          <ScrollView style={{ maxHeight: 400 }}>
            {notifications.length === 0
              ? <Text style={[d.emptyDesc, { padding: 20, textAlign: "center" }]}>No notifications yet</Text>
              : notifications.slice(0, 20).map((n) => (
                <TouchableOpacity
                  key={n.id}
                  style={[d.notifRow, !n.read && d.notifUnread]}
                  onPress={() => markOneRead(n.id)}
                >
                  <View style={[d.notifDot, { opacity: n.read ? 0 : 1 }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={d.notifMsg}>{n.message}</Text>
                    <Text style={d.notifTime}>{fmtTime(n.timestamp)}</Text>
                  </View>
                </TouchableOpacity>
              ))
            }
          </ScrollView>
        </View>
      </Modal>

      {/* Scan result overlay */}
      {viewResult && (
        <ScanResultOverlay
          result={viewResult}
          onClose={() => setViewResult(null)}
          onViewQuarantine={() => { setViewResult(null); router.push("/(tabs)/quarantine"); }}
        />
      )}
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────
const d = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: "#F0EDE8" },
  header:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  greeting:    { fontSize: 11, color: "#9C8E87", textTransform: "uppercase", letterSpacing: 1, fontWeight: "600" },
  username:    { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 12 },
  bellBtn:     { position: "relative", padding: 4 },
  bellBadge:   { position: "absolute", top: 0, right: 0, backgroundColor: "#8B0000", borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 2 },
  bellBadgeText:{ color: "#fff", fontSize: 9, fontWeight: "700" },
  avatar:      { width: 36, height: 36, borderRadius: 18, backgroundColor: "#8B0000", alignItems: "center", justifyContent: "center" },
  avatarMenu:  { position: "absolute", top: 44, right: 0, backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#E3DBD3", shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8, minWidth: 180, zIndex: 100 },
  avatarMenuTop:{ paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  avatarMenuName:{ fontWeight: "700", color: "#1A1A1A", fontSize: 13 },
  avatarMenuWelcome:{ color: "#9C8E87", fontSize: 11, marginTop: 2 },
  avatarMenuLogout:{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  avatarMenuLogoutText:{ color: "#8B0000", fontWeight: "600", fontSize: 13 },
  avatarText:  { color: "#fff", fontWeight: "700", fontSize: 15 },
  scroll:      { paddingHorizontal: 20, paddingBottom: 32 },
  statsGrid:   { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  statCard:    { width: "47.5%", backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: "#E3DBD3" },
  statIcon:    { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  statValue:   { fontSize: 24, fontWeight: "700" },
  statLabel:   { fontSize: 11, color: "#9C8E87", marginTop: 2 },
  actionsRow:  { flexDirection: "row", gap: 8, marginBottom: 20 },
  quickScanBtn:{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 12, shadowColor: "#8B0000", shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  quickScanText:{ color: "#fff", fontWeight: "700", fontSize: 12 },
  soonBtn:     { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "#F5F0EB", borderRadius: 12, paddingVertical: 12, borderWidth: 1, borderColor: "#E3DBD3", opacity: 0.65, position: "relative" },
  soonBtnText: { color: "#9C8E87", fontWeight: "600", fontSize: 12 },
  soonPill:    { position: "absolute", top: -6, right: 6, backgroundColor: "#E3DBD3", borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
  soonPillText:{ fontSize: 8, color: "#6B6460", fontWeight: "700", textTransform: "uppercase" },
  outlineBtn:  { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, backgroundColor: "#FDF0F0", borderRadius: 12, paddingVertical: 12, borderWidth: 1.5, borderColor: "#8B0000" },
  outlineBtnText:{ color: "#8B0000", fontWeight: "700", fontSize: 12 },
  section:     { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E3DBD3", overflow: "hidden" },
  sectionHeader:{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  sectionTitle:{ fontWeight: "700", color: "#1A1A1A", fontSize: 15 },
  filterBtn:   { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F5F0EB", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  filterBtnText:{ color: "#8B0000", fontSize: 12, fontWeight: "600" },
  emptyBox:    { alignItems: "center", padding: 32, gap: 8 },
  emptyTitle:  { fontSize: 15, fontWeight: "700", color: "#1A1A1A" },
  emptyDesc:   { fontSize: 13, color: "#9C8E87", textAlign: "center" },
  emptyBtn:    { marginTop: 8, backgroundColor: "#8B0000", borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  emptyBtnText:{ color: "#fff", fontWeight: "700", fontSize: 13 },
  scanRow:     { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F5F0EB" },
  scanDot:     { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  scanType:    { fontWeight: "600", color: "#1A1A1A", fontSize: 13 },
  scanMeta:    { color: "#9C8E87", fontSize: 11, marginTop: 2 },
  riskPill:    { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginRight: 8 },
  riskPillText:{ fontSize: 10, fontWeight: "700" },
  threats:     { fontWeight: "700", fontSize: 13, minWidth: 20, textAlign: "right" },
  overlay:     { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  filterSheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  filterSheetTitle:{ fontWeight: "700", fontSize: 17, color: "#1A1A1A", marginBottom: 16 },
  filterOption:{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  filterOptionActive:{ backgroundColor: "#FDF8F8" },
  filterOptionText:{ fontSize: 15, color: "#1A1A1A" },
  filterOptionTextActive:{ color: "#8B0000", fontWeight: "600" },
  notifSheet:  { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  notifHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  notifTitle:  { fontSize: 18, fontWeight: "700", color: "#1A1A1A" },
  markAll:     { color: "#8B0000", fontSize: 13, fontWeight: "600" },
  notifRow:    { flexDirection: "row", alignItems: "flex-start", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F0EDE8" },
  notifUnread: { backgroundColor: "#FDF8F8" },
  notifDot:    { width: 8, height: 8, borderRadius: 4, backgroundColor: "#8B0000", marginTop: 5, marginRight: 10 },
  notifMsg:    { color: "#1A1A1A", fontSize: 13, fontWeight: "500", flex: 1 },
  notifTime:   { color: "#9C8E87", fontSize: 11, marginTop: 3 },
});

const rp = StyleSheet.create({
  panel:  { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1.5, marginBottom: 16, overflow: "hidden" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  backBtn:{ width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.7)", borderWidth: 1, borderColor: "#E3DBD3", alignItems: "center", justifyContent: "center" },
  title:  { fontWeight: "700", fontSize: 14 },
  sub:    { color: "#9C8E87", fontSize: 11, marginTop: 1 },
  pill:   { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  pillText:{ fontSize: 11, fontWeight: "700" },
  empty:  { padding: 24, alignItems: "center" },
  emptyText:{ color: "#9C8E87", fontSize: 13 },
  row:    { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#F5F0EB" },
  dot:    { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  rowTitle:{ fontWeight: "600", color: "#1A1A1A", fontSize: 13 },
  rowMeta:{ color: "#9C8E87", fontSize: 11, marginTop: 1 },
  threats:{ fontSize: 12, fontWeight: "700" },
});

const ov = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: "#fff" },
  header:     { alignItems: "center", paddingTop: 32, paddingHorizontal: 24, paddingBottom: 20 },
  iconCircle: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  title:      { fontSize: 20, fontWeight: "700", color: "#1A1A1A", textAlign: "center", marginBottom: 8 },
  subtitle:   { fontSize: 13, color: "#9C8E87", textAlign: "center", lineHeight: 18 },
  divider:    { height: 1, backgroundColor: "#F0EDE8", marginHorizontal: 24, marginBottom: 4 },
  grid:       { flexDirection: "row", flexWrap: "wrap", gap: 12, padding: 20 },
  statCell:   { width: "46%", backgroundColor: "#F7F5F2", borderRadius: 14, padding: 14 },
  statLabel:  { fontSize: 11, color: "#9C8E87", fontWeight: "600", marginBottom: 6 },
  statValue:  { fontSize: 22, fontWeight: "700", color: "#1A1A1A" },
  timestamps: { flexDirection: "row", alignItems: "center", marginHorizontal: 20, backgroundColor: "#F7F5F2", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14 },
  timestampText:{ fontSize: 10, color: "#9C8E87", flex: 1 },
  riskRow:    { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, marginBottom: 16, gap: 10 },
  riskBadge:  { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  riskBadgeText:{ fontSize: 12, fontWeight: "700" },
  enginesText:{ fontSize: 12, color: "#9C8E87" },
  threats:    { paddingHorizontal: 20, paddingBottom: 20 },
  threatsHeader:{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  threatsTitle:{ fontWeight: "700", fontSize: 14, color: "#1A1A1A" },
  threatsBadge:{ backgroundColor: "#8B0000", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  threatsBadgeText:{ color: "#fff", fontSize: 10, fontWeight: "700" },
  threatCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#FDF8F8", borderWidth: 1, borderColor: "#FED7D7", borderRadius: 14, padding: 12, marginBottom: 8 },
  threatIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center" },
  threatName: { fontWeight: "700", color: "#1A1A1A", fontSize: 13 },
  threatPath: { color: "#9C8E87", fontSize: 10, marginTop: 2 },
  threatStatus:{ color: "#9C8E87", fontSize: 10, marginTop: 4 },
  sevPill:    { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 8 },
  sevText:    { fontSize: 10, fontWeight: "700" },
  cleanBanner:{ flexDirection: "row", alignItems: "flex-start", backgroundColor: "#F0FDF4", borderWidth: 1, borderColor: "#BBF7D0", borderRadius: 14, padding: 14, marginHorizontal: 20, marginBottom: 20 },
  cleanTitle: { fontWeight: "700", color: "#065F46", fontSize: 13 },
  cleanSub:   { color: "#059669", fontSize: 11, marginTop: 2 },
  buttons:    { flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: "#F0EDE8", backgroundColor: "#fff" },
  outlineBtn: { flex: 1, borderWidth: 1.5, borderColor: "#E3DBD3", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  outlineBtnText:{ color: "#1A1A1A", fontWeight: "600", fontSize: 14 },
  doneBtn:    { flex: 1, backgroundColor: "#8B0000", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  doneBtnText:{ color: "#fff", fontWeight: "700", fontSize: 14 },
});

const ch = StyleSheet.create({
  wrap:       { backgroundColor: "#fff", borderRadius: 18, borderWidth: 1, borderColor: "#E3DBD3", padding: 16, marginBottom: 16 },
  header:     { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  title:      { fontWeight: "700", color: "#1A1A1A", fontSize: 14 },
  sub:        { color: "#9C8E87", fontSize: 11, marginTop: 2 },
  legend:     { flexDirection: "row", gap: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot:  { width: 7, height: 7, borderRadius: 4 },
  legendText: { fontSize: 10, color: "#9C8E87" },
});