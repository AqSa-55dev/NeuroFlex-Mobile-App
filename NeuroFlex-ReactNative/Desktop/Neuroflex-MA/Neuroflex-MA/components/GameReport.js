import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const mockHistoricalData = [
  { name: 'Day 1', score: 250, focus: 65, alpha: 50, beta: 30, gamma: 10 },
  { name: 'Day 2', score: 320, focus: 75, alpha: 55, beta: 35, gamma: 12 },
  { name: 'Day 3', score: 400, focus: 85, alpha: 60, beta: 40, gamma: 15 },
  { name: 'Day 4', score: 380, focus: 80, alpha: 58, beta: 38, gamma: 14 },
  { name: 'Day 5', score: 450, focus: 90, alpha: 65, beta: 42, gamma: 18 },
  { name: 'Day 6', score: 60, focus: 45, alpha: 55, beta: 30, gamma: 5 },
];

const mockAllReports = [
  {
    sessionName: "Day 1",
    reportData: { gameName: "NeuroBall", lastSessionScore: 250, sessionDuration: "12:15", peakFocus: 65, avgAlpha: 50, avgBeta: 30, avgGamma: 10 },
    achievements: [],
    nextChallenge: { title: "Improve Your Focus", description: "Your focus dipped today. Try a short, high-intensity focus session to improve.", callToAction: "Start Focus Training" },
    goals: { focusGoal: 85, currentFocus: 65, alphaGoal: 70, currentAlpha: 50, scoreGoal: 500, currentScore: 250 },
    comparative: { focusPercentile: 50, alphaPercentile: 40 },
    tips: "Your session had a solid start, but your focus declined towards the end. Try taking a short break to reset your mind.",
  },
  {
    sessionName: "Day 2",
    reportData: { gameName: "NeuroBall", lastSessionScore: 320, sessionDuration: "14:30", peakFocus: 75, avgAlpha: 55, avgBeta: 35, avgGamma: 12 },
    achievements: [],
    nextChallenge: { title: "Maintain Your Momentum", description: "You are making great progress! Keep training for at least 15 minutes a day.", callToAction: "Continue Training" },
    goals: { focusGoal: 85, currentFocus: 75, alphaGoal: 70, currentAlpha: 55, scoreGoal: 500, currentScore: 320 },
    comparative: { focusPercentile: 65, alphaPercentile: 55 },
    tips: "Great session! Your score and focus are on an upward trend. This indicates your brain is adapting well to the training.",
  },
  {
    sessionName: "Day 3",
    reportData: { gameName: "NeuroBall", lastSessionScore: 400, sessionDuration: "16:00", peakFocus: 85, avgAlpha: 60, avgBeta: 40, avgGamma: 15 },
    achievements: [{ id: 1, name: "Peak Performer", description: "Achieved a new high score.", icon: "🏆" }],
    nextChallenge: { title: "Push Your Limits", description: "You've hit a new peak focus! Now try to sustain it for a longer duration.", callToAction: "Start Advanced Session" },
    goals: { focusGoal: 85, currentFocus: 85, alphaGoal: 70, currentAlpha: 60, scoreGoal: 500, currentScore: 400 },
    comparative: { focusPercentile: 80, alphaPercentile: 65 },
    tips: "You hit your focus goal today! This is a significant milestone. Keep pushing to make this your new baseline.",
  },
  {
    sessionName: "Day 4",
    reportData: { gameName: "NeuroBall", lastSessionScore: 380, sessionDuration: "15:05", peakFocus: 80, avgAlpha: 58, avgBeta: 38, avgGamma: 14 },
    achievements: [],
    nextChallenge: { title: "Recover & Re-Center", description: "Your performance dipped slightly. Focus on a quick mindfulness exercise before your next session.", callToAction: "Try Breathing Exercise" },
    goals: { focusGoal: 85, currentFocus: 80, alphaGoal: 70, currentAlpha: 58, scoreGoal: 500, currentScore: 380 },
    comparative: { focusPercentile: 75, alphaPercentile: 60 },
    tips: "It's normal to have off days. Don't worry about the small dip. The key is to stay consistent and not let a single session define your progress.",
  },
  {
    sessionName: "Day 5",
    reportData: { gameName: "NeuroBall", lastSessionScore: 450, sessionDuration: "15:23", peakFocus: 91, avgAlpha: 65, avgBeta: 42, avgGamma: 18 },
    achievements: [{ id: 2, name: "Consistent Contender", description: "Played 5 days in a row.", icon: "🗓️" }],
    nextChallenge: { title: "Level Up Your Game", description: "Your focus and alpha waves are strong. It's time to try a more advanced game mode.", callToAction: "Explore Game Modes" },
    goals: { focusGoal: 85, currentFocus: 90, alphaGoal: 70, currentAlpha: 65, scoreGoal: 500, currentScore: 450 },
    comparative: { focusPercentile: 85, alphaPercentile: 75 },
    tips: "You're consistently performing at a high level. This is a clear sign that the neurofeedback training is working. Celebrate your progress!",
  },
  {
    sessionName: "Day 6",
    reportData: { gameName: "NeuroBall", lastSessionScore: 560, sessionDuration: "05:10", peakFocus: 45, avgAlpha: 55, avgBeta: 30, avgGamma: 5 },
    achievements: [],
    nextChallenge: { title: "Mindfulness Reset", description: "Today's score was low. Focus on a 10-minute meditation session before your next game to improve your state.", callToAction: "Start Guided Meditation" },
    goals: { focusGoal: 85, currentFocus: 45, alphaGoal: 70, currentAlpha: 55, scoreGoal: 500, currentScore: 60 },
    comparative: { focusPercentile: 20, alphaPercentile: 45 },
    tips: "Everyone has a bad day. Don't be discouraged by this score. A low gamma wave percentage can indicate a lack of intense focus. Take a break and come back refreshed.",
  },
];

