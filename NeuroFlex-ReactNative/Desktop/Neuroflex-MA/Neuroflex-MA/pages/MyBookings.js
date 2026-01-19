import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

const MyBookings = () => {
  const [patientUid, setPatientUid] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        setPatientUid(user.uid);
      } else {
        setPatientUid(null);
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!patientUid) {
      setBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const bookingsRef = collection(db, 'bookings');
    const q = query(bookingsRef, where('patientId', '==', patientUid));

    const unsubscribeSnapshot = onSnapshot(
      q,
      (snapshot) => {
        const fetchedBookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          bookingTimestamp: doc.data().bookingTimestamp?.toDate(),
        }));
        fetchedBookings.sort((a, b) => {
          const dateA = new Date(`${a.slotDate}T${a.slotTime}`);
          const dateB = new Date(`${b.slotDate}T${b.slotTime}`);
          return dateA - dateB;
        });
        setBookings(fetchedBookings);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching patient bookings:', err);
        setError('Failed to load your bookings. Please try again.');
        setLoading(false);
      }
    );

    return () => unsubscribeSnapshot();
  }, [patientUid]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!patientUid) {
    return (
      <View style={styles.container}>
        <Text style={styles.noAuthText}>Please log in to view your booked sessions.</Text>
      </View>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const acceptedBookings = bookings.filter((b) => b.status === 'accepted');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const cancelledRejectedBookings = bookings.filter(
    (b) => b.status === 'cancelled' || b.status === 'rejected'
  );

  const renderBookingCard = ({ item: booking }) => {
    let cardStyle = styles.defaultCard;
    let statusText = '';
    let statusColor = '#6c757d';

    switch (booking.status) {
      case 'pending':
        cardStyle = styles.pendingCard;
        statusText = 'PENDING';
        statusColor = '#856404';
        break;
      case 'accepted':
        cardStyle = styles.acceptedCard;
        statusText = 'CONFIRMED';
        statusColor = '#155724';
        break;
      case 'completed':
        cardStyle = styles.completedCard;
        statusText = 'COMPLETED';
        statusColor = '#004085';
        break;
      case 'cancelled':
      case 'rejected':
        cardStyle = styles.cancelledCard;
        statusText = booking.status === 'cancelled' ? 'CANCELLED' : 'REJECTED';
        statusColor = '#721c24';
        break;
    }

    return (
      <View style={[styles.bookingCard, cardStyle]}>
        <View style={styles.cardHeader}>
          <Text style={styles.therapistName} numberOfLines={1}>
            {booking.therapistName}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusBadgeText}>{statusText}</Text>
          </View>
        </View>
        <View style={styles.cardDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date:</Text>
            <Text style={styles.detailValue}>
              {new Date(booking.slotDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Time:</Text>
            <Text style={styles.detailValue}>{booking.slotTime}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderColumn = (title, data, emptyMessage) => (
    <View style={styles.column}>
      <Text style={styles.columnTitle}>{title} ({data.length})</Text>
      {data.length > 0 ? (
        <FlatList
          data={data}
          renderItem={renderBookingCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.columnContent}
          ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
        />
      ) : (
        <View style={styles.emptyColumn}>
          <Text style={styles.emptyColumnText}>{emptyMessage}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Booked Sessions</Text>

      {bookings.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No Bookings Yet</Text>
          <Text style={styles.emptyStateSubtext}>
            You haven't booked any sessions yet. Find a therapist and book your first session!
          </Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.columnsContainer}
        >
          {renderColumn('Pending Requests', pendingBookings, 'No pending requests')}
          {renderColumn('Confirmed Sessions', acceptedBookings, 'No confirmed sessions')}
          {renderColumn('Past Sessions', completedBookings, 'No past sessions')}
          {renderColumn('Cancelled/Rejected', cancelledRejectedBookings, 'No cancelled or rejected sessions')}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 25,
    textAlign: 'center',
  },
  noAuthText: {
    fontSize: 16,
    textAlign: 'center',
    color: 'red',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#adb5bd',
    textAlign: 'center',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 15,
    paddingLeft: 5,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  bookingCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  therapistName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  cardDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6c757d',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    flex: 2,
    textAlign: 'right',
    numberOfLines: 1,
  },
  pendingCard: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffeaa7',
  },
  acceptedCard: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
  },
  completedCard: {
    backgroundColor: '#cce5ff',
    borderColor: '#b3d7ff',
  },
  cancelledCard: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  defaultCard: {
    backgroundColor: '#fff',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
  },
  cardSeparator: {
    height: 10,
  },
  column: {
    width: 320,
    marginRight: 20,
    paddingHorizontal: 10,
  },
  columnTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 15,
    textAlign: 'center',
  },
  columnContent: {
    paddingBottom: 20,
  },
  emptyColumn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
    minHeight: 200,
  },
  emptyColumnText: {
    fontSize: 14,
    color: '#adb5bd',
    textAlign: 'center',
  },
  columnsContainer: {
    paddingHorizontal: 10,
  },
});

export default MyBookings;
