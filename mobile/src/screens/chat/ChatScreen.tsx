import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { ChatMessageDto } from "@moneo/contracts";
import { GlassCard } from "../../components/GlassCard";
import { Screen } from "../../components/Screen";
import { api } from "../../services/api";
import { colors } from "../../theme/colors";

export function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessageDto[]>([
    { id: "hello", role: "assistant", content: "Ask me about food spends, subscriptions, score, or whether that EMI is chill.", createdAt: new Date().toISOString() }
  ]);
  const mutation = useMutation({
    mutationFn: api.chat,
    onSuccess: (res) => setMessages((current) => [...current, res.answer])
  });

  return (
    <Screen scroll={false}>
      <Text className="text-4xl font-black text-white">Ask Moneo</Text>
      <View className="mt-6 flex-1 gap-3">
        {messages.map((item) => (
          <GlassCard key={item.id} className={item.role === "user" ? "ml-10 bg-mint/20" : "mr-10"}>
            <Text className="text-base leading-6 text-white">{item.content}</Text>
          </GlassCard>
        ))}
      </View>
      <View className="flex-row items-center gap-3 rounded-3xl border border-white/10 bg-white/10 px-4 py-3">
        <TextInput value={message} onChangeText={setMessage} placeholder="How much did I spend on food?" placeholderTextColor={colors.muted} className="flex-1 text-base text-white" />
        <Pressable
          onPress={() => {
            const trimmed = message.trim();
            if (!trimmed) return;
            setMessages((current) => [...current, { id: `${Date.now()}`, role: "user", content: trimmed, createdAt: new Date().toISOString() }]);
            setMessage("");
            mutation.mutate({ message: trimmed });
          }}
          className="rounded-full bg-mint p-3"
        >
          <Send color={colors.ink} size={18} />
        </Pressable>
      </View>
    </Screen>
  );
}
