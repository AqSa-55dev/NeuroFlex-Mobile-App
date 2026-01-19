import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView } from "react-native";

const LiveEEG = () => {
  const [datasetStats, setDatasetStats] = useState(null);
  const [eegData, setEegData] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [manual, setManual] = useState({ alpha: "", beta: "", gamma: "" });

  const intervalRef = useRef(null);

  // Helpers
  const getDepressionLabel = (score) => {
    if (score < 0.25) return "Normal";
    if (score < 0.50) return "Mild Depression";
    if (score < 0.75) return "Moderate Depression";
    return "Severe Depression";
  };

  const getDepressionSuggestion = (score) => {
    if (score < 0.25) return "Keep a healthy routine.";
    if (score < 0.50) return "Do breathing exercises & stay active.";
    if (score < 0.75)
      return "Try journaling, sunlight, walking & talk to someone.";
    return "Seek therapist support urgently.";
  };

  // Dataset stats (manual hardcoded)
  useEffect(() => {
    setDatasetStats({
      total: 100,
      normal: 40,
      mild: 25,
      moderate: 20,
      severe: 15,
    });
  }, []);

  // Start live EEG simulation
  const handleStart = () => {
    if (isRunning) return;
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      const newEEG = {
        alpha: parseFloat((Math.random() * 1).toFixed(2)),
        beta: parseFloat((Math.random() * 1).toFixed(2)),
        gamma: parseFloat((Math.random() * 1).toFixed(2)),
        theta: parseFloat((Math.random() * 1).toFixed(2)),
        delta: parseFloat((Math.random() * 1).toFixed(2)),
      };
      setEegData(newEEG);

      // Real-time scores
      const focusScore = Math.min(Math.max((newEEG.alpha + newEEG.beta + newEEG.gamma) / 3, 0), 1);
      const depressionScore = 1 - focusScore;

      setResults({
        focus: focusScore,
        depression: depressionScore,
        depressionLabel: getDepressionLabel(depressionScore),
        suggestion: getDepressionSuggestion(depressionScore),
      });
    }, 1000);
  };

  const handleStop = () => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  // Manual prediction based on current values
  const handleManualPredict = () => {
    const { alpha, beta, gamma } = manual;
    if (!alpha || !beta || !gamma) return alert("Enter all EEG values");

    const a = parseFloat(alpha);
    const b = parseFloat(beta);
    const g = parseFloat(gamma);

    const focusScore = Math.min(Math.max((a + b + g) / 3, 0), 1);
    const depressionScore = 1 - focusScore;

    setResults({
      focus: focusScore,
      depression: depressionScore,
      depressionLabel: getDepressionLabel(depressionScore),
      suggestion: getDepressionSuggestion(depressionScore),
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🧠 NeuroFlex – Live EEG + Student Depression</Text>

      {/* Dataset Stats */}
      {datasetStats && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📚 Dataset Overview</Text>
          <Text style={styles.text}><Text style={styles.bold}>Total Students:</Text> {datasetStats.total}</Text>
          <Text style={styles.text}><Text style={styles.bold}>Normal:</Text> {datasetStats.normal} ({((datasetStats.normal/datasetStats.total)*100).toFixed(1)}%)</Text>
          <Text style={styles.text}><Text style={styles.bold}>Mild Depression:</Text> {datasetStats.mild} ({((datasetStats.mild/datasetStats.total)*100).toFixed(1)}%)</Text>
          <Text style={styles.text}><Text style={styles.bold}>Moderate Depression:</Text> {datasetStats.moderate} ({((datasetStats.moderate/datasetStats.total)*100).toFixed(1)}%)</Text>
          <Text style={styles.text}><Text style={styles.bold}>Severe Depression:</Text> {datasetStats.severe} ({((datasetStats.severe/datasetStats.total)*100).toFixed(1)}%)</Text>
        </View>
      )}

      {/* Live EEG */}
      <View style={styles.card}>
        {eegData ? (
          <>
            <Text style={styles.text}><Text style={styles.bold}>Alpha:</Text> {eegData.alpha}</Text>
            <Text style={styles.text}><Text style={styles.bold}>Beta:</Text> {eegData.beta}</Text>
            <Text style={styles.text}><Text style={styles.bold}>Gamma:</Text> {eegData.gamma}</Text>
            <Text style={styles.text}><Text style={styles.bold}>Theta:</Text> {eegData.theta}</Text>
            <Text style={styles.text}><Text style={styles.bold}>Delta:</Text> {eegData.delta}</Text>
          </>
        ) : (
          <Text style={styles.text}>Click Start to begin EEG monitoring...</Text>
        )}
      </View>

      {/* Controls */}
      <TouchableOpacity style={styles.button} onPress={isRunning ? handleStop : handleStart}>
        <Text style={styles.buttonText}>{isRunning ? '⏹ Stop Monitoring' : '▶ Start Monitoring'}</Text>
      </TouchableOpacity>

      {/* Manual Input */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>✍ Manual EEG Input</Text>
        <TextInput
          style={styles.input}
          placeholder="Alpha"
          value={manual.alpha}
          onChangeText={(text) => setManual({ ...manual, alpha: text })}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Beta"
          value={manual.beta}
          onChangeText={(text) => setManual({ ...manual, beta: text })}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Gamma"
          value={manual.gamma}
          onChangeText={(text) => setManual({ ...manual, gamma: text })}
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.button} onPress={handleManualPredict}>
          <Text style={styles.buttonText}>🔍 Predict Mental State</Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {results && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊 Mental State Results</Text>
          <Text style={styles.text}><Text style={styles.bold}>Focus Score:</Text> {(results.focus*50).toFixed(1)}%</Text>
          <Text style={styles.text}><Text style={styles.bold}>Depression Score:</Text> {(results.depression*50).toFixed(1)}%</Text>
          <Text style={styles.text}><Text style={styles.bold}>Mental State:</Text> {results.depressionLabel}</Text>
          <Text style={styles.text}><Text style={styles.bold}>Suggestion:</Text> {results.suggestion}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#688580',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f0f8f5',
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  card: {
    backgroundColor: '#466e6a',
    padding: 20,
    borderRadius: 12,
    elevation: 8,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f0f8f5',
    marginBottom: 15,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    color: '#f0f8f5',
    marginBottom: 5,
  },
  bold: {
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#bca071',
    padding: 15,
    borderRadius: 30,
    elevation: 4,
    alignItems: 'center',
    marginVertical: 10,
  },
  buttonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#f0f8f5',
    color: '#8ca5a2',
    fontSize: 16,
  },
});

export default LiveEEG;
