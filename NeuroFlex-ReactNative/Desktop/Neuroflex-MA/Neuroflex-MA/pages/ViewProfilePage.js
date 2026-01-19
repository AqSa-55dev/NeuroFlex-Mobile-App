// src/pages/ViewProfilePage.js
import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAuth } from 'firebase/auth'; // Import getAuth
import { doc, getFirestore, getDoc } from 'firebase/firestore'; // Import Firestore functions
import { Colors } from '../constants/theme';

import DefaultAvatar from '../assets/images/Check.jpg';

const ViewProfilePage = () => {
    const [userData, setUserData] = useState(null);
    const navigation = useNavigation();
    const auth = getAuth(); // Get the Firebase Auth instance

    useEffect(() => {
        const fetchUserData = async () => {
            const user = auth.currentUser; // Get the current authenticated user

            if (!user) {
                // Handle case where no user is logged in (e.g., redirect to login)
                console.log("No user logged in, cannot fetch profile.");
                setUserData({}); // Stop loading, show empty or error state
                return;
            }

            try {
                // Fetch additional user data from Firestore
                const userDocRef = doc(getFirestore(), 'users', user.uid);
                const docSnap = await getDoc(userDocRef);

                let data = {
                    personalInformation: {
                        fullName: user.displayName || 'N/A', // Prioritize Auth displayName
                        email: user.email || 'N/A', // Prioritize Auth email
                        profilePictureUrl: user.photoURL || DefaultAvatar, // Get photoURL from Firebase Auth
                        // Default joined date - consider storing this in Firestore upon user creation
                        joinedDate: 'N/A' // This needs to be fetched from Firestore or stored globally
                    }
                };

                if (docSnap.exists()) {
                    const firestoreData = docSnap.data();
                    data.personalInformation = {
                        ...data.personalInformation,
                        phoneNumber: firestoreData.phoneNumber || 'N/A',
                        dateOfBirth: firestoreData.dateOfBirth || 'N/A',
                        gender: firestoreData.gender || 'N/A',
                        country: firestoreData.country || 'N/A',
                        city: firestoreData.city || 'N/A',
                        address: firestoreData.address || 'N/A',
                        joinedDate: firestoreData.joinedDate || 'N/A' // Make sure you save joinedDate in Firestore on user creation
                    };
                }

                setUserData(data);
            } catch (error) {
                console.error('Error fetching user data for View Profile:', error);
                setUserData({});
            }
        };

        fetchUserData();
    }, [auth]); // Depend on auth to re-run if user changes (e.g., login/logout)

    if (!userData) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading patient details...</Text>
            </View>
        );
    }

    const personalInfo = userData.personalInformation || {};

    return (
        <ScrollView style={styles.container}>
            <View style={styles.profileHeader}>
                <Image
                    source={typeof personalInfo.profilePictureUrl === 'string' ? { uri: personalInfo.profilePictureUrl } : personalInfo.profilePictureUrl}
                    style={styles.profilePicture}
                />
                <Text style={styles.profileName}>{personalInfo.fullName || 'Patient Name'}</Text>
                <Text style={styles.memberSince}>Member Since: {personalInfo.joinedDate || 'N/A'}</Text>
                <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('ManageProfile')}>
                    <Text style={styles.editButtonText}>Edit Profile</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.title}>Patient Details</Text>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                <View style={styles.detailGrid}>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Full Name:</Text>
                        <Text style={styles.value}>{personalInfo.fullName || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Gender:</Text>
                        <Text style={styles.value}>{personalInfo.gender || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Date of Birth:</Text>
                        <Text style={styles.value}>{personalInfo.dateOfBirth || 'N/A'}</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Contact Details</Text>
                <View style={styles.detailGrid}>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Email:</Text>
                        <Text style={styles.value}>{personalInfo.email || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Phone Number:</Text>
                        <Text style={styles.value}>{personalInfo.phoneNumber || 'N/A'}</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Location Information</Text>
                <View style={styles.detailGrid}>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Country:</Text>
                        <Text style={styles.value}>{personalInfo.country || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>City:</Text>
                        <Text style={styles.value}>{personalInfo.city || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.label}>Address:</Text>
                        <Text style={styles.value}>{personalInfo.address || 'N/A'}</Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.background,
        padding: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.light.background,
    },
    loadingText: {
        fontSize: 18,
        color: Colors.light.text,
    },
    profileHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    profilePicture: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 10,
    },
    profileName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 5,
    },
    memberSince: {
        fontSize: 16,
        color: Colors.light.icon,
        marginBottom: 15,
    },
    editButton: {
        backgroundColor: Colors.light.tint,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
    },
    editButtonText: {
        color: '#fff',
        fontSize: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.light.text,
        textAlign: 'center',
        marginBottom: 20,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 10,
    },
    detailGrid: {
        marginBottom: 20,
    },
    detailItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 5,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    value: {
        fontSize: 16,
        color: Colors.light.icon,
    },
});

export default ViewProfilePage;
  