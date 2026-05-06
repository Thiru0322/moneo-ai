import Svg, { Circle } from "react-native-svg";
import { Text, View } from "react-native";
import { colors } from "../theme/colors";

export function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  return (
    <View className="h-36 w-36 items-center justify-center">
      <Svg width={144} height={144} viewBox="0 0 144 144" style={{ position: "absolute" }}>
        <Circle cx={72} cy={72} r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth={12} fill="transparent" />
        <Circle cx={72} cy={72} r={radius} stroke={colors.mint} strokeWidth={12} fill="transparent" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} rotation="-90" origin="72,72" />
      </Svg>
      <Text className="text-4xl font-black text-white">{score}</Text>
      <Text className="text-xs text-slate-400">health</Text>
    </View>
  );
}
