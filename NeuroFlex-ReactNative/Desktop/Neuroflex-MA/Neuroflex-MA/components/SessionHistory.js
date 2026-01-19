import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFirebase } from '../contexts/FirebaseContext';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

const SessionHistory = () => {
  const { db, currentUserId, isFirebaseReady } = useFirebase();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchSessions = async () => {
      if (!isFirebaseReady || !currentUserId) {
        setLoading(false);
        if (!currentUserId && isFirebaseReady) {
          setError('Please log in to view your session history.');
        }
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const q = query(
          collection(db, 'eegSessions'),
          where('userId', '==', currentUserId),
          orderBy('timestamp', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const fetchedSessions = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setSessions(fetchedSessions);
      } catch (err) {
        setError('Failed to load session history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [isFirebaseReady, currentUserId, db]);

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
        <Text style={styles.errorText}>Ensure you are logged in and have an internet connection.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Session History</Text>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.sessionCard}
            onPress={() => navigation.navigate('SessionDetails', { sessionId: item.id })}
          >
            <Text style={styles.sessionTitle}>Session on {new Date(item.timestamp.toDate()).toLocaleDateString()}</Text>
            <Text>Duration: {Math.round(item.durationMinutes || 0)} minutes</Text>
            <Text>Overall Sentiment: {item.sentimentScore !== undefined ? item.sentimentScore.toFixed(2) : 'N/A'}</Text>
            <Text style={styles.summaryPreview}>{item.aiSummary || 'No summary available.'}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('UserDashboard')}
      >
        <Text style={styles.backButtonText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  sessionCard: {
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    marginBottom: 10,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  summaryPreview: {
    marginTop: 5,
    fontStyle: 'italic',
  },
  backButton: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#007BFF',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
});

export default SessionHistory;