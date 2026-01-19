import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions, Platform, Modal
} from 'react-native';
import { getAuth } from 'firebase/auth';
import {
  getFirestore, collection, query, where, getDocs,
  doc, getDoc
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- THEME COLORS ---
const BRAND_GOLD = 'rgb(195, 163, 107)';
const DARK_GREEN = '#194b45';
const BG_TEAL = '#b1cbc7';
const CARD_BG = '#f8fcfb';

const TherapistSchedule = ({ navigation }) => {
  const auth = getAuth();
  const db = getFirestore();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const formatTime = (time24) => {
    if (!time24) return 'N/A';
    const [hour, minute] = time24.split(':');
    const h = parseInt(hour);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 || 12;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const fetchScheduledBookings = useCallback(async (uid) => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'bookings'),
        where('therapistId', '==', uid),
        where('status', '==', 'accepted')
      );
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

      // Sort by date and time
      fetched.sort((a, b) => {
        const dateA = new Date(`${a.slotDate}T${a.slotTime}`);
        const dateB = new Date(`${b.slotDate}T${b.slotTime}`);
        return dateA - dateB;
      });

      setBookings(fetched);
    } catch (err) {
      console.error('Error fetching scheduled bookings:', err);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) fetchScheduledBookings(user.uid);
  }, [auth, fetchScheduledBookings]);

  const renderBookingCard = (booking) => (
    <View key={booking.id} style={styles.bookingCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.patientName}>
          {booking.patientDetails.fullName || booking.patientName}
        </Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>CONFIRMED</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="calendar-outline" size={16} color={DARK_GREEN} />
        <Text style={styles.infoText}>
          {new Date(booking.slotDate).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={16} color={DARK_GREEN} />
        <Text style={styles.infoText}>{formatTime(booking.slotTime)}</Text>
      </View>

      <Text style={styles.reasonText} numberOfLines={2}>
        <Text style={{fontWeight: '700'}}>Reason: </Text>{booking.reasonForBooking}
      </Text>

      <View style={styles.actionRow}>
        {/*<TouchableOpacity
          style={styles.startSessionBtn}
          onPress={() => navigation.navigate('GameSession', { patientId: booking.patientId })}
        >
          <Ionicons name="play-circle" size={18} color="white" />
          <Text style={styles.buttonText}>Start Session</Text>
        </TouchableOpacity>*/ }

        <TouchableOpacity
          style={styles.viewProfileBtn}
          onPress={() => {
            setSelectedBooking(booking);
            setProfileModalVisible(true);
          }}
        >
          <Ionicons name="person" size={18} color={DARK_GREEN} />
          <Text style={styles.viewProfileText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.mainContainer}>
      <View style={styles.headerSection}>
        <Text style={styles.title}>My Schedule</Text>
        <Text style={styles.subtitle}>Your confirmed sessions</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <ActivityIndicator size="large" color={DARK_GREEN} style={{marginTop: 50}} />
        ) : bookings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color="#999" />
            <Text style={styles.emptyText}>No scheduled sessions</Text>
            <Text style={styles.emptySubtext}>Your confirmed bookings will appear here</Text>
          </View>
        ) : (
          bookings.map(renderBookingCard)
        )}
      </ScrollView>

      {/* Patient Details Modal */}
      <Modal animationType="fade" transparent visible={profileModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeIcon} onPress={() => setProfileModalVisible(false)}>
              <Ionicons name="close-circle" size={32} color={DARK_GREEN} />
            </TouchableOpacity>
            {selectedBooking && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{alignItems: 'center'}}>
                  <View style={styles.modalAvatar}>
                    <Text style={styles.avatarText}>
                      {(selectedBooking.patientDetails.fullName || "P").charAt(0)}
                    </Text>
                  </View>
                  <Text style={styles.modalName}>
                    {selectedBooking.patientDetails.fullName || selectedBooking.patientName}
                  </Text>
                </View>

                <View style={styles.divider} />
                <Text style={styles.modalSubTitle}>Session Details</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedBooking.slotDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Time:</Text>
                  <Text style={styles.detailValue}>{formatTime(selectedBooking.slotTime)}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Reason:</Text>
                  <Text style={styles.detailValue}>{selectedBooking.reasonForBooking}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={styles.detailValue}>Confirmed</Text>
                </View>

                <View style={styles.divider} />
                <Text style={styles.modalSubTitle}>Patient Information</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{selectedBooking.patientDetails.email || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Phone:</Text>
                  <Text style={styles.detailValue}>{selectedBooking.patientDetails.phoneNumber || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Problem:</Text>
                  <Text style={styles.detailValue}>{selectedBooking.problemArea || 'N/A'}</Text>
                </View>

                <TouchableOpacity
                  style={styles.viewFullProfileBtn}
                  onPress={() => {
                    setProfileModalVisible(false);
                    navigation.navigate('PatientSessionDetails', {
                      patientId: selectedBooking.patientId,
                      therapistId: selectedBooking.therapistId
                    });
                  }}
                >
                  <Text style={styles.viewFullProfileText}>View Full Profile</Text>
                </TouchableOpacity>
              </ScrollView>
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
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: DARK_GREEN,
    textAlign: 'center',
    marginBottom: 5
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center'
  },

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

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15
  },
  patientName: {
    fontSize: 18,
    fontWeight: '700',
    color: DARK_GREEN,
    flex: 1
  },
  statusBadge: {
    backgroundColor: '#c8e6c9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2e7d32'
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 8
  },

  reasonText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
    marginBottom: 15
  },

  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  startSessionBtn: {
    flex: 1,
    backgroundColor: BRAND_GOLD,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14
  },
  viewProfileBtn: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8
  },
  viewProfileText: {
    color: DARK_GREEN,
    fontWeight: 'bold',
    fontSize: 14
  },

  emptyContainer: {
    alignItems: 'center',
    marginTop: 100
  },
  emptyText: {
    color: '#777',
    marginTop: 10,
    fontSize: 18,
    fontWeight: '600'
  },
  emptySubtext: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    width: width * 0.88,
    backgroundColor: 'white',
    borderRadius: 25,
    padding: 25,
    maxHeight: '80%'
  },
  closeIcon: {
    alignSelf: 'flex-end',
    marginBottom: -10
  },
  modalAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: BRAND_GOLD,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15
  },
  avatarText: {
    fontSize: 35,
    color: 'white',
    fontWeight: 'bold'
  },
  modalName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: DARK_GREEN,
    marginBottom: 5,
    textAlign: 'center'
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    width: '100%',
    marginVertical: 20
  },
  modalSubTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: BRAND_GOLD,
    marginBottom: 15,
    textAlign: 'center'
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
    paddingHorizontal: 10
  },
  detailLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: DARK_GREEN,
    minWidth: 100,
    marginRight: 10
  },
  detailValue: {
    fontSize: 15,
    color: '#555',
    flex: 1,
    textAlign: 'left'
  },
  viewFullProfileBtn: {
    backgroundColor: BRAND_GOLD,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginTop: 20,
    width: '100%',
    alignItems: 'center'
  },
  viewFullProfileText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});

export default TherapistSchedule;
