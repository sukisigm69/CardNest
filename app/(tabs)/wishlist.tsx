import { useEffect, useState } from "react"
import { View, Text, FlatList, Image, Pressable, Alert } from "react-native"
import { supabase } from "../../lib/supabase"
import { useRouter } from "expo-router"

export default function WishlistScreen() {
  const router = useRouter()

  const [items, setItems] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const { data } = await supabase.auth.getUser()
    const u = data?.user ?? null
    setUser(u)

    if (u?.id) fetchWishlist(u.id)
  }

  const fetchWishlist = async (uid: string) => {
    const { data, error } = await supabase
      .from("wishlist")
      .select("id, card_id, cards(id, name, price, image_url)")
      .eq("user_id", uid)

    if (error) {
      console.log(error)
      return
    }

    setItems(data || [])
  }

  const removeWishlist = async (id: string) => {
    await supabase.from("wishlist").delete().eq("id", id)

    setItems((prev) => prev.filter((i) => i.id !== id))

    Alert.alert("Dihapus dari wishlist 💔")
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b14", padding: 15 }}>

      {/* 🔙 BACK BUTTON */}
      <Pressable
        onPress={() => router.back()}
        style={{
          marginBottom: 10,
          backgroundColor: "#1f1f2e",
          padding: 10,
          borderRadius: 10,
          alignSelf: "flex-start",
        }}
      >
        <Text style={{ color: "white" }}>← Back</Text>
      </Pressable>

      <Text style={{ color: "white", fontSize: 24, fontWeight: "bold" }}>
        ❤️ Wishlist Kamu
      </Text>

      {items.length === 0 && (
        <Text style={{ color: "#888", marginTop: 20 }}>
          Kosong dulu bro… hati lo juga mungkin 😭
        </Text>
      )}

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: "#1a1a28",
            borderRadius: 16,
            marginTop: 12,
            overflow: "hidden",
          }}>

            <Image
              source={{ uri: item.cards?.image_url }}
              style={{ height: 180 }}
              resizeMode="contain"
            />

            <View style={{ padding: 12 }}>

              <Text style={{ color: "white", fontSize: 18 }}>
                {item.cards?.name || "Unknown item"}
              </Text>

              <Text style={{ color: "#aaa" }}>
                Rp {item.cards?.price || 0}
              </Text>

              <Pressable
                onPress={() => removeWishlist(item.id)}
                style={{
                  marginTop: 10,
                  backgroundColor: "#ef4444",
                  padding: 10,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white" }}>Remove 💔</Text>
              </Pressable>

            </View>
          </View>
        )}
      />

    </View>
  )
}