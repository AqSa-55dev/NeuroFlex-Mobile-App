import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const TherapistDashboard = () => {
  const [eegData, setEegData] = useState([]);
  const [showEEG, setShowEEG] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    if (!showEEG) return; // Only fetch data when EEG is active

    const q = query(collection(db, 'eegSessions'), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => doc.data());
      setEegData(data.reverse());
    });

    return () => unsubscribe();
  }, [showEEG]);

  const chartData = {
    labels: eegData.map((_, index) => `T-${index}`),
    datasets: [
      {
        data: eegData.map((d) => d.attention || 0),
        color: (opacity = 1) => `rgba(0, 128, 128, ${opacity})`, // Teal
        strokeWidth: 2,
      },
      {
        data: eegData.map((d) => d.alpha || 0),
        color: (opacity = 1) => `rgba(255, 165, 0, ${opacity})`, // Orange
        strokeWidth: 2,
      },
      {
        data: eegData.map((d) => d.beta || 0),
        color: (opacity = 1) => `rgba(128, 0, 128, ${opacity})`, // Purple
        strokeWidth: 2,
      },
    ],
    legend: ['Attention', 'Alpha Waves', 'Beta Waves'],
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Therapist Dashboard</Text>
        <Text style={styles.description}>
          This is your therapist portal. You can manage your patients and sessions here:
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('TherapistPatientsList')}
        >
          <Text style={styles.buttonText}>View Patients List</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('StartNewSession')}
        >
          <Text style={styles.buttonText}>Start New Session</Text>
        </TouchableOpacity> */}

        {/* <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('LiveEEG')}
        >
          <Text style={styles.buttonText}>Live EEG</Text>
        </TouchableOpacity> */}

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('TherapistSchedule')}
        >
          <Text style={styles.buttonText}>View Schedule</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('TherapistSessionOverview')}
        >
          <Text style={styles.buttonText}>Patient Session History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('TherapistManageProfile')}
        >
          <Text style={styles.buttonText}>Manage Profile</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
          style={styles.button}
          onPress={() => setShowEEG((prev) => !prev)}
        >
          <Text style={styles.buttonText}>{showEEG ? 'Hide EEG Data' : 'Show EEG Data'}</Text>
        </TouchableOpacity> */}

        {showEEG && eegData.length > 0 && (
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
        )}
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
  description: {
    fontSize: 16,
    color: '#f0f8f5',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    padding: 15,
    backgroundColor: '#bca071',
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  buttonText: {
    color: '#f0f8f5',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chart: {
    marginVertical: 20,
  },
});

export default TherapistDashboard;
