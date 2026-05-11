import { View, Text, Pressable } from "react-native"
import { useRouter } from "expo-router"

export default function Success() {
  const router = useRouter()

  return (
    <View style={{
      flex: 1,
      backgroundColor: "#0b0b14",
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    }}>

      <Text style={{ fontSize: 60 }}>🎉</Text>

      <Text style={{
        color: "white",
        fontSize: 22,
        fontWeight: "bold",
        marginTop: 10,
      }}>
        Payment Success
      </Text>

      <Text style={{ color: "#aaa", marginTop: 10, textAlign: "center" }}>
        pesanan lu udah diproses, siap dikirim 🚀
      </Text>

      <Pressable
        onPress={() => router.replace("/")}
        style={{
          marginTop: 20,
          backgroundColor: "#22c55e",
          padding: 12,
          borderRadius: 10,
        }}
      >
        <Text style={{ color: "white" }}>Back Home</Text>
      </Pressable>

    </View>
  )
}