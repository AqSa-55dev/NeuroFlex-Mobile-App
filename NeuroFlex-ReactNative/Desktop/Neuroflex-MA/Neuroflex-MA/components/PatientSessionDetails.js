import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, Image, ActivityIndicator, 
  Dimensions, SafeAreaView, TouchableOpacity, Alert 
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebaseConfig'; 
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- THEME COLORS ---
const BRAND_GOLD = 'rgb(195, 163, 107)';
const DARK_GREEN = '#194b45';
const BG_TEAL = '#b1cbc7';

const PatientSessionDetails = () => {
    const route = useRoute();
    const navigation = useNavigation();
    
    // Safety check: Get patientId from navigation params
    const patientId = route.params?.patientId;

    const [patientData, setPatientData] = useState(null);
    const [assessments, setAssessments] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        // If no patientId is passed, stop immediately to avoid white screen
        if (!patientId) {
            setLoading(false);
            return;
        }

        try {
            // 1. Fetch Patient Document
            const userSnap = await getDoc(doc(db, 'users', patientId));
            if (userSnap.exists()) {
                const data = userSnap.data();
                // DYNAMIC NAME RESOLUTION
                const resolvedName = data.fullName || data.name || "Patient";
                setPatientData({ ...data, displayName: resolvedName });
            }

            // 2. Fetch Assessments
            const aSnap = await getDocs(query(
                collection(db, 'users', patientId, 'assessments'), 
                orderBy('createdAt', 'desc')
            ));
            setAssessments(aSnap.docs.map(d => ({ id: d.id, ...d.data() })));

            // 3. Fetch Session History (Bookings)
            const bSnap = await getDocs(query(
                collection(db, 'bookings'), 
                where('patientId', '==', patientId),
                where('therapistId', '==', auth.currentUser?.uid)
            ));
            setBookings(bSnap.docs.map(d => ({ id: d.id, ...d.data() })));

        } catch (err) {
            console.error("Error loading patient details:", err);
        } finally {
            setLoading(false);
        }
    }, [patientId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={DARK_GREEN} />
            </View>
        );
    }

    if (!patientId) {
        return (
            <View style={styles.center}>
                <Text>Error: Patient ID not found.</Text>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={{color: BRAND_GOLD, marginTop: 10}}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerBar}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={DARK_GREEN} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Patient Profile</Text>
                <View style={{width: 24}} /> 
            </View>

            <ScrollView contentContainerStyle={styles.scrollPadding}>
                {/* Profile Header */}
                <View style={styles.profileCard}>
                    <View style={styles.avatarCircle}>
                        {patientData?.profilePhotoUrl ? (
                            <Image source={{ uri: patientData.profilePhotoUrl }} style={styles.avatarImg} />
                        ) : (
                            <Text style={styles.avatarLetter}>{patientData?.displayName?.charAt(0)}</Text>
                        )}
                    </View>
                    <Text style={styles.nameText}>{patientData?.displayName}</Text>
                    <Text style={styles.emailText}>{patientData?.email || 'No email provided'}</Text>
                </View>

                {/* Section: Assessment Results */}
                <Text style={styles.sectionLabel}>Recent Assessments</Text>
                {assessments.length > 0 ? assessments.map(item => (
                    <View key={item.id} style={styles.infoCard}>
                        <Text style={styles.cardMain}>{item.primaryConcern || 'General Checkup'}</Text>
                        <Text style={styles.cardSub}>Level: {item.performanceLevel}</Text>
                    </View>
                )) : <Text style={styles.emptyMsg}>No assessment data found.</Text>}

                {/* Section: Session History */}
                <Text style={styles.sectionLabel}>Session History</Text>
                {bookings.length > 0 ? bookings.map(b => (
                    <View key={b.id} style={styles.infoCard}>
                        <Text style={styles.cardMain}>{b.slotDate}</Text>
                        <Text style={styles.cardSub}>{b.reasonForBooking}</Text>
                    </View>
                )) : <Text style={styles.emptyMsg}>No previous sessions.</Text>}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: BG_TEAL },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerBar: { 
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
        padding: 20, backgroundColor: 'white' 
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: DARK_GREEN },
    scrollPadding: { padding: 20 },
    profileCard: { 
        backgroundColor: 'white', borderRadius: 20, padding: 20, 
        alignItems: 'center', marginBottom: 25, elevation: 3 
    },
    avatarCircle: { 
        width: 80, height: 80, borderRadius: 40, backgroundColor: BRAND_GOLD, 
        justifyContent: 'center', alignItems: 'center', marginBottom: 10 
    },
    avatarImg: { width: 80, height: 80, borderRadius: 40 },
    avatarLetter: { fontSize: 32, color: 'white', fontWeight: 'bold' },
    nameText: { fontSize: 22, fontWeight: 'bold', color: DARK_GREEN },
    emailText: { color: '#666', marginTop: 4 },
    sectionLabel: { fontSize: 16, fontWeight: 'bold', color: DARK_GREEN, marginBottom: 10, marginTop: 10 },
    infoCard: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10 },
    cardMain: { fontWeight: 'bold', color: '#333' },
    cardSub: { color: '#666', marginTop: 4, fontSize: 13 },
    emptyMsg: { color: '#888', fontStyle: 'italic', marginBottom: 20 }
});

export default PatientSessionDetails;