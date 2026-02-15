import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { auth } from './../firebaseConfig';
import { db } from './../firebaseConfig';
console.log('🔥 Firebase Auth:', auth);
console.log('🔥 Firebase Firestore:', db);

console.log('🔥 SIGNUP SCREEN LOADED 🔥');

export default function SignupScreen() {
  const router = useRouter();
  const auth = getAuth();
  const db = getFirestore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔥 FORCE LOGOUT WHEN SIGNUP LOADS
  useEffect(() => {
    signOut(auth).catch(() => {});
  }, []);

  const rules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[@$!%*?&]/.test(password),
  };

  const strengthCount = Object.values(rules).filter(Boolean).length;

  const handleSignup = async () => {
    console.log('🟢 SIGNUP BUTTON PRESSED');

    if (!email || !password || !role) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (strengthCount < 5) {
      Alert.alert('Error', 'Password is too weak');
      return;
    }

    setLoading(true);

    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, 'users', res.user.uid), {
        uid: res.user.uid,
        email,
        role,
        createdAt: new Date(),
      });

      Alert.alert('Success', 'Account created successfully 🎉', [
        {
          text: 'Go to Login',
          onPress: async () => {
            await signOut(auth);
            router.replace('login');
          },          
        },
      ]);
    } catch (e) {
      Alert.alert('Signup Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      {!role && (
        <>
          <TouchableOpacity style={styles.roleBtn} onPress={() => setRole('patient')}>
            <Text style={styles.roleText}>Sign up as Patient</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.roleBtn} onPress={() => setRole('therapist')}>
            <Text style={styles.roleText}>Sign up as Therapist</Text>
          </TouchableOpacity>
        </>
      )}

      {role && (
        <>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            autoCapitalize="none"
            onChangeText={setEmail}
          />

          <View style={styles.passwordBox}>
            <TextInput
              style={{ flex: 1 }}
              placeholder="Password"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={22} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.btn}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.btnText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 26, textAlign: 'center', marginBottom: 20 },
  roleBtn: { padding: 15, backgroundColor: '#ccc', marginBottom: 10 },
  roleText: { textAlign: 'center' },
  input: { backgroundColor: '#fff', padding: 12, marginBottom: 10 },
  passwordBox: { flexDirection: 'row', padding: 12, backgroundColor: '#fff' },
  btn: { padding: 15, backgroundColor: '#bca071', marginTop: 20 },
  btnText: { textAlign: 'center', fontWeight: 'bold' },
});
