import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';

const Signup = () => {
  const [role, setRole] = useState('');
  const [patientName, setPatientName] = useState('');
  const [therapistName, setTherapistName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [license, setLicense] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Validation State
  const [errors, setErrors] = useState({});
  const navigation = useNavigation();

  const validateForm = () => {
    let newErrors = {};

    // Basic Fields
    if (!email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Invalid email format";
    
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6) newErrors.password = "Min 6 characters required";

    if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";

    // Role Specific
    if (role === 'patient' && !patientName) newErrors.name = "Name is required";
    
    if (role === 'therapist') {
      if (!therapistName) newErrors.name = "Name is required";
      if (!specialization) newErrors.specialization = "Specialization is required";
      if (!license) newErrors.license = "License is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!role) {
      Alert.alert('Error', 'Please select a role: Patient or Therapist.');
      return;
    }

    if (!validateForm()) return;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: role === 'patient' ? patientName : therapistName,
      });

      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, {
        role,
        name: role === 'patient' ? patientName : therapistName,
        email,
        phoneNumber,
        dateOfBirth,
        gender,
        address,
        ...(role === 'therapist' && { specialization, license }),
        createdAt: new Date(),
      });

      Alert.alert('Success', 'Account created successfully!', [
        { text: 'OK', onPress: () => navigation.navigate(role === 'therapist' ? 'TherapistDashboard' : 'UserDashboard') },
      ]);
    } catch (error) {
      Alert.alert('Signup Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      {!role && (
        <View style={styles.roleSelection}>
          <TouchableOpacity style={styles.roleButton} onPress={() => setRole('patient')}>
            <Text style={styles.roleButtonText}>Sign up as Patient</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.roleButton} onPress={() => setRole('therapist')}>
            <Text style={styles.roleButtonText}>Sign up as Therapist</Text>
          </TouchableOpacity>
        </View>
      )}

      {role && (
        <View>
          <TextInput
            style={[styles.input, errors.name && { borderColor: '#ff6b6b' }]}
            placeholder="Name"
            value={role === 'patient' ? patientName : therapistName}
            onChangeText={(text) => {
                role === 'patient' ? setPatientName(text) : setTherapistName(text);
                if (errors.name) setErrors({...errors, name: null});
            }}
          />
          <TextInput
            style={[styles.input, errors.email && { borderColor: '#ff6b6b' }]}
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors({...errors, email: null});
            }}
          />
          <TextInput
            style={[styles.input, errors.password && { borderColor: '#ff6b6b' }]}
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors({...errors, password: null});
            }}
          />
          <TextInput
            style={[styles.input, errors.confirmPassword && { borderColor: '#ff6b6b' }]}
            placeholder="Confirm Password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) setErrors({...errors, confirmPassword: null});
            }}
          />

          {role === 'therapist' && (
            <>
              <TextInput
                style={[styles.input, errors.specialization && { borderColor: '#ff6b6b' }]}
                placeholder="Specialization"
                value={specialization}
                onChangeText={(text) => {
                    setSpecialization(text);
                    if (errors.specialization) setErrors({...errors, specialization: null});
                }}
              />
              <TextInput
                style={[styles.input, errors.license && { borderColor: '#ff6b6b' }]}
                placeholder="License Number"
                value={license}
                onChangeText={(text) => {
                    setLicense(text);
                    if (errors.license) setErrors({...errors, license: null});
                }}
              />
            </>
          )}

          <TouchableOpacity style={styles.signupButton} onPress={handleSignup} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signupButtonText}>Sign Up</Text>}
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => {setRole(''); setErrors({});}}>
             <Text style={styles.loginLink}>Back to Role Selection</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

// Styles remain exactly as you provided
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#688580',
    justifyContent: 'center',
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
  roleSelection: {
    marginBottom: 25,
  },
  roleButton: {
    padding: 15,
    backgroundColor: '#bca071',
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  roleButtonText: {
    color: '#333',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    backgroundColor: '#f0f8f5',
    color: '#333',
    fontSize: 16,
  },
  signupButton: {
    padding: 15,
    backgroundColor: '#bca071',
    borderRadius: 30,
    alignItems: 'center',
    elevation: 4,
    marginTop: 25,
  },
  signupButtonText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 16,
  },
  loginLink: {
    textAlign: 'center',
    color: '#bca071',
    fontWeight: 'bold',
    marginTop: 20,
  },
});

export default Signup;