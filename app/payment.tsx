import { useEffect, useState } from "react"
import { View, Text, FlatList, Pressable, Alert } from "react-native"
import { supabase } from "../lib/supabase"
import { useRouter } from "expo-router"

export default function Payment() {
  const router = useRouter()

  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [user, setUser] = useState<any>(null)
  const [method, setMethod] = useState("COD")

  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const userRes = await supabase.auth.getUser()
    const u = userRes.data?.user ?? null
    setUser(u)

    if (!u) return

    const cartRes = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", u.id)
      .maybeSingle()

    const cart = cartRes.data

    if (!cart?.id) return

    const itemRes = await supabase
      .from("cart_items")
      .select("qty, cards(name, price)")
      .eq("cart_id", cart.id)

    const list = itemRes.data || []
    setItems(list)

    let sum = 0
    list.forEach((i: any) => {
      sum += i.qty * i.cards.price
    })

    setTotal(sum)
  }

  const payNow = async () => {
    if (!user?.id) return Alert.alert("Login dulu")

    Alert.alert("Payment Success ⚡")

    const cartRes = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()

    const cart = cartRes.data

    if (cart?.id) {
      await supabase
        .from("cart_items")
        .delete()
        .eq("cart_id", cart.id)
    }

    router.replace("/success")
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b14", padding: 15 }}>

      <Pressable onPress={() => router.back()}>
        <Text style={{ color: "white" }}>← Back</Text>
      </Pressable>

      <Text style={{
        color: "white",
        fontSize: 24,
        fontWeight: "bold",
        marginVertical: 10,
      }}>
        Payment 💳
      </Text>

      <FlatList
        data={items}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: "#1a1a28",
            padding: 10,
            borderRadius: 12,
            marginBottom: 10,
          }}>
            <Text style={{ color: "white" }}>
              {item.cards.name}
            </Text>

            <Text style={{ color: "#aaa" }}>
              {item.qty} x Rp {item.cards.price}
            </Text>
          </View>
        )}
      />

      {/* METHOD */}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>

        <Pressable
          onPress={() => setMethod("COD")}
          style={{
            flex: 1,
            backgroundColor: method === "COD" ? "#22c55e" : "#1a1a28",
            padding: 10,
            borderRadius: 10,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white" }}>COD</Text>
        </Pressable>

        <Pressable
          onPress={() => setMethod("E-Wallet")}
          style={{
            flex: 1,
            backgroundColor: method === "E-Wallet" ? "#22c55e" : "#1a1a28",
            padding: 10,
            borderRadius: 10,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white" }}>E-Wallet</Text>
        </Pressable>

      </View>

      {/* TOTAL */}
      <View style={{
        backgroundColor: "#7c3aed",
        padding: 15,
        borderRadius: 12,
        marginTop: 10,
      }}>
        <Text style={{ color: "white" }}>
          Total: Rp {total}
        </Text>
      </View>

      {/* PAY */}
      <Pressable
        onPress={payNow}
        style={{
          marginTop: 15,
          backgroundColor: "#22c55e",
          padding: 15,
          borderRadius: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>
          Pay Now ⚡
        </Text>
      </Pressable>

    </View>
  )
}