import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Bot, ChartNoAxesCombined, Home, MessageCircle, ReceiptText, Sparkles, User } from "lucide-react-native";
import { colors } from "../theme/colors";
import type { RootStackParamList, TabParamList } from "./types";
import { SplashScreen } from "../screens/SplashScreen";
import { OnboardingScreen } from "../screens/onboarding/OnboardingScreen";
import { PermissionScreen } from "../screens/onboarding/PermissionScreen";
import { DashboardScreen } from "../screens/dashboard/DashboardScreen";
import { InsightDetailsScreen } from "../screens/dashboard/InsightDetailsScreen";
import { FinancialScoreScreen } from "../screens/score/FinancialScoreScreen";
import { WeeklySummaryScreen } from "../screens/weekly/WeeklySummaryScreen";
import { TransactionsScreen } from "../screens/transactions/TransactionsScreen";
import { ChatScreen } from "../screens/chat/ChatScreen";
import { SettingsScreen } from "../screens/settings/SettingsScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: "#080B13", borderTopColor: "rgba(255,255,255,0.08)" },
        tabBarActiveTintColor: colors.mint,
        tabBarInactiveTintColor: colors.muted
      }}
    >
      <Tabs.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarIcon: ({ color }) => <Home color={color} size={20} /> }} />
      <Tabs.Screen name="Score" component={FinancialScoreScreen} options={{ tabBarIcon: ({ color }) => <ChartNoAxesCombined color={color} size={20} /> }} />
      <Tabs.Screen name="Weekly" component={WeeklySummaryScreen} options={{ tabBarIcon: ({ color }) => <Sparkles color={color} size={20} /> }} />
      <Tabs.Screen name="Transactions" component={TransactionsScreen} options={{ tabBarIcon: ({ color }) => <ReceiptText color={color} size={20} /> }} />
      <Tabs.Screen name="Chat" component={ChatScreen} options={{ tabBarIcon: ({ color }) => <MessageCircle color={color} size={20} /> }} />
      <Tabs.Screen name="Settings" component={SettingsScreen} options={{ tabBarIcon: ({ color }) => <User color={color} size={20} /> }} />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Permissions" component={PermissionScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="InsightDetails" component={InsightDetailsScreen} />
    </Stack.Navigator>
  );
}
