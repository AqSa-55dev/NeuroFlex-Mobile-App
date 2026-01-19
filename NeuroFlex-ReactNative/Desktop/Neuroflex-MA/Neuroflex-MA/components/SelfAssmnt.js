import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { auth, db } from '../firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';

const screenWidth = Dimensions.get('window').width;

const gammaThresholds = {
  focus: 8,
  anxietyDepression: 14,
  learning: 8,
};

const interpretationDetails = {
  focus: {
    alpha: {
      summary: [
        'Your Focus and Attention performance is Excellent (Alpha Level). You show optimal concentration and effective task management. ✨',
      ],
      full: [
        'Optimal focus, good concentration, minimal distractions, and effective task management.',
        'Your performance in Focus and Attention is Excellent (Alpha Level). This means you generally experience strong cognitive control and efficient processing.',
        'You likely find it easy to concentrate, maintain attention, and complete tasks without significant mental effort.',
        'This is a very positive indicator for cognitive well-being. Keep up the great work! 😊',
      ],
    },
    beta: {
      summary: [
        'Your Focus and Attention performance is Moderate (Beta Level). You might experience occasional difficulty concentrating or mind wandering. 💡',
      ],
      full: [
        'Occasional difficulty concentrating, mind wandering, or some challenges with task completion and organization.',
        'You might find certain environments or tasks more challenging for focus.',
        'Your performance in Focus and Attention is Moderate (Beta Level). While generally functional, these occasional lapses suggest areas where attention might be less sustained.',
        'Strategies to enhance focus and reduce distractions could be beneficial. Consider exploring new techniques! 🧐',
      ],
    },
    gamma: {
      summary: [
        'Your Focus and Attention performance is Critical (Gamma Level). You report significant and frequent difficulties with concentration. ⚠️',
      ],
      full: [
        'Significant and frequent difficulties with concentration, persistent mind wandering, and consistent struggle with task completion and organization.',
        'These challenges may be impacting your daily activities and productivity.',
        'Your performance in Focus and Attention is Critical (Gamma Level). Such persistent issues often indicate underlying cognitive or emotional factors that warrant professional attention.',
        'Seeking guidance from a specialist is highly recommended to explore potential interventions like neurofeedback or other therapies. We are here to help! 🤝',
      ],
    },
  },
  anxietyDepression: {
    alpha: {
      summary: [
        'Your Anxiety and Depression levels are Excellent (Alpha Level). You demonstrate healthy emotional well-being and stress management. 🌟',
      ],
      full: [
        'Healthy emotional well-being, good stress management, stable mood, and minimal worry or fatigue.',
        'Your performance in Anxiety and Depression is Excellent (Alpha Level). This indicates a strong emotional resilience and a balanced psychological state.',
        'You are likely adept at managing life\'s stressors and maintaining a positive outlook. This is a great foundation for overall well-being. Celebrate your calm! 🧘',
      ],
    },
    beta: {
      summary: [
        'Your Anxiety and Depression levels are Moderate (Beta Level). You may experience moderate worries or occasional periods of low mood. ☁️',
      ],
      full: [
        'Moderate worries, occasional racing thoughts, some periods of low mood or fatigue, or mild sleep disturbances.',
        'You might benefit from exploring stress-reduction techniques or seeking support during challenging times.',
        'Your performance in Anxiety and Depression is Moderate (Beta Level). While generally functional, these symptoms suggest a need for proactive self-care. Small steps can make a big difference! 🌱',
      ],
    },
    gamma: {
      summary: [
        'Your Anxiety and Depression levels are Critical (Gamma Level). You report intense and persistent worries and significant fatigue. 🚨',
      ],
      full: [
        'Intense and persistent worries, frequent racing thoughts, prolonged sadness/loss of pleasure, and significant fatigue impacting daily life.',
        'These symptoms suggest a need for professional guidance from a mental health expert and comprehensive support.',
        'Your performance in Anxiety and Depression is Critical (Gamma Level). Such severe symptoms require immediate professional assessment and intervention. Reach out for support; you are not alone. ❤️‍🩹',
      ],
    },
  },
  learning: {
    alpha: {
      summary: [
        'Your Learning and Memory performance is Excellent (Alpha Level). You have strong memory and learn new skills easily. 🧠',
      ],
      full: [
        'Strong memory, easy to follow instructions, quick at learning new skills, and clear expression of thoughts.',
        'Your performance in Learning and Memory is Excellent (Alpha Level). This signifies robust cognitive functions related to acquiring, retaining, and recalling information.',
        'You likely find academic or professional learning tasks straightforward and communication effective. This is a significant asset for personal and professional development. Keep growing! 📈',
      ],
    },
    beta: {
      summary: [
        'Your Learning and Memory performance is Moderate (Beta Level). You might experience occasional trouble remembering new information or following multi-step instructions. 📚',
      ],
      full: [
        'Occasional trouble remembering new information, minor difficulty with multi-step instructions, takes a bit longer to learn new skills, or sometimes struggles to express thoughts clearly.',
        'Exploring different learning strategies or memory aids might be beneficial.',
        'Your performance in Learning and Memory is Moderate (Beta Level). While these challenges are not debilitating, they indicate an opportunity to optimize your learning processes. Every effort counts! ✍️',
      ],
    },
    gamma: {
      summary: [
        'Your Learning and Memory performance is Critical (Gamma Level). You report persistent and significant difficulty with memory and new skill acquisition. ⛔',
      ],
      full: [
        'Persistent and significant difficulty with memory, frequent challenges following multi-step instructions, substantial struggle with new skill acquisition, and noticeable difficulty expressing thoughts.',
        'A comprehensive evaluation by an educational psychologist or specialist is highly recommended.',
        'Your performance in Learning and Memory is Critical (Gamma Level). These severe issues require thorough professional assessment and tailored interventions. Professional guidance can illuminate the path forward. 💡',
      ],
    },
  },
};

