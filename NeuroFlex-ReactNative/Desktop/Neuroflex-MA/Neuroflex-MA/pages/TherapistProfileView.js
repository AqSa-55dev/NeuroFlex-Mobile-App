import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { auth, db } from '../firebaseConfig';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

const daysOfWeek = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function TherapistProfileView({ route }) {
  const { therapist } = route.params || {};
  
  // States for Booking Logic
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [patientForm, setPatientForm] = useState({
  fullName: '',
  email: '',
  phone: '',
  reason: '',
  });


  if (!therapist) {
    return (
      <View style={styles.center}>
        <Text>Therapist data not found</Text>
      </View>
    );
  }

  // Logic to find availability for the selected date
  const selectedDayName = daysOfWeek[selectedDate.getDay()];
  const dayAvailability = therapist.availabilitySchedule?.find(
    d => d.day === selectedDayName && d.available
  );

  // Function to simulate Date Selection (Placeholder for a DatePicker library)
  const handleDatePress = () => {
    // For now, this just cycles through the next 3 days to show the UI works.
    // In production, you'd trigger RNDateTimePicker here.
    const nextDate = new Date(selectedDate);
    nextDate.setDate(selectedDate.getDate() + 1);
    setSelectedDate(nextDate);
    setSelectedSlot(null); // Reset slot when date changes
  };

  // Function to handle booking confirmation
  const handleConfirmBooking = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert("Error", "You must be logged in to book a session.");
      return;
    }

    try {
      const bookingData = {
        patientId: user.uid,
        therapistId: therapist.id || therapist.uid, // Assuming therapist has id or uid
        therapistName: therapist.fullName,
        slotDate: selectedDate.toISOString().split('T')[0], // YYYY-MM-DD format
        slotTime: selectedSlot,
        status: 'pending',
        bookingTimestamp: serverTimestamp(),
        patientName: patientForm.fullName,
        patientEmail: patientForm.email,
        patientPhone: patientForm.phone,
        reason: patientForm.reason,
      };

      await addDoc(collection(db, 'bookings'), bookingData);

      Alert.alert("Booking Confirmed", `Session booked for ${selectedSlot} on ${selectedDayName}`);
      setShowBookingForm(false);
      setPatientForm({ fullName: '', email: '', phone: '', reason: '' }); // Reset form
    } catch (error) {
      console.error("Error booking session:", error);
      Alert.alert("Error", "Failed to book session. Please try again.");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* --- Keep All Existing Header & Info Cards --- */}
        <View style={styles.header}>
          {therapist.profilePhotoUrl ? (
            <Image source={{ uri: therapist.profilePhotoUrl }} style={styles.photo} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.initials}>
                {therapist.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={styles.name}>{therapist.fullName}</Text>
          <Text style={styles.designation}>{therapist.designation}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.text}>{therapist.bio || 'This therapist has not provided a bio yet.'}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Professional Details</Text>
          <Text style={styles.text}>Experience: {therapist.yearsExperience || 'N/A'} years</Text>
          <Text style={styles.text}>Session Duration: {therapist.sessionDuration || '50'} minutes</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Expertise</Text>
          <Text style={styles.text}>{therapist.specializations?.join(', ') || 'N/A'}</Text>
        </View>

        {/* --- New Availability & Booking Card Added to Bottom --- */}
        <View style={styles.bookingCard}>
          <View style={styles.headerRow}>
            <View style={styles.goldDivider} />
            <Text style={styles.bookingTitle}>Availability & Booking</Text>
          </View>

          <View style={styles.bookingContent}>
            <Text style={styles.dateLabel}>Select a Date:</Text>

            <TouchableOpacity style={styles.datePickerButton} onPress={handleDatePress}>
              <Text style={styles.datePickerText}>
                {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>

            {dayAvailability ? (
               <Text style={styles.availabilityStatus}>
                 Available from {dayAvailability.startTime} to {dayAvailability.endTime} on {selectedDayName}.
               </Text>
            ) : (
              <Text style={[styles.availabilityStatus, { color: '#ff6b6b' }]}>
                Not available on {selectedDayName}.
              </Text>
            )}

            <View style={styles.slotsRow}>
               {/* Mock slots based on the image provided */}
               {['06:08 PM', '06:38 PM'].map((slot) => (
                 <TouchableOpacity
                   key={slot}
                   style={[styles.slotButton, selectedSlot === slot && styles.selectedSlot]}
                   onPress={() => setSelectedSlot(slot)}
                 >
                   <Text style={[styles.slotText, selectedSlot === slot && styles.selectedSlotText]}>{slot}</Text>
                 </TouchableOpacity>
               ))}
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.bookButton, !selectedSlot && { backgroundColor: '#ccc' }]}
          onPress={() => setShowBookingForm(true)}
          disabled={!selectedSlot}
        >
          <Text style={styles.bookText}>Book Session</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showBookingForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBookingForm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Book Session</Text>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={patientForm.fullName}
              onChangeText={(text) => setPatientForm({ ...patientForm, fullName: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={patientForm.email}
              onChangeText={(text) => setPatientForm({ ...patientForm, email: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Phone"
              value={patientForm.phone}
              onChangeText={(text) => setPatientForm({ ...patientForm, phone: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Reason for Session"
              value={patientForm.reason}
              onChangeText={(text) => setPatientForm({ ...patientForm, reason: text })}
              multiline
            />
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowBookingForm(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmBooking}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#b1cbc7',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 20 },
  photo: { width: 120, height: 120, borderRadius: 60, marginBottom: 10 },
  placeholder: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#ddd', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  initials: { fontSize: 36, fontWeight: '700', color: '#555' },
  name: { fontSize: 22, fontWeight: '700', color: '#194b45' },
  designation: { fontSize: 15, color: '#666' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#194b45', marginBottom: 6 },
  text: { fontSize: 14, color: '#444' },
  
  // --- Booking Card Styles ---
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  goldDivider: {
    width: 3,
    height: 24,
    backgroundColor: '#c3a36b',
    marginRight: 10,
  },
  bookingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#005b52',
  },
  bookingContent: {
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#005b52',
    marginBottom: 8,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1e3e1',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#f5fcfc',
    width: '70%',
    marginBottom: 12,
  },
  datePickerText: { fontSize: 14, color: '#333' },
  dropdownIcon: { fontSize: 10, color: '#999' },
  availabilityStatus: {
    fontSize: 12,
    color: '#666',
    marginBottom: 20,
  },
  slotsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  slotButton: {
    backgroundColor: '#e0f2f1',
    borderWidth: 1,
    borderColor: '#b2dfdb',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  selectedSlot: {
    backgroundColor: '#c3a36b',
    borderColor: '#c3a36b',
  },
  slotText: {
    color: '#005b52',
    fontWeight: '600',
  },
  selectedSlotText: {
    color: '#fff',
  },
  bookButton: {
    backgroundColor: '#c3a36b',
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  bookText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  // --- Modal Styles ---
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#194b45',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1e3e1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#f5fcfc',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelText: {
    color: '#333',
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#c3a36b',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  confirmText: {
    color: '#fff',
    fontWeight: '600',
  },
});
