// Import Firebase functions from the CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyD6yXDHsOaqVplfhsXZV8nWvMuioDulwYg",
    authDomain: "edu-login-4d05f.firebaseapp.com",
    projectId: "edu-login-4d05f",
    storageBucket: "edu-login-4d05f.firebasestorage.app",
    messagingSenderId: "197092856272",
    appId: "1:197092856272:web:a00b0169e46e7d5acca9d5",
    measurementId: "G-TM21CT4GJ9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const googleLoginBtn = document.getElementById('google-login-btn');
const errorMessageEl = document.getElementById('error-message');

// Show loading state on buttons
const showLoading = (button) => {
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Loading...';
    button.disabled = true;
    return originalText;
};

const hideLoading = (button, originalText) => {
    button.innerHTML = originalText;
    button.disabled = false;
};

// --- EVENT LISTENERS FOR LOGIN & SIGNUP PAGES ---

// Handle standard email/password login
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = loginForm.querySelector('button[type="submit"]');
        const originalText = showLoading(button);
        
        const email = loginForm.email.value;
        const password = loginForm.password.value;
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // Add success feedback
            button.innerHTML = '<i class="fas fa-check mr-2"></i> Success!';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            errorMessageEl.textContent = "Error: Invalid email or password.";
            errorMessageEl.classList.add('shake-animation');
            setTimeout(() => errorMessageEl.classList.remove('shake-animation'), 500);
            hideLoading(button, originalText);
        }
    });
}

// Handle new user signup (No OTP)
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const button = signupForm.querySelector('button[type="submit"]');
        const originalText = showLoading(button);
        
        const name = signupForm.name.value;
        const email = signupForm.email.value;
        const password = signupForm.password.value;
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, { displayName: name });
            // Add success feedback
            button.innerHTML = '<i class="fas fa-check mr-2"></i> Account Created!';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            errorMessageEl.textContent = `Error: ${error.message}`;
            errorMessageEl.classList.add('shake-animation');
            setTimeout(() => errorMessageEl.classList.remove('shake-animation'), 500);
            hideLoading(button, originalText);
        }
    });
}

// Handle Google popup login
if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', async () => {
        const originalText = googleLoginBtn.innerHTML;
        googleLoginBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Connecting...';
        googleLoginBtn.disabled = true;
        
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            googleLoginBtn.innerHTML = '<i class="fas fa-check mr-2"></i> Success!';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            errorMessageEl.textContent = `Error: ${error.message}`;
            errorMessageEl.classList.add('shake-animation');
            setTimeout(() => errorMessageEl.classList.remove('shake-animation'), 500);
            googleLoginBtn.innerHTML = originalText;
            googleLoginBtn.disabled = false;
        }
    });
}

// --- AUTH STATE OBSERVER & PAGE PROTECTION ---
onAuthStateChanged(auth, (user) => {
    const protectedPages = ['index.html', 'papers.html', 'timetables.html', 'results.html', 'notices.html', 'contact.html', 'my-account.html'];
    const publicPages = ['login.html', 'signup.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    if (user) {
        // User is signed in.
        if (publicPages.includes(currentPage)) {
            window.location.href = 'index.html';
        }
    } else {
        // User is signed out.
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'login.html';
        }
    }
});