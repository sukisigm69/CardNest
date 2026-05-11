import { Tabs, useRouter } from "expo-router"
import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { View, Text } from "react-native"

export default function TabsLayout() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getSession()

      if (!data.session?.user) {
        router.replace("/auth")
      }

      setLoading(false)
    }

    check()
  }, [])

  if (loading) {
    return (
      <View>
        <Text>loading...</Text>
      </View>
    )
  }

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      <Tabs.Screen name="wishlist"options={{title: "Wishlist",}}/>
    </Tabs>
  )
}