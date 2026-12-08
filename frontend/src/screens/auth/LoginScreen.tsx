import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParams } from "../../navigation/types";
import { useAuthStore } from "../../store/authStore";
import { authApi } from "../../api/authApi";
import { useTheme } from "../../context/ThemeContext";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { makeSharedStyles } from "../../constants/sharedStyles";

type Props = NativeStackScreenProps<AuthStackParams, "Login">;

const LoginScreen = ({ navigation }: Props) => {
  const { setSession } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { colors } = useTheme();
  const sharedStyles = makeSharedStyles(colors);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    try {
      setLoading(true);
      const response = await authApi.login(email, password);
      setSession(response.session);
    } catch (error: any) {
      Alert.alert("Error", error.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={sharedStyles.container}>
      <View style={sharedStyles.topHeader}>
        <Text style={sharedStyles.appName}>Expense</Text>
      </View>

      <ScrollView contentContainerStyle={sharedStyles.authContent} keyboardShouldPersistTaps="handled">
        <View style={sharedStyles.authIntro}>
        <Text style={sharedStyles.title}>Welcome back</Text>
        <Text style={sharedStyles.subtitle}>Sign in to your account</Text>
        </View>

        <TextInput
          style={sharedStyles.input}
          placeholderTextColor={colors.textMuted}
          placeholder="Email"
          accessibilityLabel="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={sharedStyles.input}
          placeholder="Password"
          accessibilityLabel="Password"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[sharedStyles.button, loading && sharedStyles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading
            ? <LoadingIndicator />
            : <Text style={sharedStyles.buttonText}>Log in</Text>
          }
        </TouchableOpacity>

        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text style={sharedStyles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={sharedStyles.registerLink}>Register</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default LoginScreen;
