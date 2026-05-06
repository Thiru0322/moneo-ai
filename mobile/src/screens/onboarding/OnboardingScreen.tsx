import { Chrome, ShieldCheck } from "lucide-react-native";
import { Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GlassCard } from "../../components/GlassCard";
import { PrimaryButton } from "../../components/PrimaryButton";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";
import { colors } from "../../theme/colors";
import type { RootStackParamList } from "../../navigation/types";

export function OnboardingScreen({ navigation }: NativeStackScreenProps<RootStackParamList, "Onboarding">) {
  return (
    <Screen>
      <Text className="text-4xl font-black leading-tight text-white">Your money finally gets a personality.</Text>
      <Text className="mt-4 text-lg leading-7 text-slate-300">Moneo reads financial signals from Gmail and SMS, then turns the chaos into useful nudges.</Text>

      <GlassCard className="mt-8">
        <View className="flex-row gap-3">
          <ShieldCheck color={colors.mint} />
          <View className="flex-1">
            <Text className="text-lg font-bold text-white">Privacy first</Text>
            <Text className="mt-2 text-base leading-6 text-slate-300">Readonly Gmail. Android SMS only when you allow it. No payments, no transfers, no unnecessary permissions.</Text>
          </View>
        </View>
      </GlassCard>

      <View className="mt-8 gap-4">
        <PrimaryButton
          label="Connect Gmail"
          icon={<Chrome color={colors.ink} size={20} />}
          onPress={async () => {
            await api.track("gmail_connect_clicked");
            await api.gmailConnect();
            navigation.navigate("Permissions");
          }}
        />
        <PrimaryButton label="Continue with mock data" onPress={() => navigation.navigate("Permissions")} />
      </View>
    </Screen>
  );
}
