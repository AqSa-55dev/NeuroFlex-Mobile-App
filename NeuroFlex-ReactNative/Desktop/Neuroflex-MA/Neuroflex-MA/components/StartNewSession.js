import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useNavigation } from '@react-navigation/native';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

const screenWidth = Dimensions.get('window').width;

const StartNewSession = () => {
  const { db, auth, currentUserId, isFirebaseReady, firebaseError } = useFirebase();
  const [deviceConnected, setDeviceConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionData, setSessionData] = useState([]);
  const [sessionDurationSeconds, setSessionDurationSeconds] = useState(0);
  const sessionTimerRef = useRef(null);
  const navigation = useNavigation();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (firebaseError) {
      setMessage(`Firebase Initialization Error: ${firebaseError}`);
    } else if (!isFirebaseReady) {
      setMessage('Initializing Firebase and authenticating...');
    } else {
      setMessage('Firebase is ready. Connect to Emotiv device.');
    }
  }, [firebaseError, isFirebaseReady]);

  useEffect(() => {
    return () => {
      if (sessionTimerRef.current) {
        clearInterval(sessionTimerRef.current);
      }
    };
  }, []);

  const startSession = () => {
    if (!deviceConnected) {
      setMessage('Please connect to the Emotiv device first.');
      return;
    }

    setSessionStarted(true);
    setSessionData([]);
    setSessionDurationSeconds(0);
    setMessage('Session started. Collecting data...');

    sessionTimerRef.current = setInterval(() => {
      setSessionDurationSeconds((prev) => prev + 1);
    }, 1000);
  };

  const stopSession = async () => {
    setMessage('Stopping session and saving data...');
    setSessionStarted(false);

    if (sessionTimerRef.current) {
      clearInterval(sessionTimerRef.current);
    }

    const durationMinutes = Math.round(sessionDurationSeconds / 60);

    try {
      await addDoc(collection(db, 'eegSessions'), {
        userId: currentUserId,
        durationMinutes,
        timestamp: serverTimestamp(),
      });
      setMessage('Session saved successfully!');
      navigation.navigate('SessionHistory');
    } catch (error) {
      setMessage(`Failed to save session: ${error.message}`);
    }
  };

  const chartData = {
    labels: sessionData.map((_, index) => `${index}s`),
    datasets: [
      {
        data: sessionData,
        color: (opacity = 1) => `rgba(75, 192, 192, ${opacity})`,
      },
    ],
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Start New Session</Text>
      {message && <Text style={styles.message}>{message}</Text>}

      {!deviceConnected && !connecting && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => setDeviceConnected(true)}
        >
          <Text style={styles.buttonText}>Connect Emotiv Device</Text>
        </TouchableOpacity>
      )}

      {deviceConnected && !sessionStarted && (
        <TouchableOpacity style={styles.button} onPress={startSession}>
          <Text style={styles.buttonText}>Start Session</Text>
        </TouchableOpacity>
      )}

      {sessionStarted && (
        <>
          <LineChart
            data={chartData}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#f8f8f8',
              backgroundGradientTo: '#e8e8e8',
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            style={styles.chart}
          />
          <TouchableOpacity style={styles.button} onPress={stopSession}>
            <Text style={styles.buttonText}>Stop Session</Text>
          </TouchableOpacity>
        </>
      )}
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
  message: {
    fontSize: 16,
    marginBottom: 20,
    color: 'gray',
  },
  button: {
    padding: 15,
    backgroundColor: '#007BFF',
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
  chart: {
    marginVertical: 20,
  },
});

export default StartNewSession;
