import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
	apiKey: 'AIzaSyB0Ynz4d4ilmqbKKvRneYVoxztg0S2yUEQ',
	authDomain: 'zadanie-zapros-k-serveru.firebaseapp.com',
	databaseURL:
		'https://zadanie-zapros-k-serveru-default-rtdb.europe-west1.firebasedatabase.app/',
	projectId: 'zadanie-zapros-k-serveru',
	storageBucket: 'zadanie-zapros-k-serveru.appspot.com',
	messagingSenderId: '120129593724',
	appId: '1:120129593724:web:5cfe38f2da20533ba6c4f9',
	measurementId: 'G-G4WK9C873L',
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db };
