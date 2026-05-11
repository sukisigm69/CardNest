import { useEffect, useState } from "react"
import { View, Text, FlatList, Image, Pressable, Alert } from "react-native"
import { supabase } from "../../lib/supabase"
import { useRouter } from "expo-router"

export default function Cart() {
  const router = useRouter()

  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user

    if (!user?.id) return

    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()

    if (!cart?.id) {
      setItems([])
      setTotal(0)
      return
    }

    const { data } = await supabase
      .from("cart_items")
      .select("*, cards(*)")
      .eq("cart_id", cart.id)

    const safeData = data || []
    setItems(safeData)

    const sum = safeData.reduce(
      (acc: number, i: any) =>
        acc + (i.qty || 0) * (i.cards?.price || 0),
      0
    )

    setTotal(sum)
  }

  const incQty = async (item: any) => {
    await supabase
      .from("cart_items")
      .update({ qty: item.qty + 1 })
      .eq("id", item.id)

    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, qty: i.qty + 1 } : i
      )
    )

    setTotal((prev) => prev + item.cards.price)
  }

  const decQty = async (item: any) => {
    if (item.qty <= 1) return removeItem(item)

    await supabase
      .from("cart_items")
      .update({ qty: item.qty - 1 })
      .eq("id", item.id)

    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, qty: i.qty - 1 } : i
      )
    )

    setTotal((prev) => prev - item.cards.price)
  }

  const removeItem = async (item: any) => {
    await supabase
      .from("cart_items")
      .delete()
      .eq("id", item.id)

    setItems((prev) => prev.filter((i) => i.id !== item.id))

    setTotal(
      (prev) => prev - item.qty * item.cards.price
    )

    Alert.alert("Item dihapus 💀")
  }

  const goToPayment = () => {
    if (items.length === 0) {
      Alert.alert("Cart kosong 💀")
      return
    }

    router.push({
      pathname: "/payment",
      params: { total: total.toString() }
    })
  }

  return (
    <View style={{ flex: 1, padding: 15, backgroundColor: "#0f0f1a" }}>

      {/* BACK */}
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

      <Text style={{ color: "white", fontSize: 22, marginBottom: 10 }}>
        Your Cart 🛒
      </Text>

      {/* LIST */}
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View
            style={{
              backgroundColor: "#1c1c2a",
              padding: 12,
              borderRadius: 16,
              marginVertical: 10,
            }}
          >
            <Image
              source={{ uri: item.cards.image_url }}
              style={{ height: 120, borderRadius: 10 }}
              resizeMode="contain"
            />

            <Text style={{ color: "white", marginTop: 8 }}>
              {item.cards.name}
            </Text>

            <Text style={{ color: "#a1a1aa" }}>
              Rp {item.cards.price}
            </Text>

            <View style={{ flexDirection: "row", marginTop: 10, alignItems: "center" }}>

              <Pressable onPress={() => decQty(item)}>
                <Text style={{ color: "white", fontSize: 22 }}>-</Text>
              </Pressable>

              <Text style={{ color: "white", marginHorizontal: 15 }}>
                {item.qty}
              </Text>

              <Pressable onPress={() => incQty(item)}>
                <Text style={{ color: "white", fontSize: 22 }}>+</Text>
              </Pressable>

              <Pressable
                onPress={() => removeItem(item)}
                style={{ marginLeft: "auto" }}
              >
                <Text style={{ color: "red" }}>Delete</Text>
              </Pressable>

            </View>
          </View>
        )}
      />

      {/* TOTAL CARD */}
      <View
        style={{
          backgroundColor: "#7c3aed",
          padding: 15,
          borderRadius: 16,
          marginTop: 10,
        }}
      >
        <Text style={{ color: "white", fontSize: 18 }}>
          Total: Rp {total}
        </Text>
      </View>

      {/* CHECKOUT BUTTON */}
      <Pressable
        onPress={goToPayment}
        style={{
          backgroundColor: "#22c55e",
          padding: 15,
          borderRadius: 16,
          marginTop: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>
          Checkout 💳
        </Text>
      </Pressable>

    </View>
  )
}