import { Bell, MessageSquareText } from "lucide-react-native";
import { Platform, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GlassCard } from "../../components/GlassCard";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";
import { colors } from "../../theme/colors";
import type { RootStackParamList } from "../../navigation/types";

export function PermissionScreen({ navigation }: NativeStackScreenProps<RootStackParamList, "Permissions">) {
  return (
    <Screen>
      <Text className="text-4xl font-black text-white">Permissions, explained like adults.</Text>
      <Text className="mt-4 text-lg leading-7 text-slate-300">You stay in control. Moneo only reads financial alerts to build insights.</Text>

      <View className="mt-8 gap-4">
        <GlassCard>
          <View className="flex-row gap-3">
            <MessageSquareText color={colors.aqua} />
            <View className="flex-1">
              <Text className="text-lg font-bold text-white">SMS signals</Text>
              <Text className="mt-2 text-slate-300">{Platform.OS === "android" ? "Used for bank alerts, UPI/card spends, and salary credits." : "SMS parsing starts on Android. iOS will use Gmail and notifications first."}</Text>
            </View>
          </View>
        </GlassCard>
        <GlassCard>
          <View className="flex-row gap-3">
            <Bell color={colors.lemon} />
            <View className="flex-1">
              <Text className="text-lg font-bold text-white">Smart alerts</Text>
              <Text className="mt-2 text-slate-300">Short, personalized nudges for spikes, renewals, and low-balance risk.</Text>
            </View>
          </View>
        </GlassCard>
      </View>

      <View className="mt-8">
        <PrimaryButton
          label="Enable and enter Moneo"
          onPress={async () => {
            await api.smsComplete();
            navigation.replace("MainTabs");
          }}
        />
      </View>
    </Screen>
  );
}
