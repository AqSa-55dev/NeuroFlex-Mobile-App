import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TherapistSelection = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select a Therapist</Text>
      {/* Add your therapist selection UI here */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});

export default TherapistSelection;