import { useEffect, useState } from "react"
import { View, Text, Image, Pressable, ActivityIndicator, Alert } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { supabase } from "../../lib/supabase"

export default function CardDetail() {
  const { id } = useLocalSearchParams()
  const router = useRouter()

  const [card, setCard] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    fetchUser()
    fetchCard()
  }, [])

  const fetchUser = async () => {
    const { data } = await supabase.auth.getUser()
    setUser(data.user)
  }

  const fetchCard = async () => {
    const { data, error } = await supabase
      .from("cards")
      .select("*")
      .eq("id", id)
      .single()

    if (error) {
      console.log(error)
      return
    }

    setCard(data)
    setLoading(false)
  }

  const addToCart = async () => {
    if (!user) return Alert.alert("Login dulu bro 😭")

    let { data: cart } = await supabase
      .from("cart")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()

    let cartId = cart?.id

    if (!cartId) {
      const { data: newCart } = await supabase
        .from("cart")
        .insert({ user_id: user.id })
        .select()
        .single()

      cartId = newCart.id
    }

    await supabase.from("cart_items").insert({
      cart_id: cartId,
      card_id: card.id,
      qty: 1,
    })

    Alert.alert("Masuk cart ⚡")
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0b0b14" }}>
        <ActivityIndicator color="white" />
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b14", padding: 15 }}>

      {/* IMAGE BIG */}
      <View style={{ backgroundColor: "#11111a", borderRadius: 20, padding: 20, alignItems: "center" }}>
        <Image
          source={{ uri: card.image_url }}
          style={{ width: 250, height: 250 }}
          resizeMode="contain"
        />
      </View>

      {/* INFO */}
      <Text style={{ color: "white", fontSize: 28, fontWeight: "bold", marginTop: 20 }}>
        {card.name}
      </Text>

      <Text style={{ color: "#a1a1aa", fontSize: 18, marginTop: 5 }}>
        Rp {card.price}
      </Text>

      <View
        style={{
          marginTop: 10,
          alignSelf: "flex-start",
          backgroundColor: "#7c3aed",
          paddingVertical: 5,
          paddingHorizontal: 12,
          borderRadius: 8,
        }}
      >
        <Text style={{ color: "white" }}>
          Stock: {card.stock}
        </Text>
      </View>

      {/* BUTTON */}
      <Pressable
        onPress={addToCart}
        style={{
          marginTop: 20,
          backgroundColor: "#22c55e",
          padding: 15,
          borderRadius: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>
          + Add to Cart
        </Text>
      </Pressable>

      {/* BACK */}
      <Pressable
        onPress={() => router.back()}
        style={{
          marginTop: 10,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#888" }}>
          ← Back
        </Text>
      </Pressable>
    </View>
  )
}