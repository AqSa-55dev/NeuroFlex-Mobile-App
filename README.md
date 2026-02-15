🧠 NeuroFlex – Mental Health Therapy App

NeuroFlex is a modern mental health therapy management mobile application built using React Native (Expo) and Firebase.

It allows patients to book therapy sessions and therapists to manage requests in an organized and efficient way.

🚀 Features
👤 Patient Panel

Secure Login & Signup

View therapist profiles

Book therapy sessions

Add session reason, date, and time

Track booking status (Pending / Accepted / Rejected)

🧑‍⚕️ Therapist Panel

View all booking requests

Accept or Reject requests

Accepted sessions sorted by latest

View patient details

Manage session history
📱 App Screenshots
<p align="center">
  <img src="C:\Users\hp\Desktop\React-NeuroFlex\NeuroFlex-ReactNative\Desktop\Neuroflex-MA\Neuroflex-MA\screenshots\Therapist_Schedule.PNG" width="250"/>
  <img src="C:\Users\hp\Desktop\React-NeuroFlex\NeuroFlex-ReactNative\Desktop\Neuroflex-MA\Neuroflex-MA\screenshots\Patient_List.PNG" width="250"/>
</p>
🛠 Tech Stack
Technology	Purpose
React Native (Expo)	Mobile App Development
Firebase Authentication	User Login System
Firestore Database	Real-time Data Storage
React Navigation	App Navigation
JavaScript (ES6)	Programming Language
🔐 Login Screen

📅 Booking Screen

📋 Therapist Dashboard

🏗 System Architecture
User (Patient/Therapist)
        ↓
React Native (Frontend)
        ↓
Firebase Authentication
        ↓
Firestore Database

📂 Firestore Structure
users collection
users
   └── userId
        ├── name
        ├── email
        ├── role (patient / therapist)

bookings collection
bookings
   └── bookingId
        ├── patientId
        ├── therapistId
        ├── reason
        ├── date
        ├── time
        ├── status (pending / accepted / rejected)
        ├── createdAt
        ├── acceptedAt

🌟 Future Enhancements

Push Notifications

Video Consultation Integration

Online Payments

Therapist Rating System

AI-based mental health suggestions

Session analytics dashboard

🎓 Academic Value

This project demonstrates:

Real-time database integration

Authentication system

Role-based access control

State management

Sorting and filtering logic

Production-level Firebase usage

👩‍💻 Author

Aqsa
Computer Science Student
Final Year Project – NeuroFlex

📜 License

This project is developed for educational purposes.
