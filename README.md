🧠 NeuroFlex

NeuroFlex is a mental health therapy management mobile application built using React Native and Firebase.
It allows patients to book therapy sessions and therapists to manage session requests easily.

📱 Features
👤 Patient Side

Create account / Login

View therapist profiles

Book therapy sessions

Add reason, date, and time for session

Track session status (Pending / Accepted / Rejected)

🧑‍⚕️ Therapist Side

View all booking requests

Accept or reject session requests

View patient details

See accepted sessions sorted by latest first

Manage upcoming sessions

🛠 Tech Stack

React Native (Expo)

Firebase Authentication

Firebase Firestore

React Navigation

JavaScript (ES6)

📂 Project Structure
NeuroFlex/
│
├── screens/
│   ├── LoginScreen.js
│   ├── SignupScreen.js
│   ├── PatientListScreen.js
│   ├── TherapistDashboard.js
│
├── firebaseConfig.js
├── App.js
└── README.md

📊 Database Structure (Firestore)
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

🎯 Booking Flow

Patient sends booking request → status = pending

Therapist:

Accept → status = accepted

Reject → status = rejected

Accepted sessions appear in Accepted tab sorted by latest.

💡 Future Improvements

Push notifications

Video consultation integration

Payment gateway integration

Session history tracking

Rating system for therapists

👩‍💻 Author

Aqsa
Computer Science Student
Project: Final Year / Academic Project

📜 License

This project is built for educational purposes.
