import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { FirebaseProvider } from './contexts/FirebaseContext';

import SplashScreen from './components/SplashScreen';
// import Welcome from './pages/Welcome';
import Login from './pages/login';
import Signup from './pages/Signup';
import EEGConnection from './pages/EEGConnection';
import LiveEEG from './pages/LiveEEG';
import Performance from './pages/Performance';
// import Contact from './pages/Contact';
// import Services from './pages/Services';
// import HowItWorks from './pages/HowItWorks';

import SelfAssmnt from './components/SelfAssmnt';
import UserDashboard from './components/UserDashboard';
import TherapistDashboard from './components/TherapistDashboard';
import TherapistManageProfile from './pages/TherapistManageProfile';
import Onboarding from './components/Onboarding';
import TherapistSelection from './components/TherapistSelection';
import FindTherapist from './components/FindTherapist';
import ManageProfile from './components/ManageProfile';
import ViewProfilePage from './pages/ViewProfilePage';
import StartNewSession from './components/StartNewSession';
import TherapistPatientsList from './components/TherapistPatientsList';
import TherapistSchedule from './components/TherapistSchedule';
import TherapistProfileView from './pages/TherapistProfileView';
import SessionHistory from './components/SessionHistory';
import SessionDetail from './components/SessionDetail';
import MyBookings from './pages/MyBookings';
import PatientSessionDetails from './components/PatientSessionDetails';
import TherapistSessionOverview from './components/TherapistSessionOverview';
import GameReport from './components/GameReport';

const Stack = createStackNavigator();

export default function App() {
  return (
    <FirebaseProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="SplashScreen"
          screenOptions={{
            headerShown: true,
            headerStyle: { backgroundColor: '#466e6a' },
            headerTintColor: '#f0f8f5',
            headerTitleStyle: { color: '#f0f8f5' },
          }}
        >
        <Stack.Screen name="SplashScreen" component={SplashScreen} options={{ headerShown: false }} />
        {/* <Stack.Screen name="Welcome" component={Welcome} /> */}
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Signup" component={Signup} />
        <Stack.Screen name="EEGConnection" component={EEGConnection} />
        <Stack.Screen name="LiveEEG" component={LiveEEG} />
        <Stack.Screen name="Performance" component={Performance} />
        {/* <Stack.Screen name="Contact" component={Contact} />
        <Stack.Screen name="Services" component={Services} /> */}
        {/* <Stack.Screen name="HowItWorks" component={HowItWorks} /> */}
        <Stack.Screen name="SelfAssmnt" component={SelfAssmnt} />
        <Stack.Screen name="UserDashboard" component={UserDashboard} />
        <Stack.Screen name="TherapistDashboard" component={TherapistDashboard} />
        <Stack.Screen name="TherapistManageProfile" component={TherapistManageProfile} />
        <Stack.Screen name="Onboarding" component={Onboarding} />
        <Stack.Screen name="TherapistSelection" component={TherapistSelection} />
        <Stack.Screen name="FindTherapist" component={FindTherapist} />
        <Stack.Screen name="ManageProfile" component={ManageProfile} />
        <Stack.Screen name="ViewProfilePage" component={ViewProfilePage} />
        <Stack.Screen name="StartNewSession" component={StartNewSession} />
        <Stack.Screen name="TherapistPatientsList" component={TherapistPatientsList} />
        <Stack.Screen name="TherapistSchedule" component={TherapistSchedule} />
        <Stack.Screen name="TherapistProfileView" component={TherapistProfileView} />
        <Stack.Screen name="SessionHistory" component={SessionHistory} />
        <Stack.Screen name="SessionDetail" component={SessionDetail} />
        <Stack.Screen name="MyBookings" component={MyBookings} />
        <Stack.Screen name="PatientSessionDetails" component={PatientSessionDetails} />
        <Stack.Screen name="TherapistSessionOverview" component={TherapistSessionOverview} />
        <Stack.Screen name="GameReport" component={GameReport} />
      </Stack.Navigator>
    </NavigationContainer>
    </FirebaseProvider>
  );
}
