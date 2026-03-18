import { Redirect } from "expo-router";
import { useAppStore } from "../store/useAppStore";

export default function Index() {
  const authed   = useAppStore((s) => s.authed);
  const authPage = useAppStore((s) => s.authPage);

  if (!authed) {
    if (authPage === "enter_key") return <Redirect href="/activate" />;
    return <Redirect href="/signup" />;
  }
  return <Redirect href="/(tabs)/dashboard" />;
}