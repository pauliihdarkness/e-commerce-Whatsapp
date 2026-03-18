
const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs } = require("firebase/firestore");
require('dotenv').config({ path: 'c:/Users/Ladyt/Desktop/Arneses/Cliente/.env' });

const firebaseConfig = {
    apiKey: process.env.VITE_FIREBASE_API_KEY,
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkStatus() {
    try {
        const querySnapshot = await getDocs(collection(db, "businesses"));
        if (querySnapshot.empty) {
            console.log("No businesses found.");
            return;
        }
        console.log("--- BUSINESS STATUS REVIEW ---");
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            console.log(`ID: ${doc.id}`);
            console.log(`Name: ${data.name || 'N/A'}`);
            console.log(`Slug: ${data.slug || 'N/A'}`);
            console.log(`Active: ${data.active !== undefined ? data.active : 'FIELD MISSING'}`);
            console.log(`Plan: ${data.plan || 'FIELD MISSING'}`);
            console.log(`Phone: ${data.whatsapp || data.phone || 'FIELD MISSING'}`);
            console.log(`Email: ${data.email || 'FIELD MISSING'}`);
            console.log("Full Data:", JSON.stringify(data, null, 2));
            console.log("------------------------------");
        });
    } catch (error) {
        console.error("Error fetching businesses:", error);
    }
}

checkStatus().catch(console.error);
