import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParams } from "../../navigation/types";
import { authApi } from "../../api/authApi";
import { useTheme } from "../../context/ThemeContext";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { makeSharedStyles } from "../../constants/sharedStyles";

type Props = NativeStackScreenProps<AuthStackParams, "Register">;

const RegisterScreen = ({ navigation }: Props) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { colors } = useTheme();
  const sharedStyles = makeSharedStyles(colors);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    try {
      setLoading(true);
      await authApi.register(name, email, password);
      Alert.alert("Verify Email", "Please check your email to verify your account.");
      navigation.navigate("Login");
    } catch (error) {
      Alert.alert("Error", "Registration failed");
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
        <Text style={sharedStyles.title}>Create your account</Text>
        <Text style={sharedStyles.subtitle}>Create an account to get started</Text>
        </View>

        <TextInput
          style={sharedStyles.input}
          placeholder="Username"
          accessibilityLabel="Username"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          autoCapitalize="none"
        />
        <TextInput
          style={sharedStyles.input}
          placeholder="Email"
          accessibilityLabel="Email address"
          placeholderTextColor={colors.textMuted}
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
          onPress={handleRegister}
          disabled={loading}
        >
          {loading
            ? <LoadingIndicator />
            : <Text style={sharedStyles.buttonText}>Register</Text>
          }
        </TouchableOpacity>

        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text style={sharedStyles.registerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={sharedStyles.registerLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default RegisterScreen;