const GameReport = () => {
  const [selectedReportIndex, setSelectedReportIndex] = useState(mockAllReports.length - 1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);

  const calculateProgress = (current, goal) => {
    return Math.min(100, (current / goal) * 100);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading game reports...</Text>
      </View>
    );
  }

  const currentReport = mockAllReports[selectedReportIndex];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Your NeuroBall Report</Text>

      <View style={styles.selectorContainer}>
        <Text style={styles.subtitle}>View Past Sessions:</Text>
        <View style={styles.sessionNav}>
          {mockAllReports.map((report, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.sessionNavItem,
                selectedReportIndex === index && styles.activeSessionNavItem,
              ]}
              onPress={() => setSelectedReportIndex(index)}
            >
              <Text style={styles.sessionNavText}>{report.sessionName}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>Session Summary - {currentReport.sessionName}</Text>
        <View style={styles.metricsContainer}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{currentReport.reportData.lastSessionScore}</Text>
            <Text style={styles.metricLabel}>Score</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{currentReport.reportData.sessionDuration}</Text>
            <Text style={styles.metricLabel}>Duration</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{currentReport.reportData.peakFocus}%</Text>
            <Text style={styles.metricLabel}>Peak Focus</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Performance Over Time</Text>
        <LineChart
          data={{
            labels: mockHistoricalData.map((data) => data.name),
            datasets: [
              {
                data: mockHistoricalData.map((data) => data.score),
                color: (opacity = 1) => `rgba(0, 128, 128, ${opacity})`,
              },
            ],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#f8f8f8',
            backgroundGradientTo: '#e8e8e8',
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          style={styles.chart}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  selectorContainer: {
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  sessionNav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  sessionNavItem: {
    padding: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    marginRight: 10,
    marginBottom: 10,
  },
  activeSessionNavItem: {
    backgroundColor: '#007BFF',
  },
  sessionNavText: {
    color: '#fff',
  },
  summaryCard: {
    padding: 20,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
  },
  chartCard: {
    padding: 20,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
  },
  chart: {
    marginVertical: 20,
  },
});

export default GameReport;