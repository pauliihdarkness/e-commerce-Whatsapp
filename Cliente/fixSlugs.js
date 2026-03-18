
const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, updateDoc, doc } = require("firebase/firestore");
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

async function fixSlugs() {
    try {
        const querySnapshot = await getDocs(collection(db, "businesses"));
        if (querySnapshot.empty) {
            console.log("No businesses found.");
            return;
        }

        console.log("--- UPDATING SLUGS TO LOWERCASE ---");
        for (const document of querySnapshot.docs) {
            const data = document.data();
            const originalSlug = data.slug || "";
            const lowerSlug = originalSlug.toLowerCase();

            if (originalSlug !== lowerSlug) {
                console.log(`Updating ID: ${document.id} (${data.name})`);
                console.log(`  From: ${originalSlug} -> To: ${lowerSlug}`);
                await updateDoc(doc(db, "businesses", document.id), {
                    slug: lowerSlug
                });
            } else {
                console.log(`Slug already lowercase for ID: ${document.id} (${originalSlug})`);
            }
        }
        console.log("--- UPDATE COMPLETED ---");
    } catch (error) {
        console.error("Error updating slugs:", error);
    }
}

fixSlugs().catch(console.error);
