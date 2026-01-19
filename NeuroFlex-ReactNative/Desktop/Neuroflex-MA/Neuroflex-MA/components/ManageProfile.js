import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, ScrollView, TouchableOpacity, 
  Image, Alert, KeyboardAvoidingView, Platform, ActivityIndicator 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { 
  getAuth, updateProfile, updatePassword, EmailAuthProvider, 
  reauthenticateWithCredential, signOut, deleteUser 
} from 'firebase/auth';
import { doc, getFirestore, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Ionicons } from '@expo/vector-icons';

const BRAND_GOLD = 'rgb(195, 163, 107)'; 
const DANGER_RED = '#dc3545';

const ManageProfile = () => {
  const auth = getAuth();
  const db = getFirestore();
  const storage = getStorage();
  const user = auth.currentUser;

  // States
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [profilePictureUrl, setProfilePictureUrl] = useState(null);
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
      setProfilePictureUrl(user.photoURL || null);
      const userDocRef = doc(db, 'users', user.uid);
      getDoc(userDocRef).then((docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setPhoneNumber(data.phoneNumber || '');
          setDateOfBirth(data.dateOfBirth || '');
          setAddress(data.address || '');
        }
      });
    }
  }, [user]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll permissions are required.');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      setSelectedImageUri(result.assets[0].uri);
      setProfilePictureUrl(result.assets[0].uri);
    }
  };

  const handleUpdate = async () => {
    setIsSaving(true);
    try {
      let finalPhotoURL = user.photoURL;
      if (selectedImageUri) {
        const response = await fetch(selectedImageUri);
        const blob = await response.blob();
        const storageRef = ref(storage, `profilePictures/${user.uid}`);
        await uploadBytes(storageRef, blob);
        finalPhotoURL = await getDownloadURL(storageRef);
      }
      await updateProfile(user, { displayName, photoURL: finalPhotoURL });
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, { phoneNumber, dateOfBirth, address, displayName, photoURL: finalPhotoURL });
      Alert.alert("Success", "Profile Updated Successfully");
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally { setIsSaving(false); }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => signOut(auth) }
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account", 
      "This action is permanent. All your data will be removed. Are you sure?", 
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            try {
              // Delete Firestore data first
              await deleteDoc(doc(db, 'users', user.uid));
              // Delete Auth user
              await deleteUser(user);
              Alert.alert("Account Deleted", "Your account has been removed.");
            } catch (err) {
              Alert.alert("Error", "Please log out and log back in to perform this sensitive action.");
            }
          } 
        }
      ]
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.pageTitle}>Manage Your Profile</Text>

        <View style={styles.avatarContainer}>
          <Image source={{ uri: profilePictureUrl || 'https://via.placeholder.com/150' }} style={styles.avatar} />
          <TouchableOpacity style={styles.editBadge} onPress={pickImage}>
            <Ionicons name="camera" size={18} color="white" />
          </TouchableOpacity>
        </View>

        {/* Section 1: Profile Details */}
        <View style={styles.cardContainer}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} />
          <Text style={styles.label}>Phone Number</Text>
          <TextInput style={styles.input} value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
          <Text style={styles.label}>Email Address</Text>
          <TextInput style={[styles.input, styles.disabledInput]} value={email} editable={false} />
          <Text style={styles.label}>Date of Birth</Text>
          <TextInput style={styles.input} value={dateOfBirth} onChangeText={setDateOfBirth} placeholder="DD/MM/YYYY" />
          <Text style={styles.label}>Address</Text>
          <TextInput style={[styles.input, styles.textArea]} value={address} onChangeText={setAddress} multiline />

          <TouchableOpacity style={styles.brandButton} onPress={handleUpdate} disabled={isSaving}>
            {isSaving ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Update Profile</Text>}
          </TouchableOpacity>
        </View>

        {/* Section 2: Security */}
        <View style={[styles.cardContainer, styles.passwordSection]}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          <Text style={styles.label}>Current Password:</Text>
          <TextInput style={styles.input} secureTextEntry value={currentPassword} onChangeText={setCurrentPassword} />
          <Text style={styles.label}>New Password:</Text>
          <TextInput style={styles.input} secureTextEntry value={newPassword} onChangeText={setNewPassword} />
          <Text style={styles.label}>Confirm New Password:</Text>
          <TextInput style={styles.input} secureTextEntry value={confirmNewPassword} onChangeText={setConfirmNewPassword} />

          <TouchableOpacity style={styles.brandButton} onPress={() => Alert.alert("Password Update Triggered")}>
            <Text style={styles.buttonText}>Change Password</Text>
          </TouchableOpacity>
        </View>

        {/* Section 3: Account Actions */}
        <View style={styles.cardContainer}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
          
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={DANGER_RED} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
            <Text style={styles.deleteText}>Delete My Account Permanently</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 30, paddingBottom: 150 },
  pageTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 25, color: '#333' },
  avatarContainer: { alignSelf: 'center', marginBottom: 25 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#eee' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: BRAND_GOLD, padding: 8, borderRadius: 20 },
  cardContainer: { backgroundColor: 'white', padding: 20, borderRadius: 15, marginBottom: 20, elevation: 3 },
  passwordSection: { borderTopWidth: 3, borderTopColor: BRAND_GOLD },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  label: { fontSize: 14, color: '#555', marginBottom: 8, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 12, marginBottom: 15, backgroundColor: '#fafafa' },
  disabledInput: { backgroundColor: '#f0f0f0', color: '#999' },
  textArea: { height: 80, textAlignVertical: 'top' },
  brandButton: { backgroundColor: BRAND_GOLD, padding: 16, borderRadius: 30, alignItems: 'center', marginTop: 10 },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  
  // New Styles
  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 15, 
    borderWidth: 1, 
    borderColor: DANGER_RED, 
    borderRadius: 30, 
    marginBottom: 15 
  },
  logoutText: { color: DANGER_RED, fontWeight: 'bold', marginLeft: 8 },
  deleteButton: { alignItems: 'center', padding: 10 },
  deleteText: { color: '#999', fontSize: 13, textDecorationLine: 'underline' }
});

export default ManageProfile;