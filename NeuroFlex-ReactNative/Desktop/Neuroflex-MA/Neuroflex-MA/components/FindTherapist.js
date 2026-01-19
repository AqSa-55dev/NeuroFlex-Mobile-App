import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const { width } = Dimensions.get('window');

const FindTherapistScreen = ({ navigation }) => {
  const [therapists, setTherapists] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(true);

  const getInitials = useCallback((name = '') => {
    const parts = name.split(' ').filter(Boolean);
    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0][0];
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, []);

  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        const q = query(
          collection(db, 'users'),
          where('role', '==', 'therapist'),
          where('isPublic', '==', true)
        );

        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        setTherapists(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTherapists();
  }, []);

  const filtered = therapists
    .filter(t =>
      t.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'rating')
        return (b.averageRating || 0) - (a.averageRating || 0);
      if (sortBy === 'experience')
        return (b.yearsExperience || 0) - (a.yearsExperience || 0);
      return (a.fullName || '').localeCompare(b.fullName || '');
    });

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find a Therapist</Text>

      <TextInput
        placeholder="Search by name"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={styles.search}
      />

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.profilePhotoUrl ? (
              <Image source={{ uri: item.profilePhotoUrl }} style={styles.photo} />
            ) : (
              <View style={styles.placeholder}>
                <Text style={styles.initials}>{getInitials(item.fullName)}</Text>
              </View>
            )}

            <View style={styles.info}>
              <Text style={styles.name}>{item.fullName}</Text>
              <Text style={styles.sub}>{item.designation}</Text>
              <Text style={styles.meta}>
                {item.specializations?.join(', ') || 'N/A'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={() =>
                navigation.navigate('TherapistProfileView', {
                  therapist: item,
                })
              }
            >
              <Text style={styles.buttonText}>View Profile</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

export default FindTherapistScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b1cbc7',
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#194b45',
    textAlign: 'center',
    marginBottom: 16,
  },
  search: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    alignItems: 'center',
  },
  photo: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
  },
  placeholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  initials: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#555',
  },
  info: {
    alignItems: 'center',
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#194b45',
  },
  sub: {
    fontSize: 14,
    color: '#666',
  },
  meta: {
    fontSize: 13,
    color: '#268b7d',
  },
  button: {
    marginTop: 10,
    backgroundColor: '#c3a36b',
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
