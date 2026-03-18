import { create } from "zustand";

// ── Config ────────────────────────────────────────────────────
const API_BASE = "http://192.168.100.109:8000"; // your machine IP

// ── BYPASS: set to false when backend is ready ────────────────
const BYPASS = true;


const NOTIF_LIMIT = 100;

function makeDefaultState() {
  return {
    scanHistory:      [],
    quarantineItems:  [],
    notifications:    [],
    stats: { totalScans: 0, threats: 0, blocked: 0, cleaned: 0 },
    pendingAutoStart: false,
  };
}

function makeNotif(message, type = "scan") {
  return { id: Date.now() + Math.random(), message, type, timestamp: new Date(), read: false };
}

export const useAppStore = create((set, get) => ({

  // ── Auth ──────────────────────────────────────────────────────
  authed:      false,
  userData:    null,
  pendingUser: null,
  authPage:    "signup",

  // ── App data ──────────────────────────────────────────────────
  ...makeDefaultState(),

  // ── Auth actions ──────────────────────────────────────────────

  goToActivation: (data) => set({ pendingUser: data, authPage: "enter_key" }),

  setAuthed: (userData) => set({
    authed:   true,
    userData,
    authPage: "dashboard",
    ...makeDefaultState(),
  }),

  logout: () => set({
    authed:      false,
    userData:    null,
    pendingUser: null,
    authPage:    "signup",
    ...makeDefaultState(),
  }),

  setPending: (name, email) => set({
    pendingUser: { name, email },
    authPage:    "enter_key",
  }),

  // ── signup: enter name + email → get license key emailed ─────
  signup: async (name, email) => {
    if (BYPASS) {
      get().goToActivation({ name, email, licenseKey: null, emailSent: false });
      return;
    }
    
  },

  // ── activate: enter license key → log in ─────────────────────
  activate: async (key) => {
    if (BYPASS) {
      const { pendingUser } = get();
      get().setAuthed({
        name:          pendingUser?.name  || "User",
        email:         pendingUser?.email || "",
        licenseKey:    key || "ETH-DEMO-0000-0000",
        status:        "active",
        type:          "Trial",
        expires:       "February 19, 2026",
        devicesUsed:   1,
        devicesTotal:  3,
        daysRemaining: 3,
      });
      return;
    }
    // REAL API — uncomment when backend is ready
    // const stripped = key.replace(/-/g, "");
    // const response = await get().api.activateLicense(stripped);
    // const user     = response?.user;
    // if (!user?.licenseKey) throw new Error(response?.error || "Invalid license key");
    // get().setAuthed(user);
  },

  // ── Scan ──────────────────────────────────────────────────────
  addScanResult: (result) => set((s) => {
    const now = new Date().toLocaleString("en-US", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
    const threatDetails = result.threatDetails || [];
    const newItems = threatDetails.map((t, i) => ({
      id:            `qtine-${Date.now()}-${i}`,
      name:          t.name          || "Unknown Threat",
      path:          t.path          || t.hash || "",
      hash:          t.hash,
      severity:      t.severity      || "low",
      type:          t.type          || "malware",
      engines:       t.engines       || 0,
      vtLink:        t.vtLink        || null,
      date:          now,
      quarantineDir: t.quarantineDir || null,
      status:        "quarantined",
    }));

    const notifMsg = result.threats > 0
      ? `Scan complete — ${result.threats} threat${result.threats > 1 ? "s" : ""} found & quarantined`
      : `Scan complete — No threats found`;

    return {
      scanHistory:     [result, ...s.scanHistory],
      quarantineItems: [...newItems, ...s.quarantineItems],
      stats: {
        totalScans: s.stats.totalScans + 1,
        threats:    s.stats.threats    + result.threats,
        blocked:    s.stats.blocked    + result.threats,
        cleaned:    s.stats.cleaned    + (result.status === "cleaned" ? 1 : 0),
      },
      notifications: [
        makeNotif(notifMsg, result.threats > 0 ? "threat" : "scan"),
        ...s.notifications,
      ].slice(0, NOTIF_LIMIT),
    };
  }),

  // ── Quarantine ────────────────────────────────────────────────
  deleteItem: (id) => set((s) => ({
    quarantineItems: s.quarantineItems.filter((i) => i.id !== id),
    notifications:   [makeNotif("Item permanently deleted", "quarantine"), ...s.notifications].slice(0, NOTIF_LIMIT),
  })),

  restoreItem: (id) => set((s) => ({
    quarantineItems: s.quarantineItems.filter((i) => i.id !== id),
    notifications:   [makeNotif("Item restored", "quarantine"), ...s.notifications].slice(0, NOTIF_LIMIT),
  })),

  deleteAll: () => set((s) => ({
    quarantineItems: [],
    notifications:   [makeNotif(`Deleted all ${s.quarantineItems.length} quarantined items`, "quarantine"), ...s.notifications].slice(0, NOTIF_LIMIT),
  })),

  // ── Notifications ─────────────────────────────────────────────
  markAllRead: () => set((s) => ({
    notifications: s.notifications.map((n) => ({ ...n, read: true })),
  })),

  markOneRead: (id) => set((s) => ({
    notifications: s.notifications.map((n) => n.id === id ? { ...n, read: true } : n),
  })),

  addNotif: (message, type = "scan") => set((s) => ({
    notifications: [makeNotif(message, type), ...s.notifications].slice(0, NOTIF_LIMIT),
  })),

  // ── API helpers (used when BYPASS = false) ────────────────────
  api: {
    sendOtp: (name, email) =>
      fetch(`${API_BASE}/api/license/signup`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name, email }),
      }).then((r) => r.json()),

    verifyOtp: (email, otp) =>
      fetch(`${API_BASE}/api/license/verify`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, otp }),
      }).then((r) => r.json()),

    activateLicense: (key) =>
      fetch(`${API_BASE}/api/license/activate`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ licenseKey: key }),
      }).then((r) => r.json()),

    startScan: (options) =>
      fetch(`${API_BASE}/api/scan/start`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(options),
      }).then((r) => r.json()),

    stopScan: () =>
      fetch(`${API_BASE}/api/scan/stop`, { method: "POST" }).then((r) => r.json()),

    getScanStatus: () =>
      fetch(`${API_BASE}/api/scan/status`).then((r) => r.json()),
  },
}));