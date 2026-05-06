import { useEffect } from "react";
import { Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { useSessionStore } from "../store/sessionStore";
import { api } from "../services/api";
import type { RootStackParamList } from "../navigation/types";

export function SplashScreen({ navigation }: NativeStackScreenProps<RootStackParamList, "Splash">) {
  const restore = useSessionStore((state) => state.restore);
  const token = useSessionStore((state) => state.token);
  const setSession = useSessionStore((state) => state.setSession);

  useEffect(() => {
    restore().then(async () => {
      if (!token) {
        const session = await api.createDevSession();
        await setSession(session.token, session.user);
      }
      navigation.replace("Onboarding");
    });
  }, []);

  return (
    <Screen scroll={false}>
      <View className="flex-1 justify-center">
        <Text className="text-6xl font-black text-white">Moneo</Text>
        <Text className="mt-2 text-2xl font-semibold text-mint">AI</Text>
        <Text className="mt-6 text-lg leading-7 text-slate-300">Money clarity, without the bank energy.</Text>
      </View>
    </Screen>
  );
}
