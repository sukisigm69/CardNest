import { useEffect, useState } from "react"
import { View, Text, Pressable, Alert } from "react-native"
import { supabase } from "../../lib/supabase"
import { useRouter } from "expo-router"

export default function ProfilePage() {
  const router = useRouter()

  const [user, setUser] = useState<any>(null)
  const [cartCount, setCartCount] = useState(0)
  const [wishlistCount, setWishlistCount] = useState(0)

  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const { data } = await supabase.auth.getUser()
    const u = data?.user ?? null
    setUser(u)

    if (!u?.id) return

    fetchCartCount(u.id)
    fetchWishlistCount(u.id)
  }

  const fetchCartCount = async (uid: string) => {
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", uid)
      .maybeSingle()

    if (!cart?.id) return setCartCount(0)

    const { data } = await supabase
      .from("cart_items")
      .select("qty")
      .eq("cart_id", cart.id)

    const total = (data || []).reduce(
      (sum, i) => sum + (i.qty || 0),
      0
    )

    setCartCount(total)
  }

  const fetchWishlistCount = async (uid: string) => {
    const { data } = await supabase
      .from("wishlist")
      .select("id")
      .eq("user_id", uid)

    setWishlistCount(data?.length || 0)
  }

  const logout = async () => {
    await supabase.auth.signOut()
    Alert.alert("Logout sukses 💀")
    router.replace("/login")
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b14", padding: 20 }}>

      {/* 🔥 BACK BUTTON */}
      <Pressable
        onPress={() => router.back()}
        style={{
          marginBottom: 15,
          backgroundColor: "#1f1f2e",
          padding: 10,
          borderRadius: 10,
          alignSelf: "flex-start",
        }}
      >
        <Text style={{ color: "white" }}>← Back</Text>
      </Pressable>

      <Text style={{ color: "white", fontSize: 26, fontWeight: "bold" }}>
        👤 Profile
      </Text>

      <Text style={{ color: "#888", marginBottom: 20 }}>
        {user?.email}
      </Text>

      <View style={{ flexDirection: "row", gap: 10 }}>

        <View style={{
          flex: 1,
          backgroundColor: "#1a1a28",
          padding: 15,
          borderRadius: 12,
          alignItems: "center",
        }}>
          <Text style={{ color: "white" }}>🛒 {cartCount}</Text>
        </View>

        <View style={{
          flex: 1,
          backgroundColor: "#1a1a28",
          padding: 15,
          borderRadius: 12,
          alignItems: "center",
        }}>
          <Text style={{ color: "white" }}>❤️ {wishlistCount}</Text>
        </View>

      </View>

      <Pressable
        onPress={() => router.push("/wishlist")}
        style={{
          marginTop: 20,
          backgroundColor: "#7c3aed",
          padding: 12,
          borderRadius: 10,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white" }}>Wishlist</Text>
      </Pressable>

      <Pressable
        onPress={logout}
        style={{
          marginTop: 10,
          backgroundColor: "#ef4444",
          padding: 12,
          borderRadius: 10,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white" }}>Logout</Text>
      </Pressable>

    </View>
  )
}