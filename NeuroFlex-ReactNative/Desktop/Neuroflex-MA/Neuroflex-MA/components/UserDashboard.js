import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const UserDashboard = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={{ color: '#f0f8f5', fontSize: 18, fontWeight: 'bold' }}>Hello, User!</Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.welcomeMessage}>Welcome to your personalized NeuroFlex experience!</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.buttonPrimary} onPress={() => navigation.navigate('SelfAssmnt')}>
            <Text style={styles.buttonText}>Take Initial Assessment</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={() => navigation.navigate('FindTherapist')}>
            <Text style={styles.buttonText}>Find a Therapist</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonAccent} onPress={() => navigation.navigate('MyBookings')}>
            <Text style={styles.buttonText}>View My Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonInfo} onPress={() => navigation.navigate('ManageProfile')}>
            <Text style={styles.buttonText}>Manage Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSuccess} onPress={() => navigation.navigate('GameReport')}>
            <Text style={styles.buttonText}>Game Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonWarning} onPress={() => console.log('View Progress Reports clicked')}>
            <Text style={styles.buttonText}>View Progress Reports</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#688580',
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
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
    marginBottom: 10,
    color: '#f0f8f5',
    textAlign: 'center',
  },
  welcomeMessage: {
    fontSize: 16,
    marginBottom: 20,
    color: '#f0f8f5',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'column',
  },
  buttonPrimary: {
    backgroundColor: '#bca071',
    padding: 15,
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  buttonSecondary: {
    backgroundColor: '#bca071',
    padding: 15,
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  buttonAccent: {
    backgroundColor: '#bca071',
    padding: 15,
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  buttonInfo: {
    backgroundColor: '#bca071',
    padding: 15,
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  buttonSuccess: {
    backgroundColor: '#bca071',
    padding: 15,
    borderRadius: 30,
    marginBottom: 10,
    elevation: 4,
  },
  buttonWarning: {
    backgroundColor: '#bca071',
    padding: 15,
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
});

export default UserDashboard;