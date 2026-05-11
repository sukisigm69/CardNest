import { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  FlatList,
  Image,
  TextInput,
  Pressable,
  Alert,
  Animated,
} from "react-native"
import { supabase } from "../../lib/supabase"
import { useRouter } from "expo-router"

export default function HomeScreen() {
  const router = useRouter()

  const [cards, setCards] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [user, setUser] = useState<any>(null)
  const [cartCount, setCartCount] = useState(0)
  const [wishlistIds, setWishlistIds] = useState<string[]>([])

  const scaleAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const { data: auth } = await supabase.auth.getUser()
    const u = auth?.user ?? null
    setUser(u)

    const { data: cardsData } = await supabase
      .from("cards")
      .select("*")
      .order("name", { ascending: true })

    const safe = cardsData || []
    setCards(safe)
    setFiltered(safe)

    if (u?.id) {
      fetchCartCount(u.id)
      fetchWishlist(u.id)
    }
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

    const total = (data || []).reduce((a, b) => a + (b.qty || 0), 0)
    setCartCount(total)
  }

  const fetchWishlist = async (uid: string) => {
    const { data } = await supabase
      .from("wishlist")
      .select("card_id")
      .eq("user_id", uid)

    setWishlistIds((data || []).map((i) => i.card_id))
  }

  const onSearch = (text: string) => {
    setSearch(text)

    const lower = text.toLowerCase()
    const res = cards.filter((i) =>
      i.name?.toLowerCase().includes(lower)
    )

    setFiltered(res)
  }

  const playAnim = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1.25, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start()
  }

  const addToCart = async (item: any) => {
    if (!user?.id) return Alert.alert("Login dulu")

    playAnim()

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

    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, qty")
      .eq("cart_id", cartId)
      .eq("card_id", item.id)
      .maybeSingle()

    if (existing?.id) {
      await supabase
        .from("cart_items")
        .update({ qty: (existing.qty || 0) + 1 })
        .eq("id", existing.id)
    } else {
      await supabase.from("cart_items").insert({
        cart_id: cartId,
        card_id: item.id,
        qty: 1,
      })
    }

    fetchCartCount(user.id)
    Alert.alert("masuk cart 🔥")
  }

  const toggleWishlist = async (item: any) => {
    if (!user?.id) return Alert.alert("Login dulu")

    const liked = wishlistIds.includes(item.id)

    if (liked) {
      await supabase
        .from("wishlist")
        .delete()
        .eq("user_id", user.id)
        .eq("card_id", item.id)

      setWishlistIds(wishlistIds.filter((i) => i !== item.id))
    } else {
      await supabase.from("wishlist").insert({
        user_id: user.id,
        card_id: item.id,
      })

      setWishlistIds([...wishlistIds, item.id])
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0b0b14", padding: 15 }}>

      {/* HEADER */}
      <View style={{
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
        alignItems: "center"
      }}>
        <Text style={{ color: "white", fontSize: 20, fontWeight: "bold" }}>
          CardNest
        </Text>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable onPress={() => router.push("/(tabs)/cart")}>
              <Text style={{ fontSize: 22 }}>🛒</Text>
            </Pressable>
          </Animated.View>

          <Text style={{ color: "white" }}>{cartCount}</Text>
        </View>
      </View>

      {/* SEARCH */}
      <TextInput
        value={search}
        onChangeText={onSearch}
        placeholder="search card..."
        placeholderTextColor="#888"
        style={{
          backgroundColor: "#1c1c2a",
          padding: 12,
          borderRadius: 12,
          color: "white",
          marginBottom: 10,
        }}
      />

      {/* LIST */}
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={
          <Text style={{ color: "#666", textAlign: "center", marginTop: 20 }}>
            kosong bre 😵‍💫
          </Text>
        }
        renderItem={({ item }) => {
          const liked = wishlistIds.includes(item.id)

          return (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/product-detail",
                  params: {
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    image: item.image_url,
                  },
                })
              }
            >
              <View style={{
                backgroundColor: "#1a1a28",
                borderRadius: 16,
                marginBottom: 12,
                overflow: "hidden",
              }}>

                <Image
                  source={{ uri: item.image_url }}
                  style={{ height: 180 }}
                  resizeMode="contain"
                />

                <View style={{ padding: 12 }}>

                  <Text style={{ color: "white", fontSize: 18 }}>
                    {item.name}
                  </Text>

                  <Text style={{ color: "#aaa" }}>
                    Rp {item.price}
                  </Text>

                  <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>

                    <Pressable
                      onPress={() => addToCart(item)}
                      style={{
                        flex: 1,
                        backgroundColor: "#22c55e",
                        padding: 10,
                        borderRadius: 10,
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ color: "white" }}>+ Cart</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => toggleWishlist(item)}
                      style={{
                        width: 50,
                        backgroundColor: liked ? "#ef4444" : "#444",
                        borderRadius: 10,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ color: "white" }}>
                        {liked ? "❤" : "♡"}
                      </Text>
                    </Pressable>

                  </View>

                </View>
              </View>
            </Pressable>
          )
        }}
      />
    </View>
  )
}