const getPerformanceLevelAndColor = (score, concernType) => {
  const gammaThreshold = gammaThresholds[concernType];
  const betaThreshold = Math.round(gammaThreshold * 0.5);

  let level = '';
  let color = '';
  let summaryInterpretation = [];
  let fullInterpretation = [];

  if (score >= gammaThreshold) {
    level = 'Gamma Level Performance';
    color = 'rgba(255, 99, 132, 0.8)';
    summaryInterpretation = interpretationDetails[concernType].gamma.summary;
    fullInterpretation = interpretationDetails[concernType].gamma.full;
  } else if (score >= betaThreshold) {
    level = 'Beta Level Performance';
    color = 'rgba(255, 159, 64, 0.8)';
    summaryInterpretation = interpretationDetails[concernType].beta.summary;
    fullInterpretation = interpretationDetails[concernType].beta.full;
  } else {
    level = 'Alpha Level Performance';
    color = 'rgba(75, 192, 192, 0.8)';
    summaryInterpretation = interpretationDetails[concernType].alpha.summary;
    fullInterpretation = interpretationDetails[concernType].alpha.full;
  }
  return { level, color, betaThreshold, gammaThreshold, summaryInterpretation, fullInterpretation };
};

const SelfAssmnt = () => {
  const [primaryConcern, setPrimaryConcern] = useState('');
  const [difficultyConcentratingFrequency, setDifficultyConcentratingFrequency] = useState('');
  const [mindWanderingFrequency, setMindWanderingFrequency] = useState('');
  const [taskCompletionDifficulty, setTaskCompletionDifficulty] = useState('');
  const [organizingTasksDifficulty, setOrganizingTasksDifficulty] = useState('');
  const [worryIntensity, setWorryIntensity] = useState('');
  const [racingThoughtsFrequency, setRacingThoughtsFrequency] = useState('');
  const [sadnessDurationFrequency, setSadnessDurationFrequency] = useState('');
  const [pleasureLossDegree, setPleasureLossDegree] = useState('');
  const [fatigueLevel, setFatigueLevel] = useState('');
  const [recentMemoryIssues, setRecentMemoryIssues] = useState('');
  const [followingInstructionsDifficulty, setFollowingInstructionsDifficulty] = useState('');
  const [newSkillLearningDifficulty, setNewSkillLearningDifficulty] = useState('');
  const [expressingThoughtsDifficulty, setExpressingThoughtsDifficulty] = useState('');

  const [assessmentResult, setAssessmentResult] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [summaryRecommendation, setSummaryRecommendation] = useState([]);
  const [showFullInterpretation, setShowFullInterpretation] = useState(false);

  const navigation = useNavigation();

  const [currentUserId, setCurrentUserId] = useState(null);
  const [isFirebaseReady, setIsFirebaseReady] = useState(false);
  const [firebaseError, setFirebaseError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUserId(user.uid);
        setIsFirebaseReady(true);
      } else {
        try {
          await signInAnonymously(auth);
        } catch (anonSignInError) {
          const msg = `Authentication failed: ${anonSignInError.message}`;
          setFirebaseError(msg);
          setIsFirebaseReady(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const frequencyMap = { 'rarely': 1, 'sometimes': 2, 'often': 3, 'veryOften': 4 };
  const difficultyMap = { 'notDifficult': 1, 'slightlyDifficult': 2, 'moderatelyDifficult': 3, 'veryDifficult': 4 };
  const sadnessMap = { 'rarely': 1, 'sometimes': 2, 'moreThanTwoWeeks': 3, 'almostDaily': 4 };

  const saveAssessmentToFirestore = async (dataToSave) => {
    if (!db || !currentUserId || !isFirebaseReady) {
      setFirebaseError("Firestore or User ID not ready. Cannot save data.");
      return;
    }
    try {
      const userAssessmentsCollectionRef = collection(db, 'users', currentUserId, 'assessments');
      await addDoc(userAssessmentsCollectionRef, {
        ...dataToSave,
        timestamp: serverTimestamp(),
        userId: currentUserId,
      });
    } catch (error) {
      setFirebaseError(`Failed to save data: ${error.message}`);
    }
  };

  const analyzeResponses = (formData) => {
    let engineeredFeatures = {};
    let summaryTextArray = [];
    let fullTextArray = [];
    let identifiedConcernsForSession = [];
    let performanceLevelForPrimaryConcern = '';

    let focusScore = 0;
    focusScore += frequencyMap[formData.difficultyConcentratingFrequency] || 0;
    focusScore += frequencyMap[formData.mindWanderingFrequency] || 0;
    focusScore += frequencyMap[formData.taskCompletionDifficulty] || 0;
    focusScore += difficultyMap[formData.organizingTasksDifficulty] || 0;
    engineeredFeatures.focus_raw_score = focusScore;

    if (formData.primaryConcern === 'focus') {
      const { level, summaryInterpretation, fullInterpretation } = getPerformanceLevelAndColor(focusScore, 'focus');
      summaryTextArray = summaryInterpretation;
      fullTextArray = fullInterpretation;
      identifiedConcernsForSession.push(`Focus (${level.split(' ')[0]})`);
      performanceLevelForPrimaryConcern = level;
    }

    let combinedAnxietyDepressionScore = 0;
    combinedAnxietyDepressionScore += parseInt(formData.worryIntensity) || 0;
    combinedAnxietyDepressionScore += frequencyMap[formData.racingThoughtsFrequency] || 0;
    combinedAnxietyDepressionScore += sadnessMap[formData.sadnessDurationFrequency] || 0;
    combinedAnxietyDepressionScore += parseInt(formData.pleasureLossDegree) || 0;
    combinedAnxietyDepressionScore += parseInt(formData.fatigueLevel) || 0;
    engineeredFeatures.anxietyDepression_raw_score = combinedAnxietyDepressionScore;

    if (formData.primaryConcern === 'anxietyDepression') {
      const { level, summaryInterpretation, fullInterpretation } = getPerformanceLevelAndColor(combinedAnxietyDepressionScore, 'anxietyDepression');
      summaryTextArray = summaryInterpretation;
      fullTextArray = fullInterpretation;
      identifiedConcernsForSession.push(`Anxiety & Depression (${level.split(' ')[0]})`);
      performanceLevelForPrimaryConcern = level;
    }

    let learningScore = 0;
    learningScore += frequencyMap[formData.recentMemoryIssues] || 0;
    learningScore += frequencyMap[formData.followingInstructionsDifficulty] || 0;
    learningScore += difficultyMap[formData.newSkillLearningDifficulty] || 0;
    learningScore += frequencyMap[formData.expressingThoughtsDifficulty] || 0;
    engineeredFeatures.learning_raw_score = learningScore;

    if (formData.primaryConcern === 'learning') {
      const { level, summaryInterpretation, fullInterpretation } = getPerformanceLevelAndColor(learningScore, 'learning');
      summaryTextArray = summaryInterpretation;
      fullTextArray = fullInterpretation;
      identifiedConcernsForSession.push(`Learning & Memory (${level.split(' ')[0]})`);
      performanceLevelForPrimaryConcern = level;
    }

    if (identifiedConcernsForSession.length === 0 && formData.primaryConcern) {
      const { level, summaryInterpretation, fullInterpretation } = getPerformanceLevelAndColor(0, formData.primaryConcern);
      const cleanedConcern = formData.primaryConcern.replace(/([A-Z])/g, ' $1').trim();
      identifiedConcernsForSession.push(`${cleanedConcern} (${level.split(' ')[0]})`);
      performanceLevelForPrimaryConcern = level;
      summaryTextArray = summaryInterpretation;
      fullTextArray = fullInterpretation;
    } else if (identifiedConcernsForSession.length === 0 && !formData.primaryConcern) {
      identifiedConcernsForSession.push('General Well-being (Alpha)');
      performanceLevelForPrimaryConcern = 'Alpha Level Performance';
      summaryTextArray = ['Please select a primary concern to get a tailored assessment.'];
      fullTextArray = summaryTextArray;
    }

    const currentResult = {
      rawResponses: formData,
      engineeredFeatures,
      performanceLevel: performanceLevelForPrimaryConcern
    };
    setAssessmentResult(currentResult);

    const disclaimerPoint = 'This is a preliminary self-assessment and not a clinical diagnosis. The information provided here is for informational purposes only and should not be considered a substitute for professional medical advice, diagnosis, or treatment.';

    setSummaryRecommendation(summaryTextArray.map(s => s.charAt(0).toUpperCase() + s.slice(1)));
    setRecommendations([...fullTextArray.map(s => s.charAt(0).toUpperCase() + s.slice(1)), disclaimerPoint]);

    if (isFirebaseReady) {
      saveAssessmentToFirestore({
        primaryConcern: formData.primaryConcern,
        responses: formData,
        scores: engineeredFeatures,
        recommendations: [...fullTextArray, disclaimerPoint],
        performanceLevel: performanceLevelForPrimaryConcern,
      });
    }
  };

  const handleFormSubmit = () => {
    if (!primaryConcern) {
      Alert.alert('Required', 'Please select a primary concern.');
      return;
    }

    // Validate based on selected concern
    if (primaryConcern === 'focus') {
      if (!difficultyConcentratingFrequency || !mindWanderingFrequency || 
          !taskCompletionDifficulty || !organizingTasksDifficulty) {
        Alert.alert('Required', 'Please answer all Focus & Attention questions.');
        return;
      }
    } else if (primaryConcern === 'anxietyDepression') {
      if (!worryIntensity || !racingThoughtsFrequency || 
          !sadnessDurationFrequency || !pleasureLossDegree || !fatigueLevel) {
        Alert.alert('Required', 'Please answer all Anxiety & Depression questions.');
        return;
      }
    } else if (primaryConcern === 'learning') {
      if (!recentMemoryIssues || !followingInstructionsDifficulty || 
          !newSkillLearningDifficulty || !expressingThoughtsDifficulty) {
        Alert.alert('Required', 'Please answer all Learning & Memory questions.');
        return;
      }
    }

    setShowFullInterpretation(false);
    analyzeResponses({
      primaryConcern,
      difficultyConcentratingFrequency,
      mindWanderingFrequency,
      taskCompletionDifficulty,
      organizingTasksDifficulty,
      worryIntensity: parseInt(worryIntensity) || null,
      racingThoughtsFrequency,
      sadnessDurationFrequency,
      pleasureLossDegree: parseInt(pleasureLossDegree) || null,
      fatigueLevel: parseInt(fatigueLevel) || null,
      recentMemoryIssues,
      followingInstructionsDifficulty,
      newSkillLearningDifficulty,
      expressingThoughtsDifficulty,
    });
  };

  const RadioButton = ({ label, value, selectedValue, onSelect }) => {
    return (
      <TouchableOpacity
        style={styles.radioContainer}
        onPress={() => onSelect(value)}
        activeOpacity={0.7}
      >
        <View style={[
          styles.radioCircle,
          selectedValue === value && styles.radioCircleSelected
        ]}>
          {selectedValue === value && <View style={styles.radioInner} />}
        </View>
        <Text style={styles.radioLabel}>{label}</Text>
      </TouchableOpacity>
    );
  };

  const getChartData = (concernType, currentScores) => {
    if (!concernType || !currentScores) return null;

    let scoreKey = '';
    let maxScore = 0;

    switch (concernType) {
      case 'focus':
        scoreKey = 'focus_raw_score';
        maxScore = 16;
        break;
      case 'anxietyDepression':
        scoreKey = 'anxietyDepression_raw_score';
        maxScore = 20;
        break;
      case 'learning':
        scoreKey = 'learning_raw_score';
        maxScore = 16;
        break;
      default:
        return null;
    }

    const currentScore = currentScores[scoreKey] || 0;
    const { betaThreshold, gammaThreshold } = getPerformanceLevelAndColor(currentScore, concernType);

    return {
      labels: ['Alpha', 'Beta', 'Gamma', 'Your Score'],
      datasets: [{
        data: [betaThreshold, gammaThreshold - betaThreshold, maxScore - gammaThreshold + 1, currentScore]
      }]
    };
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.contentContainer}>
        <Text style={styles.title}>Cognitive Self-Assessment</Text>
        <Text style={styles.intro}>
          Please answer the following questions to help us understand your primary concerns.
          Your responses will help tailor recommendations.
        </Text>

        {firebaseError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {firebaseError}</Text>
            <Text style={styles.errorSubtext}>
              Please ensure you are connected to the internet and refresh if the issue persists.
            </Text>
          </View>
        )}

        {/* Primary Concern Selection */}
        <View style={styles.formSection}>
          <Text style={styles.formLabel}>What is your primary concern?</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={primaryConcern}
              onValueChange={(value) => setPrimaryConcern(value)}
              style={styles.picker}
            >
              <Picker.Item label="Select an area" value="" />
              <Picker.Item label="Focus & Attention" value="focus" />
              <Picker.Item label="Anxiety & Depression" value="anxietyDepression" />
              <Picker.Item label="Learning & Memory" value="learning" />
            </Picker>
          </View>
        </View>

        {/* Focus & Attention Questions */}
        {primaryConcern === 'focus' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>🧠 Focus & Attention</Text>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How often do you experience difficulty concentrating on tasks?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton
                  label="Rarely"
                  value="rarely"
                  selectedValue={difficultyConcentratingFrequency}
                  onSelect={setDifficultyConcentratingFrequency}
                />
                <RadioButton
                  label="Sometimes"
                  value="sometimes"
                  selectedValue={difficultyConcentratingFrequency}
                  onSelect={setDifficultyConcentratingFrequency}
                />
                <RadioButton
                  label="Often"
                  value="often"
                  selectedValue={difficultyConcentratingFrequency}
                  onSelect={setDifficultyConcentratingFrequency}
                />
                <RadioButton
                  label="Very Often"
                  value="veryOften"
                  selectedValue={difficultyConcentratingFrequency}
                  onSelect={setDifficultyConcentratingFrequency}
                />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How frequently does your mind wander during conversations or tasks?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Rarely" value="rarely" selectedValue={mindWanderingFrequency} onSelect={setMindWanderingFrequency} />
                <RadioButton label="Sometimes" value="sometimes" selectedValue={mindWanderingFrequency} onSelect={setMindWanderingFrequency} />
                <RadioButton label="Often" value="often" selectedValue={mindWanderingFrequency} onSelect={setMindWanderingFrequency} />
                <RadioButton label="Very Often" value="veryOften" selectedValue={mindWanderingFrequency} onSelect={setMindWanderingFrequency} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How difficult is it for you to complete tasks once started?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Not Difficult" value="notDifficult" selectedValue={taskCompletionDifficulty} onSelect={setTaskCompletionDifficulty} />
                <RadioButton label="Slightly Difficult" value="slightlyDifficult" selectedValue={taskCompletionDifficulty} onSelect={setTaskCompletionDifficulty} />
                <RadioButton label="Moderately Difficult" value="moderatelyDifficult" selectedValue={taskCompletionDifficulty} onSelect={setTaskCompletionDifficulty} />
                <RadioButton label="Very Difficult" value="veryDifficult" selectedValue={taskCompletionDifficulty} onSelect={setTaskCompletionDifficulty} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How well do you manage to organize tasks and prioritize them?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Very Well" value="notDifficult" selectedValue={organizingTasksDifficulty} onSelect={setOrganizingTasksDifficulty} />
                <RadioButton label="Fairly Well" value="slightlyDifficult" selectedValue={organizingTasksDifficulty} onSelect={setOrganizingTasksDifficulty} />
                <RadioButton label="With Some Difficulty" value="moderatelyDifficult" selectedValue={organizingTasksDifficulty} onSelect={setOrganizingTasksDifficulty} />
                <RadioButton label="Very Difficult" value="veryDifficult" selectedValue={organizingTasksDifficulty} onSelect={setOrganizingTasksDifficulty} />
              </View>
            </View>
          </View>
        )}

        {/* Anxiety & Depression Questions */}
        {primaryConcern === 'anxietyDepression' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>☁️ Anxiety & Depression</Text>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                On a scale of 1-5, how intense are your worries (1=minimal, 5=overwhelming)?
              </Text>
              <View style={styles.scaleContainer}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.scaleButton,
                      worryIntensity === String(num) && styles.scaleButtonSelected
                    ]}
                    onPress={() => setWorryIntensity(String(num))}
                  >
                    <Text style={[
                      styles.scaleButtonText,
                      worryIntensity === String(num) && styles.scaleButtonTextSelected
                    ]}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How often do you experience racing thoughts or an inability to calm your mind?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Rarely" value="rarely" selectedValue={racingThoughtsFrequency} onSelect={setRacingThoughtsFrequency} />
                <RadioButton label="Sometimes" value="sometimes" selectedValue={racingThoughtsFrequency} onSelect={setRacingThoughtsFrequency} />
                <RadioButton label="Often" value="often" selectedValue={racingThoughtsFrequency} onSelect={setRacingThoughtsFrequency} />
                <RadioButton label="Very Often" value="veryOften" selectedValue={racingThoughtsFrequency} onSelect={setRacingThoughtsFrequency} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How often do you feel sad, down, or hopeless, even for prolonged periods?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Rarely/Never" value="rarely" selectedValue={sadnessDurationFrequency} onSelect={setSadnessDurationFrequency} />
                <RadioButton label="Sometimes (brief)" value="sometimes" selectedValue={sadnessDurationFrequency} onSelect={setSadnessDurationFrequency} />
                <RadioButton label="More than 2 weeks" value="moreThanTwoWeeks" selectedValue={sadnessDurationFrequency} onSelect={setSadnessDurationFrequency} />
                <RadioButton label="Almost daily" value="almostDaily" selectedValue={sadnessDurationFrequency} onSelect={setSadnessDurationFrequency} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                On a scale of 1-5, how much do you experience a loss of pleasure (1=minimal, 5=complete loss)?
              </Text>
              <View style={styles.scaleContainer}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.scaleButton,
                      pleasureLossDegree === String(num) && styles.scaleButtonSelected
                    ]}
                    onPress={() => setPleasureLossDegree(String(num))}
                  >
                    <Text style={[
                      styles.scaleButtonText,
                      pleasureLossDegree === String(num) && styles.scaleButtonTextSelected
                    ]}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                On a scale of 1-5, how severe is your fatigue (1=minimal, 5=severe)?
              </Text>
              <View style={styles.scaleContainer}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.scaleButton,
                      fatigueLevel === String(num) && styles.scaleButtonSelected
                    ]}
                    onPress={() => setFatigueLevel(String(num))}
                  >
                    <Text style={[
                      styles.scaleButtonText,
                      fatigueLevel === String(num) && styles.scaleButtonTextSelected
                    ]}>
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Learning & Memory Questions */}
        {primaryConcern === 'learning' && (
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>📚 Learning & Memory</Text>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How often do you have trouble remembering recent events or new information?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Rarely" value="rarely" selectedValue={recentMemoryIssues} onSelect={setRecentMemoryIssues} />
                <RadioButton label="Sometimes" value="sometimes" selectedValue={recentMemoryIssues} onSelect={setRecentMemoryIssues} />
                <RadioButton label="Often" value="often" selectedValue={recentMemoryIssues} onSelect={setRecentMemoryIssues} />
                <RadioButton label="Very Often" value="veryOften" selectedValue={recentMemoryIssues} onSelect={setRecentMemoryIssues} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How difficult is it for you to follow multi-step instructions?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Not Difficult" value="notDifficult" selectedValue={followingInstructionsDifficulty} onSelect={setFollowingInstructionsDifficulty} />
                <RadioButton label="Slightly Difficult" value="slightlyDifficult" selectedValue={followingInstructionsDifficulty} onSelect={setFollowingInstructionsDifficulty} />
                <RadioButton label="Moderately Difficult" value="moderatelyDifficult" selectedValue={followingInstructionsDifficulty} onSelect={setFollowingInstructionsDifficulty} />
                <RadioButton label="Very Difficult" value="veryDifficult" selectedValue={followingInstructionsDifficulty} onSelect={setFollowingInstructionsDifficulty} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How easily do you learn new skills or adapt to new routines?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Very Easily" value="notDifficult" selectedValue={newSkillLearningDifficulty} onSelect={setNewSkillLearningDifficulty} />
                <RadioButton label="Fairly Easily" value="slightlyDifficult" selectedValue={newSkillLearningDifficulty} onSelect={setNewSkillLearningDifficulty} />
                <RadioButton label="With Some Difficulty" value="moderatelyDifficult" selectedValue={newSkillLearningDifficulty} onSelect={setNewSkillLearningDifficulty} />
                <RadioButton label="Very Difficult" value="veryDifficult" selectedValue={newSkillLearningDifficulty} onSelect={setNewSkillLearningDifficulty} />
              </View>
            </View>

            <View style={styles.questionGroup}>
              <Text style={styles.questionLabel}>
                How often do you struggle to express your thoughts clearly?
              </Text>
              <View style={styles.radioGroup}>
                <RadioButton label="Rarely" value="rarely" selectedValue={expressingThoughtsDifficulty} onSelect={setExpressingThoughtsDifficulty} />
                <RadioButton label="Sometimes" value="sometimes" selectedValue={expressingThoughtsDifficulty} onSelect={setExpressingThoughtsDifficulty} />
                <RadioButton label="Often" value="often" selectedValue={expressingThoughtsDifficulty} onSelect={setExpressingThoughtsDifficulty} />
                <RadioButton label="Very Often" value="veryOften" selectedValue={expressingThoughtsDifficulty} onSelect={setExpressingThoughtsDifficulty} />
              </View>
            </View>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, !primaryConcern && styles.submitButtonDisabled]}
          onPress={handleFormSubmit}
          disabled={!primaryConcern}
        >
          <Text style={styles.submitButtonText}>Get Assessment</Text>
        </TouchableOpacity>

        {/* Results Section */}
        {assessmentResult && (
          <View style={[
            styles.resultsContainer,
            assessmentResult.performanceLevel.toLowerCase().includes('alpha') && styles.resultsAlpha,
            assessmentResult.performanceLevel.toLowerCase().includes('beta') && styles.resultsBeta,
            assessmentResult.performanceLevel.toLowerCase().includes('gamma') && styles.resultsGamma,
          ]}>
            <View style={styles.divider} />
            <Text style={styles.resultsTitle}>Your Assessment Results</Text>

            {/* Chart */}
            {getChartData(primaryConcern, assessmentResult.engineeredFeatures) && (
              <View style={styles.chartContainer}>
                <BarChart
                  data={getChartData(primaryConcern, assessmentResult.engineeredFeatures)}
                  width={screenWidth - 80}
                  height={220}
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(195, 163, 107, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                      borderRadius: 16,
                    },
                    propsForBackgroundLines: {
                      strokeDasharray: '',
                      stroke: 'rgba(0,0,0,0.1)',
                    },
                  }}
                  style={styles.chart}
                  fromZero
                  showValuesOnTopOfBars
                />
              </View>
            )}

            {/* Interpretations */}
            <View style={[
              styles.interpretationsContainer,
              assessmentResult.performanceLevel.toLowerCase().includes('alpha') && styles.interpretationsAlpha,
              assessmentResult.performanceLevel.toLowerCase().includes('beta') && styles.interpretationsBeta,
              assessmentResult.performanceLevel.toLowerCase().includes('gamma') && styles.interpretationsGamma,
            ]}>
              <Text style={styles.interpretationsTitle}>Interpretation:</Text>
              <View style={styles.interpretationsList}>
                {summaryRecommendation.map((point, index) => (
                  <Text key={index} style={styles.interpretationPoint}>• {point}</Text>
                ))}
                {!showFullInterpretation && recommendations.length > summaryRecommendation.length && (
                  <TouchableOpacity
                    style={styles.readMoreButton}
                    onPress={() => setShowFullInterpretation(true)}
                  >
                    <Text style={styles.readMoreButtonText}>Read More</Text>
                  </TouchableOpacity>
                )}
                {showFullInterpretation && recommendations.slice(summaryRecommendation.length).map((point, index) => (
                  <Text key={`full-${index}`} style={styles.interpretationPoint}>• {point}</Text>
                ))}
                {showFullInterpretation && (
                  <TouchableOpacity
                    style={styles.readMoreButton}
                    onPress={() => setShowFullInterpretation(false)}
                  >
                    <Text style={styles.readMoreButtonText}>Show Less</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Find Therapist Button */}
            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => navigation.navigate('FindTherapist')}
            >
              <Text style={styles.bookButtonText}>Find a Therapist</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eaf6f9',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#194b45',
    textAlign: 'center',
    marginBottom: 15,
    marginTop: 20,
  },
  intro: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#ef9a9a',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  errorText: {
    color: '#d32f2f',
    fontWeight: '600',
    marginBottom: 5,
  },
  errorSubtext: {
    color: '#d32f2f',
    fontSize: 13,
  },
  formSection: {
    backgroundColor: '#fcfdfe',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5eff2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#194b45',
    marginBottom: 10,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#cce0e8',
    borderRadius: 10,
    backgroundColor: '#f9fcfe',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#194b45',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#a7d9d1',
  },
  questionGroup: {
    marginBottom: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e6eb',
    borderStyle: 'dashed',
  },
  questionLabel: {
    fontSize: 15,
    color: '#495057',
    marginBottom: 12,
    lineHeight: 21,
  },
  radioGroup: {
    marginTop: 5,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#c3a36b',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioCircleSelected: {
    borderColor: '#c3a36b',
    backgroundColor: '#c3a36b',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  radioLabel: {
    fontSize: 15,
    color: '#495057',
  },
  scaleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  scaleButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#cce0e8',
    backgroundColor: '#f9fcfe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleButtonSelected: {
    borderColor: '#c3a36b',
    backgroundColor: '#c3a36b',
  },
  scaleButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#495057',
  },
  scaleButtonTextSelected: {
    color: 'white',
  },
  submitButton: {
    backgroundColor: '#c3a36b',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#c3a36b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#d4d4d4',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  resultsContainer: {
    backgroundColor: '#f5fafd',
    padding: 25,
    borderRadius: 15,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#d8eef7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  resultsAlpha: {
    backgroundColor: '#e9ffe9',
    borderColor: '#b3e6b3',
  },
  resultsBeta: {
    backgroundColor: '#fffaf0',
    borderColor: '#ffedcc',
  },
  resultsGamma: {
    backgroundColor: '#fff0f0',
    borderColor: '#ffcccc',
  },
  divider: {
    height: 2,
    backgroundColor: '#c3a36b',
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#194b45',
    textAlign: 'center',
    marginBottom: 20,
  },
  chartContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  chart: {
    borderRadius: 16,
  },
  interpretationsContainer: {
    marginBottom: 20,
    backgroundColor: '#fefcf9',
    borderWidth: 1,
    borderColor: '#e0d4c1',
    padding: 15,
    borderRadius: 10,
  },
  interpretationsAlpha: {
    backgroundColor: '#e9ffe9',
    borderColor: '#b3e6b3',
  },
  interpretationsBeta: {
    backgroundColor: '#fffaf0',
    borderColor: '#ffedcc',
  },
  interpretationsGamma: {
    backgroundColor: '#fff0f0',
    borderColor: '#ffcccc',
  },
  interpretationsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#194b45',
    textAlign: 'center',
    marginBottom: 15,
  },
  interpretationsList: {
    paddingHorizontal: 5,
  },
  interpretationPoint: {
    fontSize: 14,
    color: '#3e444a',
    lineHeight: 22,
    marginBottom: 10,
  },
  readMoreButton: {
    backgroundColor: '#c3a36b',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#c3a36b',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 3,
  },
  readMoreButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  bookButton: {
    backgroundColor: '#c3a36b',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#c3a36b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 5,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default SelfAssmnt;