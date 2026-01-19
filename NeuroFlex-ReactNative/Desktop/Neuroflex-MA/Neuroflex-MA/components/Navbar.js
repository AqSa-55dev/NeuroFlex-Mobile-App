import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Sidebar from './Sidebar';
import { logout } from '../Auth';
import { auth } from '../firebaseConfig';
import { useAuthState } from 'react-firebase-hooks/auth';

const Navbar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigation = useNavigation();
  const [user] = useAuthState(auth);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout(() => navigation.navigate('Login'));
  };

  return (
    <View style={styles.navbar}>
      <View style={styles.navbarContainer}>
        <TouchableOpacity style={styles.menuBtn} onPress={toggleSidebar}>
          <Text style={styles.menuText}>☰</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logo} onPress={() => navigation.navigate('Welcome')}>
          <Image source={require('../assets/logo.png')} style={styles.logoImage} />
          <Text style={styles.logoText}>NEUROFLEX</Text>
        </TouchableOpacity>

        {!sidebarOpen && (
          <View style={styles.navLinks}>
            <TouchableOpacity onPress={() => navigation.navigate('Welcome')}>
              <Text style={styles.navLinkText}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('HowItWorks')}>
              <Text style={styles.navLinkText}>How It Works</Text>
            </TouchableOpacity>
            {user ? (
              <>
                <TouchableOpacity onPress={handleLogout}>
                  <Text style={styles.navLinkText}>Logout</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate(
                      localStorage.getItem('userRole') === 'therapist'
                        ? 'TherapistDashboard'
                        : 'UserDashboard'
                    )
                  }
                >
                  <Text style={styles.navLinkText}>Dashboard</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.navLinkText}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                  <Text style={styles.navLinkText}>Sign Up</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </View>
      {sidebarOpen && <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />}
    </View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  navbarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  menuBtn: {
    padding: 10,
  },
  menuText: {
    fontSize: 18,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    width: 30,
    height: 30,
    marginRight: 5,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  navLinks: {
    flexDirection: 'row',
  },
  navLinkText: {
    marginHorizontal: 10,
    fontSize: 16,
    color: '#007BFF',
  },
});

export default Navbar;