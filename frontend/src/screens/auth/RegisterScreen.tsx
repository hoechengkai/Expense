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
import { authApi } from "../../api/authApi";
import { colors } from "../../constants/colors";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { sharedStyles } from "../../constants/sharedStyles";

type Props = NativeStackScreenProps<AuthStackParams, "Register">;

const RegisterScreen = ({ navigation }: Props) => {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      // currently manual approval
      await authApi.register(name, email, password);
      Alert.alert("Pending Approval", "Please wait to be approved.");
      navigation.navigate("Login");
    } catch (error) {
      Alert.alert("Error", "Registration failed");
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
        <Text style={sharedStyles.title}>Getting Started</Text>
        <Text style={sharedStyles.subtitle}>Create an account to get started</Text>

        {/* Inputs */}
        <TextInput
          style={sharedStyles.input}
          placeholder="Username"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          keyboardType="default"
          autoCapitalize="none"
        />
        <TextInput
          style={sharedStyles.input}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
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

        {/* Register Button */}
        <TouchableOpacity
          style={[sharedStyles.button, loading && sharedStyles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading 
          ? (<LoadingIndicator />)
          : (<Text style={sharedStyles.buttonText}>Register</Text>)
          }
        </TouchableOpacity>

        {/* Register Link */}
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text style={sharedStyles.registerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={sharedStyles.registerLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default RegisterScreen;