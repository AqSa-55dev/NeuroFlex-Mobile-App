// TherapistManageProfile.js - React Native Version
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Switch,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';

const TherapistManageProfile = () => {
  const [profileData, setProfileData] = useState({
    profilePhoto: null,
    profilePhotoUrl: '',
    fullName: '',
    professionalTitle: '',
    designation: '',
    gender: '',
    qualification: [],
    specializations: [],
    yearsExperience: '',
    sessionDuration: '',
    availabilitySchedule: [
      { day: 'Monday', available: false, startTime: '', endTime: '' },
      { day: 'Tuesday', available: false, startTime: '', endTime: '' },
      { day: 'Wednesday', available: false, startTime: '', endTime: '' },
      { day: 'Thursday', available: false, startTime: '', endTime: '' },
      { day: 'Friday', available: false, startTime: '', endTime: '' },
      { day: 'Saturday', available: false, startTime: '', endTime: '' },
      { day: 'Sunday', available: false, startTime: '', endTime: '' },
    ],
    clinicalLocation: {
      address: '', city: '', state: '', zipCode: '', country: '',
    },
    bio: '',
    isPublic: false,
    approaches: [],
    insuranceAccepted: [],
    legalFullName: '',
    dateOfBirth: '',
    personalPhoneNumber: '',
    personalEmail: '',
    residentialAddress: {
      address: '', city: '', state: '', zipCode: '', country: '',
    },
    licenseDetails: {
      licenseType: '', licenseNumber: '', issuingAuthority: '', expirationDate: '',
    },
    licenseDocuments: [],
    licenseDocumentsUrls: [],
    emergencyContact: {
      name: '', phoneNumber: '',
    },
    role: 'therapist',
    createdAt: null,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [fetchError, setFetchError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(null);
  const [showTimePicker, setShowTimePicker] = useState(null);
  const [tempDate, setTempDate] = useState(new Date());

  // Options
  const professionalTitleOptions = ['Dr.', 'Mr.', 'Ms.', 'Mx.', 'Prof.'];
  const designationOptions = [
    'Licensed Clinical Psychologist',
    'Licensed Clinical Social Worker',
    'Licensed Marriage and Family Therapist',
    'Licensed Professional Counselor',
    'Certified Addiction Counselor',
    'Psychiatrist',
    'Other'
  ];
  const genderOptions = ['Prefer not to say', 'Male', 'Female', 'Non-binary'];
  const qualificationOptions = [
    'Ph.D. in Clinical Psychology',
    'Psy.D.',
    'M.D. (Psychiatry)',
    'MSW (Master of Social Work)',
    'M.A. in Counseling',
    'LPC (Licensed Professional Counselor)',
    'LMFT (Licensed Marriage and Family Therapist)',
    'LCSW (Licensed Clinical Social Worker)',
    'CAC (Certified Addiction Counselor)'
  ];
  const specializationOptions = [
    'Anxiety Disorders',
    'Depression',
    'Trauma & PTSD',
    'Couples Counseling',
    'Grief & Loss',
    'Stress Management',
    'ADHD',
    'OCD',
    'Eating Disorders',
    'LGBTQ+ Affirmative Therapy',
    'Family Therapy',
    'Child & Adolescent Therapy',
    'Addiction Recovery',
    'Anger Management'
  ];
  const approachOptions = [
    'Cognitive Behavioral Therapy (CBT)',
    'Dialectical Behavior Therapy (DBT)',
    'Psychodynamic Therapy',
    'Humanistic Therapy',
    'Eye Movement Desensitization and Reprocessing (EMDR)',
    'Family Systems Therapy',
    'Solution-Focused Brief Therapy (SFBT)',
    'Mindfulness-Based Cognitive Therapy (MBCT)'
  ];
  const insuranceOptions = [
    'Aetna',
    'Blue Cross Blue Shield',
    'Cigna',
    'UnitedHealthcare',
    'Optum',
    'Out-of-Network',
    'Self-Pay Only'
  ];
  const sessionDurationOptions = [
    '30 minutes',
    '45 minutes',
    '50 minutes',
    '60 minutes',
    '75 minutes',
    '90 minutes'
  ];
  const licenseTypes = [
    'Psychologist License',
    'LCSW License',
    'LMFT License',
    'LPC License',
    'Psychiatrist License',
    'Addiction Counselor License',
    'Other'
  ];
  const countries = [
    'USA',
    'Canada',
    'UK',
    'Australia',
    'Pakistan',
    'India',
    'Germany',
    'France',
    'Other'
  ];
  const usStates = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  const getInitials = useCallback((fullName) => {
    if (!fullName) return '';
    const names = fullName.split(' ').filter(n => n);
    if (names.length === 0) return '';
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  }, []);

  // Fetch profile data on mount
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUserId(user.uid);
        setLoading(true);
        setFetchError(null);
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfileData(prev => ({
              ...prev,
              ...data,
              qualification: data.qualification || [],
              specializations: data.specializations || [],
              approaches: data.approaches || [],
              insuranceAccepted: data.insuranceAccepted || [],
              availabilitySchedule: data.availabilitySchedule || prev.availabilitySchedule,
              clinicalLocation: data.clinicalLocation || prev.clinicalLocation,
              residentialAddress: data.residentialAddress || prev.residentialAddress,
              licenseDetails: data.licenseDetails || prev.licenseDetails,
              licenseDocumentsUrls: data.licenseDocumentsUrls || [],
              profilePhotoUrl: data.profilePhotoUrl || '',
              isPublic: data.isPublic || false,
              role: data.role || 'therapist',
              dateOfBirth: data.dateOfBirth || '',
            }));
          }
        } catch (err) {
          console.error("Error fetching therapist profile:", err);
          setFetchError("Failed to load profile: " + err.message);
        } finally {
          setLoading(false);
        }
      } else {
        setCurrentUserId(null);
        setLoading(false);
        setFetchError("Please log in to manage your profile.");
      }
    });
    return () => unsubscribeAuth();
  }, []);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Camera roll permission is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileData(prev => ({
        ...prev,
        profilePhoto: result.assets[0],
        profilePhotoUrl: result.assets[0].uri,
      }));
    }
  };

  const pickDocuments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'application/msword', 
               'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        multiple: true,
      });

      if (result.type === 'success') {
        setProfileData(prev => ({
          ...prev,
          licenseDocuments: [...prev.licenseDocuments, result],
        }));
        Alert.alert('Success', 'Document(s) selected successfully');
      }
    } catch (err) {
      console.error('Error picking documents:', err);
      Alert.alert('Error', 'Failed to select documents');
    }
  };

  const handleChange = (name, value) => {
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProfileData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else if (name.startsWith('availabilitySchedule')) {
      const [_, indexStr, field] = name.split('.');
      const index = parseInt(indexStr);
      const newSchedule = [...profileData.availabilitySchedule];
      newSchedule[index][field] = value;
      setProfileData(prev => ({ ...prev, availabilitySchedule: newSchedule }));
    } else {
      setProfileData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleDateChange = (event, selectedDate, fieldName) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(null);
    }
    
    if (event.type === 'dismissed') {
      setShowDatePicker(null);
      return;
    }

    if (selectedDate) {
      const dateString = selectedDate.toISOString().split('T')[0];
      if (fieldName.includes('.')) {
        const [parent, child] = fieldName.split('.');
        setProfileData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: dateString,
          },
        }));
      } else {
        setProfileData(prev => ({ ...prev, [fieldName]: dateString }));
      }
      
      if (Platform.OS === 'ios') {
        setTempDate(selectedDate);
      }
    }
  };

  const handleTimeChange = (event, selectedTime, dayIndex, field) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(null);
    }

    if (event.type === 'dismissed') {
      setShowTimePicker(null);
      return;
    }

    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      
      const newSchedule = [...profileData.availabilitySchedule];
      newSchedule[dayIndex][field] = timeString;
      setProfileData(prev => ({ ...prev, availabilitySchedule: newSchedule }));
    }
  };

  const toggleDayAvailability = (index) => {
    const newSchedule = [...profileData.availabilitySchedule];
    newSchedule[index].available = !newSchedule[index].available;
    if (!newSchedule[index].available) {
      newSchedule[index].startTime = '';
      newSchedule[index].endTime = '';
    }
    setProfileData(prev => ({ ...prev, availabilitySchedule: newSchedule }));
  };

  const validateForm = () => {
    let newErrors = {};
    let isValid = true;

    if (!profileData.fullName.trim()) {
      newErrors.fullName = 'Professional name is required';
      isValid = false;
    }
    if (!profileData.designation) {
      newErrors.designation = 'Designation is required';
      isValid = false;
    }
    if (!profileData.legalFullName.trim()) {
      newErrors.legalFullName = 'Legal full name is required';
      isValid = false;
    }
    if (!profileData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!profileData.personalEmail || !emailRegex.test(profileData.personalEmail)) {
      newErrors.personalEmail = 'A valid personal email is required';
      isValid = false;
    }

    const phoneRegex = /^\+?[0-9]{7,15}$/;
    if (!profileData.personalPhoneNumber || !phoneRegex.test(profileData.personalPhoneNumber)) {
      newErrors.personalPhoneNumber = 'A valid personal phone number is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleFileUpload = async (file, path) => {
    if (!file) return null;
    try {
      const response = await fetch(file.uri);
      const blob = await response.blob();
      const fileRef = ref(storage, path);
      await uploadBytes(fileRef, blob);
      return await getDownloadURL(fileRef);
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly');
      return;
    }

    if (!currentUserId) {
      Alert.alert('Error', 'You must be logged in to save your profile.');
      return;
    }

    setSaving(true);
    setSaveSuccess(false);

    try {
      let updatedProfileData = { ...profileData };

      // Handle profile photo upload
      if (profileData.profilePhoto && profileData.profilePhoto.uri) {
        const photoPath = `therapist_photos/${currentUserId}/${Date.now()}.jpg`;
        updatedProfileData.profilePhotoUrl = await handleFileUpload(profileData.profilePhoto, photoPath);
      }

      // Handle license documents upload
      const newLicenseDocumentUrls = [];
      for (const file of profileData.licenseDocuments) {
        if (file.uri) {
          const docPath = `therapist_license_docs/${currentUserId}/${file.name || Date.now()}`;
          const url = await handleFileUpload(file, docPath);
          if (url) newLicenseDocumentUrls.push(url);
        }
      }
      updatedProfileData.licenseDocumentsUrls = [
        ...(profileData.licenseDocumentsUrls || []),
        ...newLicenseDocumentUrls.filter(Boolean)
      ];

      // Prepare data for Firestore
      const dataToSave = {
        ...updatedProfileData,
        yearsExperience: parseInt(updatedProfileData.yearsExperience) || 0,
        isPublic: true,
        role: 'therapist',
      };

      // Remove File objects from data
      delete dataToSave.profilePhoto;
      delete dataToSave.licenseDocuments;

      const docRef = doc(db, 'users', currentUserId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists() || !docSnap.data().createdAt) {
        dataToSave.createdAt = serverTimestamp();
      } else {
        dataToSave.createdAt = docSnap.data().createdAt;
      }

      await setDoc(docRef, dataToSave, { merge: true });

      setSaveSuccess(true);
      Alert.alert('Success', 'Profile saved successfully! 🎉');
      setTimeout(() => setSaveSuccess(false), 5000);

    } catch (err) {
      console.error('Error saving profile:', err);
      Alert.alert('Error', `Failed to save profile: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => signOut(auth) }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#194b45" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (fetchError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{fetchError}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        persistentScrollbar={true}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Manage My Profile</Text>
          <Text style={styles.description}>
            Update your public-facing information and personal details.
          </Text>

          {saveSuccess && (
            <View style={styles.successMessage}>
              <Text style={styles.successText}>Profile saved successfully! 🎉</Text>
            </View>
          )}

          {/* Public Profile Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Public Profile Information</Text>
            <Text style={styles.sectionDescription}>
              This information will be visible to patients.
            </Text>

            {/* Profile Photo */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Profile Photo:</Text>
              <View style={styles.avatarContainer}>
                {profileData.profilePhotoUrl ? (
                  <Image 
                    source={{ uri: profileData.profilePhotoUrl }} 
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarPlaceholderText}>
                      {getInitials(profileData.fullName) || 'N/A'}
                    </Text>
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                <Text style={styles.uploadButtonText}>Upload New Photo</Text>
              </TouchableOpacity>
            </View>

            {/* Full Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Full Name (Professional): *</Text>
              <TextInput
                style={[styles.input, errors.fullName && styles.inputError]}
                value={profileData.fullName}
                onChangeText={(text) => handleChange('fullName', text)}
                placeholder="Enter your professional name"
                placeholderTextColor="#999"
              />
              {errors.fullName && (
                <Text style={styles.errorText}>{errors.fullName}</Text>
              )}
            </View>

            {/* Professional Title */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Professional Title:</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.professionalTitle}
                  onValueChange={(value) => handleChange('professionalTitle', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Title" value="" />
                  {professionalTitleOptions.map(option => (
                    <Picker.Item key={option} label={option} value={option} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Designation */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Designation: *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.designation}
                  onValueChange={(value) => handleChange('designation', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Designation" value="" />
                  {designationOptions.map(option => (
                    <Picker.Item key={option} label={option} value={option} />
                  ))}
                </Picker>
              </View>
              {errors.designation && (
                <Text style={styles.errorText}>{errors.designation}</Text>
              )}
            </View>

            {/* Gender */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Gender:</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.gender}
                  onValueChange={(value) => handleChange('gender', value)}
                  style={styles.picker}
                >
                  {genderOptions.map(option => (
                    <Picker.Item key={option} label={option} value={option} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Years of Experience */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Years of Experience: *</Text>
              <TextInput
                style={styles.input}
                value={profileData.yearsExperience}
                onChangeText={(text) => handleChange('yearsExperience', text)}
                placeholder="Enter years of experience"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            {/* Session Duration */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Session Duration:</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.sessionDuration}
                  onValueChange={(value) => handleChange('sessionDuration', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Duration" value="" />
                  {sessionDurationOptions.map(option => (
                    <Picker.Item key={option} label={option} value={option} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Availability Schedule */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>General Availability:</Text>
              <Text style={styles.smallText}>
                Check the days you are generally available
              </Text>
              {profileData.availabilitySchedule.map((daySchedule, index) => (
                <View key={daySchedule.day} style={styles.availabilityDay}>
                  <TouchableOpacity
                    style={styles.checkboxContainer}
                    onPress={() => toggleDayAvailability(index)}
                  >
                    <View style={[
                      styles.checkbox,
                      daySchedule.available && styles.checkboxChecked
                    ]}>
                      {daySchedule.available && <Text style={styles.checkmark}>✓</Text>}
                    </View>
                    <Text style={styles.checkboxLabel}>{daySchedule.day}</Text>
                  </TouchableOpacity>

                  {daySchedule.available && (
                    <View style={styles.timeInputs}>
                      <TouchableOpacity
                        style={styles.timeButton}
                        onPress={() => setShowTimePicker({ index, field: 'startTime' })}
                      >
                        <Text style={styles.timeButtonText}>
                          {daySchedule.startTime || 'Start Time'}
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.timeToText}>to</Text>
                      <TouchableOpacity
                        style={styles.timeButton}
                        onPress={() => setShowTimePicker({ index, field: 'endTime' })}
                      >
                        <Text style={styles.timeButtonText}>
                          {daySchedule.endTime || 'End Time'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </View>

            {/* Clinical Location */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Clinical Location Address:</Text>
              <TextInput
                style={styles.input}
                value={profileData.clinicalLocation.address}
                onChangeText={(text) => handleChange('clinicalLocation.address', text)}
                placeholder="Street address"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>City:</Text>
              <TextInput
                style={styles.input}
                value={profileData.clinicalLocation.city}
                onChangeText={(text) => handleChange('clinicalLocation.city', text)}
                placeholder="City"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>State/Province:</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.clinicalLocation.state}
                  onValueChange={(value) => handleChange('clinicalLocation.state', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select State" value="" />
                  {profileData.clinicalLocation.country === 'USA' && 
                    usStates.map(state => (
                      <Picker.Item key={state} label={state} value={state} />
                    ))
                  }
                </Picker>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Zip Code:</Text>
              <TextInput
                style={styles.input}
                value={profileData.clinicalLocation.zipCode}
                onChangeText={(text) => handleChange('clinicalLocation.zipCode', text)}
                placeholder="Zip code"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Country:</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.clinicalLocation.country}
                  onValueChange={(value) => handleChange('clinicalLocation.country', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Country" value="" />
                  {countries.map(country => (
                    <Picker.Item key={country} label={country} value={country} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Bio */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>About Me (Bio):</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={profileData.bio}
                onChangeText={(text) => handleChange('bio', text)}
                placeholder="Tell patients about yourself..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={5}
                maxLength={500}
              />
              <Text style={styles.smallText}>{profileData.bio.length}/500 characters</Text>
            </View>

            {/* Make Profile Public */}
            <View style={styles.switchContainer}>
              <Text style={styles.checkboxLabel}>
                Make my profile public (visible in 'Find a Therapist')
              </Text>
              <Switch
                value={profileData.isPublic}
                onValueChange={(value) => handleChange('isPublic', value)}
                trackColor={{ false: '#ccc', true: '#b1cbc7' }}
                thumbColor={profileData.isPublic ? '#194b45' : '#f4f3f4'}
              />
            </View>
          </View>

          {/* Private Information Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Private & Verification Information</Text>
            <Text style={styles.sectionDescription}>
              This information is for verification only, not publicly displayed.
            </Text>

            {/* Legal Full Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Legal Full Name: *</Text>
              <TextInput
                style={[styles.input, errors.legalFullName && styles.inputError]}
                value={profileData.legalFullName}
                onChangeText={(text) => handleChange('legalFullName', text)}
                placeholder="Enter your legal full name"
                placeholderTextColor="#999"
              />
              {errors.legalFullName && (
                <Text style={styles.errorText}>{errors.legalFullName}</Text>
              )}
            </View>

            {/* Date of Birth */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Date of Birth: *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker('dateOfBirth')}
              >
                <Text style={styles.dateButtonText}>
                  {profileData.dateOfBirth || 'Select Date of Birth'}
                </Text>
              </TouchableOpacity>
              {errors.dateOfBirth && (
                <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
              )}
            </View>

            {/* Personal Phone */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Personal Phone Number: *</Text>
              <TextInput
                style={[styles.input, errors.personalPhoneNumber && styles.inputError]}
                value={profileData.personalPhoneNumber}
                onChangeText={(text) => handleChange('personalPhoneNumber', text)}
                placeholder="+1234567890"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
              />
              {errors.personalPhoneNumber && (
                <Text style={styles.errorText}>{errors.personalPhoneNumber}</Text>
              )}
            </View>

            {/* Personal Email */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Personal Email: *</Text>
              <TextInput
                style={[styles.input, errors.personalEmail && styles.inputError]}
                value={profileData.personalEmail}
                onChangeText={(text) => handleChange('personalEmail', text)}
                placeholder="email@example.com"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {errors.personalEmail && (
                <Text style={styles.errorText}>{errors.personalEmail}</Text>
              )}
            </View>

            {/* Residential Address */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Residential Address: *</Text>
              <TextInput
                style={styles.input}
                value={profileData.residentialAddress.address}
                onChangeText={(text) => handleChange('residentialAddress.address', text)}
                placeholder="Street address"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>City: *</Text>
              <TextInput
                style={styles.input}
                value={profileData.residentialAddress.city}
                onChangeText={(text) => handleChange('residentialAddress.city', text)}
                placeholder="City"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>State/Province: *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.residentialAddress.state}
                  onValueChange={(value) => handleChange('residentialAddress.state', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select State" value="" />
                  {profileData.residentialAddress.country === 'USA' && 
                    usStates.map(state => (
                      <Picker.Item key={state} label={state} value={state} />
                    ))
                  }
                </Picker>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Zip Code: *</Text>
              <TextInput
                style={styles.input}
                value={profileData.residentialAddress.zipCode}
                onChangeText={(text) => handleChange('residentialAddress.zipCode', text)}
                placeholder="Zip code"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Country: *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.residentialAddress.country}
                  onValueChange={(value) => handleChange('residentialAddress.country', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Country" value="" />
                  {countries.map(country => (
                    <Picker.Item key={country} label={country} value={country} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* License Type */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>License Type: *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={profileData.licenseDetails.licenseType}
                  onValueChange={(value) => handleChange('licenseDetails.licenseType', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select License Type" value="" />
                  {licenseTypes.map(type => (
                    <Picker.Item key={type} label={type} value={type} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* License Number */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>License Number: *</Text>
              <TextInput
                style={styles.input}
                value={profileData.licenseDetails.licenseNumber}
                onChangeText={(text) => handleChange('licenseDetails.licenseNumber', text)}
                placeholder="License number"
                placeholderTextColor="#999"
              />
            </View>

            {/* Issuing Authority */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Issuing Authority: *</Text>
              <TextInput
                style={styles.input}
                value={profileData.licenseDetails.issuingAuthority}
                onChangeText={(text) => handleChange('licenseDetails.issuingAuthority', text)}
                placeholder="Issuing authority"
                placeholderTextColor="#999"
              />
            </View>

            {/* License Expiration Date */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>License Expiration Date: *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker('licenseDetails.expirationDate')}
              >
                <Text style={styles.dateButtonText}>
                  {profileData.licenseDetails.expirationDate || 'Select Expiration Date'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* License Documents */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Upload License Document(s):</Text>
              <TouchableOpacity style={styles.uploadButton} onPress={pickDocuments}>
                <Text style={styles.uploadButtonText}>Select Documents</Text>
              </TouchableOpacity>
              <Text style={styles.smallText}>
                Max file size: 5MB. Accepted formats: PDF, DOCX, JPG, PNG.
              </Text>
              {profileData.licenseDocuments.length > 0 && (
                <Text style={styles.smallText}>
                  {profileData.licenseDocuments.length} document(s) selected
                </Text>
              )}
              {profileData.licenseDocumentsUrls.length > 0 && (
                <View style={styles.uploadedDocs}>
                  <Text style={styles.smallText}>Previously Uploaded:</Text>
                  {profileData.licenseDocumentsUrls.map((url, index) => (
                    <Text key={index} style={styles.docLink}>Document {index + 1}</Text>
                  ))}
                </View>
              )}
            </View>

            {/* Emergency Contact */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Emergency Contact Name:</Text>
              <TextInput
                style={styles.input}
                value={profileData.emergencyContact.name}
                onChangeText={(text) => handleChange('emergencyContact.name', text)}
                placeholder="Contact name"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Emergency Contact Phone:</Text>
              <TextInput
                style={styles.input}
                value={profileData.emergencyContact.phoneNumber}
                onChangeText={(text) => handleChange('emergencyContact.phoneNumber', text)}
                placeholder="+1234567890"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSubmit}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save Profile</Text>
            )}
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, date) => handleDateChange(event, date, showDatePicker)}
          maximumDate={showDatePicker === 'dateOfBirth' ? new Date() : undefined}
          minimumDate={showDatePicker === 'licenseDetails.expirationDate' ? new Date() : undefined}
        />
      )}

      {/* Time Picker Modal */}
      {showTimePicker && (
        <DateTimePicker
          value={new Date()}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, time) => 
            handleTimeChange(event, time, showTimePicker.index, showTimePicker.field)
          }
        />
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b1cbc7',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#b1cbc7',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#194b45',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#b1cbc7',
    padding: 20,
  },
  card: {
    backgroundColor: '#f8fcfb',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#194b45',
    textAlign: 'center',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 24,
  },
  successMessage: {
    backgroundColor: '#d4edda',
    borderWidth: 1,
    borderColor: '#badbcc',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  successText: {
    color: '#155724',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
  section: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 15,
    padding: 25,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#33776b',
    marginBottom: 5,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  inputError: {
    borderColor: '#dc3545',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  smallText: {
    fontSize: 12,
    color: '#777',
    marginTop: 5,
  },
  errorText: {
    fontSize: 13,
    color: '#721c24',
    marginTop: 5,
  },
  avatarContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#b1cbc7',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#b1cbc7',
  },
  avatarPlaceholderText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#555',
  },
  uploadButton: {
    backgroundColor: '#c3a36b',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#194b45',
    borderColor: '#194b45',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#333',
    flex: 1,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  availabilityDay: {
    marginBottom: 15,
    padding: 12,
    backgroundColor: '#f5fcfb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e6f0ee',
  },
  timeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  timeButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  timeButtonText: {
    fontSize: 15,
    color: '#333',
  },
  timeToText: {
    fontSize: 14,
    color: '#666',
  },
  dateButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  dateButtonText: {
    fontSize: 15,
    color: '#333',
  },
  uploadedDocs: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#f0f8f7',
    borderRadius: 8,
  },
  docLink: {
    fontSize: 13,
    color: '#33776b',
    marginVertical: 2,
  },
  saveButton: {
    backgroundColor: '#c3a36b',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 5,
  },
  saveButtonDisabled: {
    backgroundColor: '#cccccc',
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 5,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TherapistManageProfile;