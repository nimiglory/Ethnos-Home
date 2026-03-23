// import { Ionicons } from "@expo/vector-icons";
// import { Tabs } from "expo-router";
// import { StyleSheet, Text, View } from "react-native";
// import { useAppStore } from "../../store/useAppStore";

// function TabIcon({ name, focused, label, badge }) {
//   return (
//     <View style={styles.tabItem}>
//       <View style={{ position: "relative" }}>
//         <Ionicons
//           name={focused ? name : `${name}-outline`}
//           size={22}
//           color={focused ? "#8B0000" : "#9C8E87"}
//         />
//         {badge > 0 && (
//           <View style={styles.badge}>
//             <Text style={styles.badgeText}>{badge > 9 ? "9+" : badge}</Text>
//           </View>
//         )}
//       </View>
//       <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
//     </View>
//   );
// }

// export default function TabLayout() {
//   const notifications = useAppStore((s) => s.notifications);
//   const unread = notifications.filter((n) => !n.read).length;

//   return (
//     <Tabs
//       screenOptions={{
//         headerShown: false,
//         tabBarStyle: styles.tabBar,
//         tabBarShowLabel: false,
//       }}
//     >
//       <Tabs.Screen
//         name="dashboard"
//         options={{
//           tabBarIcon: ({ focused }) => (
//             <TabIcon name="grid" focused={focused} label="Dashboard" badge={unread} />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="scan"
//         options={{
//           tabBarIcon: ({ focused }) => (
//             <TabIcon name="scan" focused={focused} label="Scan" />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="quarantine"
//         options={{
//           tabBarIcon: ({ focused }) => (
//             <TabIcon name="shield" focused={focused} label="Quarantine" />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="settings"
//         options={{
//           tabBarIcon: ({ focused }) => (
//             <TabIcon name="settings" focused={focused} label="Settings" />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="license"
//         options={{
//           tabBarIcon: ({ focused }) => (
//             <TabIcon name="key" focused={focused} label="License" />
//           ),
//         }}
//       />
//     </Tabs>
//   );
// }

// const styles = StyleSheet.create({
//   tabBar:      { backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#E3DBD3", height: 72, paddingBottom: 8, paddingTop: 8, elevation: 8, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: -2 } },
//   tabItem:     { alignItems: "center", justifyContent: "center", gap: 3 },
//   badge:       { position: "absolute", top: -4, right: -8, backgroundColor: "#8B0000", borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },
//   badgeText:   { color: "#fff", fontSize: 9, fontWeight: "700" },
//   label:       { fontSize: 10, color: "#9C8E87" },
//   labelActive: { color: "#8B0000", fontWeight: "600" },
// });

import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useAppStore } from "../../store/useAppStore";

function TabIcon({ name, focused, label, badge }) {
  return (
    <View style={styles.tabItem}>
      <View style={{ position: "relative" }}>
        <Ionicons
          name={focused ? name : `${name}-outline`}
          size={20}
          color={focused ? "#8B0000" : "#9C8E87"}
        />
        {badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 9 ? "9+" : badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const notifications = useAppStore((s) => s.notifications);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="grid" focused={focused} label="Dashboard" badge={unread} />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="scan" focused={focused} label="Scan" />
          ),
        }}
      />
      <Tabs.Screen
        name="quarantine"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="shield" focused={focused} label="Quarantine" />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="settings" focused={focused} label="Settings" />
          ),
        }}
      />
      <Tabs.Screen
        name="license"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="key" focused={focused} label="License" />
          ),
        }}
      />
    </Tabs>
  );
}

const TAB_HEIGHT = Platform.OS === "ios" ? 80 : 64;

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E3DBD3",
    height: TAB_HEIGHT,
    paddingBottom: Platform.OS === "ios" ? 20 : 6,
    paddingTop: 6,
    paddingHorizontal: 4,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -2 },
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    flex: 1,
    width: 60,
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -7,
    backgroundColor: "#8B0000",
    borderRadius: 7,
    minWidth: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  badgeText:   { color: "#fff", fontSize: 8, fontWeight: "700" },
  label:       { fontSize: 9, color: "#9C8E87", textAlign: "center" },
  labelActive: { color: "#8B0000", fontWeight: "600", fontSize: 9 },
});