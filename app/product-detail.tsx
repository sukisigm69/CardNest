import { View, Text, Image, Pressable, ScrollView, Alert } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { supabase } from "../lib/supabase"
import { useState } from "react"

export default function ProductDetail() {
  const router = useRouter()
  const { id, name, price, image } = useLocalSearchParams()

  const [loading, setLoading] = useState(false)

  const addToCart = async () => {
    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user

    if (!user) {
      Alert.alert("Login dulu")
      setLoading(false)
      return
    }

    const { data: carts } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)

    let cartId = carts?.[0]?.id

    if (!cartId) {
      const { data: newCart } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single()

      cartId = newCart?.id
    }

    await supabase.from("cart_items").insert({
      cart_id: cartId,
      card_id: id,
      qty: 1,
    })

    setLoading(false)
    Alert.alert("Masuk cart ⚡")
    router.push("/(tabs)/cart")
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b14" }}>

      {/* BACK BUTTON */}
      <Pressable
        onPress={() => router.back()}
        style={{ padding: 15 }}
      >
        <Text style={{ color: "white", fontSize: 16 }}>← Back</Text>
      </Pressable>

      <ScrollView contentContainerStyle={{ padding: 15 }}>

        {/* IMAGE */}
        <View style={{
          backgroundColor: "#1a1a28",
          borderRadius: 20,
          padding: 20,
          alignItems: "center",
        }}>
          <Image
            source={{ uri: image as string }}
            style={{ height: 260, width: "100%" }}
            resizeMode="contain"
          />
        </View>

        {/* TITLE */}
        <Text style={{
          color: "white",
          fontSize: 24,
          fontWeight: "bold",
          marginTop: 15,
        }}>
          {name}
        </Text>

        {/* PRICE */}
        <Text style={{
          color: "#22c55e",
          fontSize: 20,
          marginTop: 5,
          fontWeight: "600",
        }}>
          Rp {price}
        </Text>

        {/* DESCRIPTION FAKE (biar keliatan marketplace) */}
        <Text style={{
          color: "#aaa",
          marginTop: 15,
          lineHeight: 20,
        }}>
          Produk original kualitas premium. Cocok buat koleksi / dipakai daily.
          Stock terbatas, jangan sampe kehabisan 😈
        </Text>

      </ScrollView>

      {/* BOTTOM BUTTON (STICKY) */}
      <View style={{
        position: "absolute",
        bottom: 0,
        width: "100%",
        padding: 15,
        backgroundColor: "#0b0b14",
        borderTopWidth: 1,
        borderTopColor: "#1f1f2e",
      }}>

        <Pressable
          onPress={addToCart}
          style={{
            backgroundColor: "#22c55e",
            padding: 15,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>
            {loading ? "Loading..." : "Add to Cart 🛒"}
          </Text>
        </Pressable>

      </View>

    </View>
  )
}