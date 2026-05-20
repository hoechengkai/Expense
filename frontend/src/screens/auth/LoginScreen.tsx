import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AuthStackParams } from "../../navigation/types";
import { useAuthStore } from "../../store/authStore";
import { authApi } from "../../api/authApi";
import { colors } from "../../constants/colors";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { sharedStyles } from "../../constants/sharedStyles";

type Props = NativeStackScreenProps<AuthStackParams, "Login">;

const LoginScreen = ({ navigation }: Props) => {
  const { login } = useAuthStore();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!name || !password) {
        Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      const response = await authApi.login(name, password);
      console.log("Login response:", response);
      login(response.user);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          error.message || 
                          "Something went wrong";
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={sharedStyles.container}>
      {/* App Name Header */}
      <View style={sharedStyles.topHeader}>
        <Text style={sharedStyles.appName}>Expense</Text>
      </View>

      <View style={sharedStyles.centerContent}>
        {/* Header */}
        <Text style={sharedStyles.title}>Welcome Back</Text>
        <Text style={sharedStyles.subtitle}>Sign in to your account</Text>

        {/* Inputs */}
        <TextInput
          style={sharedStyles.input}
          placeholder="Name"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          keyboardType="default"
          autoCapitalize="none"
        />

        <TextInput
          style={sharedStyles.input}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* Login Button */}
        <TouchableOpacity
          style={[sharedStyles.button, loading && sharedStyles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading 
          ? (<LoadingIndicator />)
          : (<Text style={sharedStyles.buttonText}>Login</Text>)
          }
        </TouchableOpacity>

        {/* Register Link */}
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text style={sharedStyles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={sharedStyles.registerLink}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default LoginScreen;