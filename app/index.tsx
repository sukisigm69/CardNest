import { useEffect } from "react"
import { View, Text } from "react-native"
import { supabase } from "../lib/supabase"
import { useRouter } from "expo-router"

export default function Index() {
  const router = useRouter()

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getSession()

      const user = data.session?.user

      if (user) {
        router.replace("/(tabs)")
      } else {
        router.replace("/auth")
      }
    }

    check()
  }, [])

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0b0b14" }}>
      <Text style={{ color: "white" }}>loading...</Text>
    </View>
  )
}