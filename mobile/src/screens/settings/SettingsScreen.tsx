import { useQuery } from "@tanstack/react-query";
import { Bell, LockKeyhole, LogOut, Mail, MessageSquareText } from "lucide-react-native";
import { Text, View } from "react-native";
import { GlassCard } from "../../components/GlassCard";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";
import { useSessionStore } from "../../store/sessionStore";
import { colors } from "../../theme/colors";

export function SettingsScreen() {
  const logout = useSessionStore((state) => state.logout);
  const user = useSessionStore((state) => state.user);
  const { data } = useQuery({ queryKey: ["notifications"], queryFn: api.notifications });
  return (
    <Screen>
      <Text className="text-4xl font-black text-white">Profile</Text>
      <Text className="mt-3 text-lg text-slate-300">{user?.email}</Text>
      <View className="mt-8 gap-4">
        <GlassCard>
          <View className="flex-row gap-3">
            <LockKeyhole color={colors.mint} />
            <View className="flex-1">
              <Text className="text-lg font-bold text-white">Privacy controls</Text>
              <Text className="mt-2 text-slate-300">Readonly Gmail, Android SMS parsing, encrypted tokens, and no payment permissions.</Text>
            </View>
          </View>
        </GlassCard>
        <GlassCard>
          <View className="flex-row gap-3">
            <Bell color={colors.lemon} />
            <View className="flex-1">
              <Text className="text-lg font-bold text-white">Alerts</Text>
              <Text className="mt-2 text-slate-300">{data?.length ?? 0} recent smart alerts.</Text>
            </View>
          </View>
        </GlassCard>
        <GlassCard>
          <View className="flex-row items-center gap-4">
            <Mail color={colors.aqua} />
            <Text className="flex-1 text-base font-bold text-white">Gmail readonly connected</Text>
          </View>
          <View className="mt-4 flex-row items-center gap-4">
            <MessageSquareText color={colors.coral} />
            <Text className="flex-1 text-base font-bold text-white">SMS parser enabled on Android</Text>
          </View>
        </GlassCard>
      </View>
      <View className="mt-8">
        <PrimaryButton label="Log out" icon={<LogOut color={colors.ink} />} onPress={logout} />
      </View>
    </Screen>
  );
}
