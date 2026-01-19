import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyB9WUxUzpigfadpCnzG0HHLk9OCXnfdxFM',
  authDomain: 'neuroflex-d55ab.firebaseapp.com',
  projectId: 'neuroflex-d55ab',
  storageBucket: 'neuroflex-d55ab.firebasestorage.app',
  messagingSenderId: '258876588783',
  appId: '1:258876588783:web:b91fcb33e1552ea5dd511a',
  measurementId: 'G-J5H3TDX5SF',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);