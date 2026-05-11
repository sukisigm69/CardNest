import { View, Text, TextInput, Button, Alert } from "react-native"
import { useState } from "react"
import { supabase } from "../lib/supabase"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  // LOGIN
  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      Alert.alert("Error", error.message)
    } else {
      Alert.alert("Sukses", "Login berhasil 🔥")
    }
  }

  // REGISTER
  const handleRegister = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      Alert.alert("Error", error.message)
    } else {
      Alert.alert("Sukses", "Akun berhasil dibuat 🔥")
    }
  }

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20 }}>Auth 🔐</Text>

      <TextInput
        placeholder="Email"
        onChangeText={setEmail}
        style={{ borderWidth: 1, marginTop: 10, padding: 8 }}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        onChangeText={setPassword}
        style={{ borderWidth: 1, marginTop: 10, padding: 8 }}
      />

      <View style={{ marginTop: 10 }}>
        <Button title="Login" onPress={handleLogin} />
      </View>

      <View style={{ marginTop: 10 }}>
        <Button title="Register" onPress={handleRegister} />
      </View>
    </View>
  )
}