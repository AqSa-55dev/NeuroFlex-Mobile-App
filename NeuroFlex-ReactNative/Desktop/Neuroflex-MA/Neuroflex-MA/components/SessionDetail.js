// src/components/SessionDetail.js
import React from 'react';
import { useRoute, useNavigation } from '@react-navigation/native';

const SessionDetail = () => {
  const { id } = useRoute().params; // Get the session ID from the URL
  const navigation = useNavigation();

  // In a real application, you would fetch the specific session data here
  // using the 'id' from Firebase. For now, it's a placeholder.

  return (
    <div className="session-detail-container">
      <h1>Session Details</h1>
      <p>Displaying details for Session ID: **{id}**</p>
      <p>This page will fetch and show all stored data for this specific session,
         including full AI summary, detailed metrics, etc.</p>
      {/* Add your detailed session display logic here */}
      <button onClick={() => navigation.navigate('SessionHistory')}>
        Back to Session History
      </button>
    </div>
  );
};

export default SessionDetail;