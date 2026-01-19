// import React, { useState, useEffect } from "react";
// import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from "react-native";
// import { useNavigation } from '@react-navigation/native';

// const Welcome = () => {
//   const [titleText, setTitleText] = useState("");
//   const [cursorVisible, setCursorVisible] = useState(true);
//   const fullTitle = "Mastering The Mind By Reframing Reality";
//   const typingSpeed = 100; // milliseconds
//   const navigation = useNavigation();

//   useEffect(() => {
//     let i = 0;
//     const typingInterval = setInterval(() => {
//       if (i < fullTitle.length) {
//         setTitleText(fullTitle.substring(0, i + 1));
//         i++;
//       } else {
//         clearInterval(typingInterval);
//         setCursorVisible(false); // Hide cursor after typing
//       }
//     }, typingSpeed);

//     return () => clearInterval(typingInterval); // Cleanup on unmount
//   }, []);

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       <View style={styles.content}>
//         <Text style={[styles.title, { borderRightWidth: cursorVisible ? 2 : 0, borderRightColor: 'white' }]}>
//           {titleText}
//         </Text>
//         <Text style={styles.subtitle}>"Train Your Brain, Transform Your Life"</Text>
//         <Text style={styles.description}>
//           Experience real-time brain training with engaging neurofeedback games.
//         </Text>
//         <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Signup')}>
//           <Text style={styles.buttonText}>Sign Up Now</Text>
//         </TouchableOpacity>
//       </View>

//       <View style={styles.featuresSection}>
//         <Text style={styles.sectionTitle}>Key Features</Text>
//         <View style={styles.featuresGrid}>
//           <View style={styles.featureItem}>
//             <Image source={{ uri: 'https://img.icons8.com/material-outlined/48/33776b/controller.png' }} style={styles.featureIcon} />
//             <Text style={styles.featureTitle}>Gamified Therapy</Text>
//             <Text style={styles.featureDescription}>
//               Engage in interactive and fun games designed to make your therapy sessions more enjoyable and effective.
//             </Text>
//           </View>
//           <View style={styles.featureItem}>
//             <Image source={{ uri: 'https://img.icons8.com/material-outlined/48/33776b/brain.png' }} style={styles.featureIcon} />
//             <Text style={styles.featureTitle}>Neurofeedback Monitoring</Text>
//             <Text style={styles.featureDescription}>
//               Experience real-time monitoring of your brain activity, providing valuable insights to optimize your training.
//             </Text>
//           </View>
//           <View style={styles.featureItem}>
//             <Image source={{ uri: 'https://img.icons8.com/material-outlined/48/33776b/user.png' }} style={styles.featureIcon} />
//             <Text style={styles.featureTitle}>Personalized Training</Text>
//             <Text style={styles.featureDescription}>
//               Receive tailored training programs based on your unique brain patterns and goals.
//             </Text>
//           </View>
//         </View>
//       </View>
//     </ScrollView>
//   );
// };

// export default Welcome;

// const styles = StyleSheet.create({
//   container: {
//     flexGrow: 1,
//     backgroundColor: '#688580',
//     padding: 20,
//   },
//   content: {
//     alignItems: 'center',
//     marginBottom: 40,
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#f0f8f5',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   subtitle: {
//     fontSize: 18,
//     color: '#bca071',
//     textAlign: 'center',
//     marginBottom: 20,
//     fontStyle: 'italic',
//   },
//   description: {
//     fontSize: 16,
//     color: '#f0f8f5',
//     textAlign: 'center',
//     marginBottom: 30,
//   },
//   button: {
//     backgroundColor: '#bca071',
//     padding: 15,
//     borderRadius: 30,
//     elevation: 4,
//   },
//   buttonText: {
//     color: '#333',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   featuresSection: {
//     backgroundColor: '#466e6a',
//     padding: 20,
//     borderRadius: 12,
//     elevation: 8,
//   },
//   sectionTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#f0f8f5',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   featuresGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-around',
//   },
//   featureItem: {
//     width: '45%',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   featureIcon: {
//     width: 48,
//     height: 48,
//     marginBottom: 10,
//   },
//   featureTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#f0f8f5',
//     textAlign: 'center',
//     marginBottom: 10,
//   },
//   featureDescription: {
//     fontSize: 14,
//     color: '#f0f8f5',
//     textAlign: 'center',
//   },
// });

