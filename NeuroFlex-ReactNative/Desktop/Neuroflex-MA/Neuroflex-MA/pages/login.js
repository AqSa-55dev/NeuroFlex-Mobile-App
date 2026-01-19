// src/pages/Login.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";
import { useNavigation } from '@react-navigation/native';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotPasswordActive, setForgotPasswordActive] = useState(false);
  const navigation = useNavigation();

  const handleLogin = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("Logged in user UID:", user.uid);

      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();
        const userRole = userData.role;

        if (userRole === "therapist") {
          navigation.navigate("TherapistDashboard");
        } else if (userRole === "patient") {
          navigation.navigate("UserDashboard");
        } else {
          setError("User role not defined. Please contact support.");
          await auth.signOut();
        }
      } else {
        setError("User profile data not found in Firestore. Please contact support.");
        await auth.signOut();
      }

    } catch (err) {
      let errorMessage = "An error occurred during login.";
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        errorMessage = "Invalid email or password. Please try again.";
      } else if (err.code === "auth/invalid-email") {
        errorMessage = "Please enter a valid email address.";
      } else if (err.code === "auth/too-many-requests") {
        errorMessage = "Too many login attempts. Please try again later.";
      } else if (err.code === "auth/user-disabled") {
        errorMessage = "Your account has been disabled. Please contact support.";
      }
      setError(errorMessage);
      console.error("Login error:", err.code, err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setForgotPasswordActive(true);
    if (!email) {
      setError("Please enter your email to reset your password.");
      return;
    }

    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      setMessage("Password reset email sent! Check your inbox.");
      setError("");
    } catch (err) {
      let errorMessage = "Failed to send reset email. Please try again.";
      if (err.code === "auth/user-not-found") {
        errorMessage = "No user found with that email address.";
      } else if (err.code === "auth/invalid-email") {
        errorMessage = "Please enter a valid email address.";
      }
      setError(errorMessage);
      setMessage("");
      console.error("Password reset error:", err.code, err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitButtonText = forgotPasswordActive ? "Send Reset Email" : (loading ? "Logging In..." : "Log In");
  const submitButtonAction = forgotPasswordActive ? handleForgotPassword : handleLogin;

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Welcome Back!</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.success}>{message}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {!forgotPasswordActive && (
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        )}

        <TouchableOpacity style={styles.button} onPress={submitButtonAction} disabled={loading}>
          <Text style={styles.buttonText}>{submitButtonText}</Text>
        </TouchableOpacity>

        {!forgotPasswordActive && (
          <>
            <TouchableOpacity style={styles.socialButton}>
              <Text style={styles.socialText}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => { setForgotPasswordActive(true); setError(''); setMessage(''); }}>
              <Text style={styles.link}>Forgot Password?</Text>
            </TouchableOpacity>
          </>
        )}

        {forgotPasswordActive && (
          <TouchableOpacity onPress={() => { setForgotPasswordActive(false); setError(''); setMessage(''); setPassword(''); }}>
            <Text style={styles.link}>Back to Login</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.or}>Or</Text>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.signup}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#688580',
    padding: 20,
  },
  formContainer: {
    backgroundColor: '#466e6a',
    padding: 30,
    borderRadius: 12,
    width: '100%',
    maxWidth: 450,
    elevation: 8, // shadow
    alignItems: 'stretch',
  },
  title: {
    fontSize: 40,
    fontWeight: '700',
    textAlign: 'center',
    color: '#f0f8f5',
    marginBottom: 30,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  input: {
    width: '100%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 8,
    fontSize: 16,
    color: '#8ca5a2',
    backgroundColor: '#f0f8f5',
    marginBottom: 25,
  },
  button: {
    backgroundColor: '#bca071',
    
    padding: 12,
    width: '100%',
    alignItems: 'center',
    borderRadius: 30,
    elevation: 4,
    marginTop: 25,
  },
  buttonText: {
    color: '#f0f8f5',
    fontSize: 16,
    fontWeight: 'bold',
  },
  socialButton: {
    backgroundColor: '#d6b781',
    padding: 14,
    width: '100%',
    alignItems: 'center',
    borderRadius: 30,
    elevation: 4,
    marginTop: 10,
  },
  socialText: {
    color: '#f0f8f5',
    fontSize: 16,
  },
  link: {
    color: '#ccc',
    marginTop: 20,
    textAlign: 'center',
  },
  or: {
    textAlign: 'center',
    color: '#ccc',
    marginVertical: 25,
  },
  signup: {
    textAlign: 'center',
    color: '#bca071',
    fontWeight: 'bold',
    marginTop: 20,
  },
  error: {
    color: '#ff6b6b',
    textAlign: 'center',
    marginBottom: 10,
  },
  success: {
    color: '#a7c4a7',
    textAlign: 'center',
    marginBottom: 10,
  },
});

export default Login;