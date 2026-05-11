import { useState } from "react"
import { View, Text, TextInput, Button, Alert } from "react-native"
import { supabase } from "../lib/supabase"
import { useRouter } from "expo-router"

export default function Auth() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mode, setMode] = useState<"login" | "register">("login")

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("isi dulu bro 😭")
      return
    }

    // ================= REGISTER =================
    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      console.log("SIGNUP:", data, error)

      if (error) {
        Alert.alert(error.message)
        return
      }

      // ⚡ Supabase sering gak langsung kasih session
      if (data.user) {
        Alert.alert("register sukses, sekarang login ya 😵‍💫")
        setMode("login")
      }

      return
    }

    // ================= LOGIN =================
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    console.log("LOGIN:", data, error)

    if (error) {
      Alert.alert(error.message)
      return
    }

    // 🔥 FIX: pakai session user yang benar
    if (data.session) {
      router.replace("/(tabs)")
    }
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20 }}>
        {mode === "login" ? "Login" : "Register"}
      </Text>

      <TextInput
        placeholder="email"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, marginVertical: 10 }}
      />

      <TextInput
        placeholder="password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1 }}
      />

      <Button
        title={mode === "login" ? "Login" : "Register"}
        onPress={handleAuth}
      />

      <Button
        title="switch mode"
        onPress={() =>
          setMode(mode === "login" ? "register" : "login")
        }
      />
    </View>
  )
}