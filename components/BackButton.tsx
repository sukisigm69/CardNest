import { Pressable, Text, View } from "react-native"
import { useRouter } from "expo-router"

export default function BackButton() {
  const router = useRouter()

  return (
    <View style={{ marginBottom: 10 }}>
      <Pressable
        onPress={() => router.back()}
        style={{
          backgroundColor: "#1f1f2e",
          padding: 10,
          borderRadius: 10,
          alignSelf: "flex-start",
        }}
      >
        <Text style={{ color: "white" }}>← Back</Text>
      </Pressable>
    </View>
  )
}