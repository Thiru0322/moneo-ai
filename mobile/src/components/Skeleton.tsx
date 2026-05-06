import { View } from "react-native";

export function SkeletonFeed() {
  return (
    <View className="gap-4">
      {[0, 1, 2].map((item) => (
        <View key={item} className="h-36 rounded-3xl bg-white/10" />
      ))}
    </View>
  );
}
