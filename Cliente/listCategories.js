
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

async function listCategories(businessId) {
    try {
        const categoriesRef = collection(db, "businesses", businessId, "categories");
        const snapshot = await getDocs(categoriesRef);

        console.log(`--- CATEGORIES FOR BUSINESS: ${businessId} ---`);
        snapshot.forEach(doc => {
            console.log(`ID: ${doc.id}`);
            console.log(JSON.stringify(doc.data(), null, 2));
            console.log("------------------------");
        });
    } catch (error) {
        console.error("Error fetching categories:", error);
    }
}

// PaulaDark business ID from previous list: AuNvazp1DJEbjKMCv39o
listCategories("AuNvazp1DJEbjKMCv39o").catch(console.error);
