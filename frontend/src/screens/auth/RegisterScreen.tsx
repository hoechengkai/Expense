import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AuthStackParams } from "../../navigation/types";
import { authApi } from "../../api/authApi";
import { colors } from "../../constants/colors";
import { typography } from "../../constants/typography";
import { spacing } from "../../constants/spacing";
import LoadingIndicator from "../../components/common/LoadingIndicator";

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
    <View style={styles.container}>
      {/* App Name Header */}
      <View style={styles.topHeader}>
        <Text style={styles.appName}>Expense</Text>
      </View>

      <View style={styles.centerContent}>
        {/* Header */}
        <Text style={styles.title}>Getting Started</Text>
        <Text style={styles.subtitle}>Create an account to get started</Text>

        {/* Inputs */}
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
          keyboardType="default"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* Register Button */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading 
          ? (<LoadingIndicator />)
          : (<Text style={styles.buttonText}>Register</Text>)
          }
        </TouchableOpacity>

        {/* Register Link */}
        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          <Text style={styles.registerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.registerLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  appHeader: {
    alignItems: "flex-start",
    marginBottom: spacing.xl,
  },
  appName: {
    fontSize: typography.xxxl,
    fontWeight: typography.bold,
    color: colors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topHeader: {
    position: "absolute",
    top: 120,
    left: spacing.xl,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  title: {
    fontSize: typography.xxxl,
    fontWeight: typography.bold,
    marginBottom: spacing.sm,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.md,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.lg,
    fontSize: typography.md,
    color: colors.textPrimary,
    backgroundColor: colors.backgroundSecondary,
  },
  button: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  buttonDisabled: {
    backgroundColor: colors.primaryLight,
  },
  buttonText: {
    color: colors.white,
    fontSize: typography.md,
    fontWeight: typography.bold,
  },
  registerText: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: typography.sm,
  },
  registerLink: {
    color: colors.primary,
    fontWeight: typography.bold,
  },
});

export default RegisterScreen;