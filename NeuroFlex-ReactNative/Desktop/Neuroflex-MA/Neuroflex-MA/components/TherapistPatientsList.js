import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, 
  Image, Alert, ActivityIndicator, Modal, Dimensions, Platform 
} from 'react-native';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, collection, query, where, getDocs, 
  doc, updateDoc, getDoc 
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- THEME COLORS ---
const BRAND_GOLD = 'rgb(195, 163, 107)';
const DARK_GREEN = '#194b45';
const BG_TEAL = '#b1cbc7';
const CARD_BG = '#f8fcfb';
const DANGER_RED = '#dc3545';

const TherapistPatientsList = ({ navigation }) => {
  const auth = getAuth();
  const db = getFirestore();
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // all, pending, accepted, completed

  // Modal States
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const formatTime = (time24) => {
    if (!time24) return 'N/A';
    const [hour, minute] = time24.split(':');
    const h = parseInt(hour);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 || 12;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const fetchBookings = useCallback(async (uid) => {
    setLoading(true);
    try {
      const q = query(collection(db, 'bookings'), where('therapistId', '==', uid));
      const snap = await getDocs(q);
      
      const fetched = await Promise.all(snap.docs.map(async (d) => {
        const data = d.data();
        const pDoc = await getDoc(doc(db, 'users', data.patientId));
        return {
          id: d.id,
          ...data,
          patientDetails: pDoc.exists() ? pDoc.data() : data
        };
      }));

      const statusOrder = { 'pending': 1, 'accepted': 2, 'completed': 3, 'rejected': 4, 'cancelled': 5 };
      fetched.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
      
      setBookings(fetched);
    } catch (err) {
      Alert.alert("Error", "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) fetchBookings(user.uid);
  }, [auth, fetchBookings]);

  // --- Search & Filter Logic ---
  const filteredBookings = useMemo(() => {
    return bookings.filter(item => {
      const nameMatch = (item.patientDetails.fullName || item.patientName || '').toLowerCase().includes(searchQuery.toLowerCase());
      const statusMatch = activeFilter === 'all' || item.status === activeFilter;
      return nameMatch && statusMatch;
    });
  }, [bookings, searchQuery, activeFilter]);

  const updateStatus = (bookingId, newStatus) => {
    Alert.alert(
      "Confirm Action",
      `Mark this session as ${newStatus}?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Confirm", onPress: async () => {
            try {
              const bRef = doc(db, 'bookings', bookingId);
              await updateDoc(bRef, { status: newStatus });
              setActiveFilter(newStatus); // Switch to the new status filter to show the updated request
              fetchBookings(auth.currentUser.uid);
              Alert.alert("Success", `Session marked as ${newStatus}.`);
            } catch (error) {
              console.error("Error updating status:", error);
              Alert.alert("Error", "Failed to update session status. Please try again.");
            }
        }}
      ]
    );
  };

  const renderBookingCard = (booking) => (
    <View key={booking.id} style={styles.bookingCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.patientName}>{booking.patientDetails.fullName || booking.patientName}</Text>
        <View style={[styles.statusBadge, styles[`status_${booking.status}`]]}>
          <Text style={styles.statusText}>{booking.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={14} color={DARK_GREEN} />
        <Text style={styles.infoText}>{booking.slotDate}</Text>
        <Ionicons name="time-outline" size={14} color={DARK_GREEN} style={{marginLeft: 12}} />
        <Text style={styles.infoText}>{formatTime(booking.slotTime)}</Text>
      </View>

      <Text style={styles.reasonText} numberOfLines={2}>
        <Text style={{fontWeight: '700'}}>Reason: </Text>{booking.reasonForBooking}
      </Text>

      <View style={styles.actionGrid}>
        {booking.status === 'pending' && (
          <>
            <TouchableOpacity style={styles.goldButtonSmall} onPress={() => updateStatus(booking.id, 'accepted')}>
              <Text style={styles.buttonTextSmall}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.goldButtonSmall, styles.rejectBtn]} onPress={() => updateStatus(booking.id, 'rejected')}>
              <Text style={styles.buttonTextSmall}>Reject</Text>
            </TouchableOpacity>
          </>
        )}
{/*
        {booking.status === 'accepted' && (
          <TouchableOpacity 
            style={styles.goldButtonSmall} 
            onPress={() => navigation.navigate('GameSession', { patientId: booking.patientId })}
          >
            <Text style={styles.buttonTextSmall}>Start Game</Text>
          </TouchableOpacity>
        )}
*/}
        <TouchableOpacity 
          style={[styles.goldButtonSmall, styles.viewProfileBtn]} 
          onPress={() => { setSelectedPatient(booking); setProfileModalVisible(true); }}
        >
          <Text style={[styles.buttonTextSmall, {color: '#333'}]}>View Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.mainContainer}>
      <View style={styles.headerSection}>
        <Text style={styles.title}>Your Patients</Text>
        
        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search patients..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar}>
          {['all', 'pending', 'accepted', 'completed'].map((f) => (
            <TouchableOpacity 
              key={f} 
              onPress={() => setActiveFilter(f)}
              style={[styles.filterPill, activeFilter === f && styles.activeFilterPill]}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.activeFilterText]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <ActivityIndicator size="large" color={DARK_GREEN} style={{marginTop: 50}} />
        ) : filteredBookings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={60} color="#999" />
            <Text style={styles.emptyText}>No matching bookings found.</Text>
          </View>
        ) : (
          filteredBookings.map(renderBookingCard)
        )}
      </ScrollView>

      {/* --- Modal and Other UI parts remain the same --- */}
      <Modal animationType="fade" transparent visible={profileModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeIcon} onPress={() => setProfileModalVisible(false)}>
                <Ionicons name="close-circle" size={32} color={DARK_GREEN} />
            </TouchableOpacity>
            {selectedPatient && (
              <View style={{alignItems: 'center'}}>
                <View style={styles.modalAvatar}>
                    <Text style={styles.avatarText}>{(selectedPatient.patientDetails.fullName || "P").charAt(0)}</Text>
                </View>
                <Text style={styles.modalName}>{selectedPatient.patientDetails.fullName}</Text>
                <Text style={styles.modalDetail}><Ionicons name="mail" /> {selectedPatient.patientDetails.email}</Text>
                <Text style={styles.modalDetail}><Ionicons name="call" /> {selectedPatient.patientDetails.phoneNumber}</Text>
                <View style={styles.divider} />
                <Text style={styles.modalSubTitle}>History & Diagnosis</Text>
                <Text style={styles.modalDetail}>Problem: {selectedPatient.problemArea}</Text>
                <Text style={styles.modalDetail}>Last Visited: {selectedPatient.slotDate}</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: BG_TEAL },
  headerSection: { 
    paddingTop: Platform.OS === 'ios' ? 60 : 40, 
    paddingHorizontal: 20, 
    backgroundColor: 'white', 
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    paddingBottom: 20,
    elevation: 10
  },
  title: { fontSize: 26, fontWeight: '800', color: DARK_GREEN, textAlign: 'center', marginBottom: 15 },
  
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 45,
    marginBottom: 15
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
  
  filterBar: { flexDirection: 'row' },
  filterPill: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginRight: 10, backgroundColor: '#eee' },
  activeFilterPill: { backgroundColor: BRAND_GOLD },
  filterText: { fontWeight: '600', color: '#666' },
  activeFilterText: { color: 'white' },

  scrollContent: { padding: 20, paddingBottom: 100 },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  patientName: { fontSize: 18, fontWeight: '700', color: DARK_GREEN, flex: 1 },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  status_pending: { backgroundColor: '#fff9c4' },
  status_accepted: { backgroundColor: '#c8e6c9' },
  statusText: { fontSize: 11, fontWeight: 'bold', color: '#333' },

  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoText: { fontSize: 14, color: '#555', marginLeft: 5 },
  reasonText: { fontSize: 14, color: '#444', lineHeight: 20, marginBottom: 15 },

  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  goldButtonSmall: { backgroundColor: BRAND_GOLD, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 25 },
  rejectBtn: { backgroundColor: '#e57373' },
  viewProfileBtn: { backgroundColor: '#f5f5f5' },
  buttonTextSmall: { color: 'white', fontWeight: 'bold', fontSize: 12 },

  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#777', marginTop: 10, fontSize: 16 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: width * 0.88, backgroundColor: 'white', borderRadius: 25, padding: 25 },
  closeIcon: { alignSelf: 'flex-end', marginBottom: -10 },
  modalAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: BRAND_GOLD, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarText: { fontSize: 35, color: 'white', fontWeight: 'bold' },
  modalName: { fontSize: 24, fontWeight: 'bold', color: DARK_GREEN, marginBottom: 5 },
  modalDetail: { fontSize: 15, color: '#555', marginVertical: 3 },
  divider: { height: 1, backgroundColor: '#eee', width: '100%', marginVertical: 20 },
  modalSubTitle: { fontSize: 17, fontWeight: 'bold', color: BRAND_GOLD, marginBottom: 12 }
});

export default TherapistPatientsList;