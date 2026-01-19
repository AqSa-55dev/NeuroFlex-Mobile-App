import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';

const TherapistSessionOverview = () => {
  const auth = getAuth();
  const db = getFirestore();
  const [therapistUid, setTherapistUid] = useState(null);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  const fetchCompletedSessions = useCallback(async (uid) => {
    setLoading(true);
    setError(null);
    try {
      const bookingsRef = collection(db, 'bookings');
      const q = query(bookingsRef, where('therapistId', '==', uid), where('status', '==', 'completed'));
      const bookingsSnap = await getDocs(q);

      const completedSessions = bookingsSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setPatients(completedSessions);
    } catch (err) {
      console.error('Error fetching completed sessions:', err);
      setError('Failed to load completed sessions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setTherapistUid(user.uid);
        fetchCompletedSessions(user.uid);
      } else {
        setError('Please log in to view your dashboard.');
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [auth, fetchCompletedSessions]);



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

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Completed Sessions</Text>
        <FlatList
          data={patients}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.sessionCard}>
              <Text style={styles.patientName}>Patient: {item.patientName}</Text>
              <Text style={styles.cardText}>Date: {item.slotDate}</Text>
              <Text style={styles.cardText}>Time: {item.slotTime}</Text>
              <Text style={styles.cardText}>Status: {item.status}</Text>
            </View>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#688580',
  },
  content: {
    flex: 1,
    backgroundColor: '#466e6a',
    padding: 20,
    borderRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#f0f8f5',
    textAlign: 'center',
  },
  sessionCard: {
    padding: 15,
    backgroundColor: '#bca071',
    borderRadius: 10,
    marginBottom: 10,
    elevation: 4,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#f0f8f5',
  },
  cardText: {
    color: '#f0f8f5',
    fontSize: 16,
  },
  errorText: {
    color: '#f0f8f5',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default TherapistSessionOverview;
