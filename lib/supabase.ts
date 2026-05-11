import { createClient } from "@supabase/supabase-js"
import Constants from "expo-constants"

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("ENV Supabase gak kebaca 😭")
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)