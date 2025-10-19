import { 
    getAuth, 
    onAuthStateChanged, 
    updateProfile,
    updateEmail,
    updatePassword,
    sendPasswordResetEmail,
    deleteUser,
    reauthenticateWithCredential,
    EmailAuthProvider
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const auth = getAuth();

// DOM Elements
const profileForm = document.getElementById('profile-form');
const nameInput = document.getElementById('name-input');
const emailInput = document.getElementById('email-input');
const phoneInput = document.getElementById('phone-input');
const streamSelect = document.getElementById('stream-select');
const profileFeedback = document.getElementById('profile-feedback');
const resetPasswordBtn = document.getElementById('reset-password-btn');
const securityFeedback = document.getElementById('security-feedback');
const deleteAccountBtn = document.getElementById('delete-account-btn');
const profileAvatar = document.getElementById('profile-avatar');
const profileDisplayName = document.getElementById('profile-display-name');
const profileEmail = document.getElementById('profile-email');

// Initialize user data
onAuthStateChanged(auth, (user) => {
    if (user) {
        // Populate form fields
        nameInput.value = user.displayName || '';
        emailInput.value = user.email || '';
        profileDisplayName.textContent = user.displayName || 'User';
        profileEmail.textContent = user.email || '';
        
        // Set avatar
        if (user.photoURL) {
            profileAvatar.src = user.avatar;
        } else {
            profileAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=059669&color=fff&bold=true&size=128`;
        }
        
        // Load additional user data from localStorage
        const userData = JSON.parse(localStorage.getItem(`user_${user.uid}`)) || {};
        phoneInput.value = userData.phone || '';
        streamSelect.value = userData.stream || '';
    }
});

// --- 1. UPDATE PROFILE INFORMATION ---
profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    const newName = nameInput.value.trim();
    const newPhone = phoneInput.value.trim();
    const newStream = streamSelect.value;
    
    // Clear previous feedback
    profileFeedback.textContent = '';
    profileFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center';
    
    // Validate changes
    const changes = [];
    if (newName !== user.displayName && newName !== '') changes.push('name');
    if (newPhone) changes.push('phone');
    if (newStream) changes.push('stream');

    if (changes.length === 0) {
        profileFeedback.textContent = "No changes were made.";
        profileFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center text-gray-500';
        return;
    }

    try {
        // Update profile in Firebase
        if (changes.includes('name')) {
            await updateProfile(user, {
                displayName: newName
            });
        }

        // Save additional data to localStorage
        const userData = JSON.parse(localStorage.getItem(`user_${user.uid}`)) || {};
        userData.phone = newPhone;
        userData.stream = newStream;
        localStorage.setItem(`user_${user.uid}`, JSON.stringify(userData));

        // Update UI
        profileDisplayName.textContent = newName;
        document.getElementById('user-name').textContent = newName;

        // Show success message
        profileFeedback.textContent = "Profile updated successfully!";
        profileFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center text-green-600 font-medium';
        
        // Add success animation
        profileForm.classList.add('success-animation');
        setTimeout(() => profileForm.classList.remove('success-animation'), 2000);

    } catch (error) {
        profileFeedback.textContent = `Error: ${error.message}`;
        profileFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center text-red-600 font-medium';
    }
});

// --- 2. SEND PASSWORD RESET EMAIL ---
resetPasswordBtn.addEventListener('click', async () => {
    const user = auth.currentUser;
    securityFeedback.textContent = '';
    securityFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center';

    try {
        // Show loading state
        resetPasswordBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Sending...';
        resetPasswordBtn.disabled = true;

        await sendPasswordResetEmail(auth, user.email);
        
        securityFeedback.textContent = `Password reset link sent to ${user.email}. Please check your inbox.`;
        securityFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center text-green-600 font-medium';

        // Reset button after success
        setTimeout(() => {
            resetPasswordBtn.innerHTML = '<i class="fas fa-key mr-2"></i> Change Password';
            resetPasswordBtn.disabled = false;
        }, 3000);

    } catch (error) {
        securityFeedback.textContent = `Error: ${error.message}`;
        securityFeedback.className = 'text-sm mt-4 min-h-[1.25rem] text-center text-red-600 font-medium';
        
        // Reset button on error
        resetPasswordBtn.innerHTML = '<i class="fas fa-key mr-2"></i> Change Password';
        resetPasswordBtn.disabled = false;
    }
});

// --- 3. DELETE USER ACCOUNT ---
deleteAccountBtn.addEventListener('click', async () => {
    const user = auth.currentUser;

    // Enhanced confirmation dialog
    const confirmation = confirm(
        "🚨 ACCOUNT DELETION CONFIRMATION\n\n" +
        "Are you absolutely sure you want to delete your account?\n\n" +
        "This action will:\n" +
        "• Permanently delete your account\n" +
        "• Remove all your data and activity history\n" +
        "• Cancel any active subscriptions\n" +
        "• This action cannot be undone!\n\n" +
        "Type 'DELETE' to confirm:"
    );

    if (confirmation) {
        const userInput = prompt("Please type 'DELETE' to confirm account deletion:");
        
        if (userInput === 'DELETE') {
            try {
                // Show loading state
                deleteAccountBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Deleting...';
                deleteAccountBtn.disabled = true;

                await deleteUser(user);
                
                // Clean up localStorage
                localStorage.removeItem(`user_${user.uid}`);
                
                alert("Your account has been successfully deleted. Thank you for using DE Education.");
                
            } catch (error) {
                // Handle re-authentication requirement
                if (error.code === 'auth/requires-recent-login') {
                    alert(
                        "Security verification required.\n\n" +
                        "For security reasons, you need to sign in again to delete your account.\n" +
                        "Please log out and log back in to perform this action."
                    );
                } else {
                    alert(`Error: ${error.message}\n\nPlease try again or contact support if the issue persists.`);
                }
                
                // Reset button
                deleteAccountBtn.innerHTML = '<i class="fas fa-trash-alt mr-2"></i> Delete Account';
                deleteAccountBtn.disabled = false;
            }
        } else {
            alert("Account deletion cancelled. Your account is safe.");
        }
    }
});

// --- 4. AVATAR UPLOAD FUNCTIONALITY ---
document.querySelector('button[class*="fa-camera"]').addEventListener('click', () => {
    alert("Avatar upload feature coming soon! For now, your avatar is generated from your name.");
});

// --- 5. PASSWORD STRENGTH INDICATOR ---
const passwordInputs = document.querySelectorAll('input[type="password"]');
passwordInputs.forEach(input => {
    input.addEventListener('input', () => {
        const password = input.value;
        const strength = calculatePasswordStrength(password);
        updatePasswordStrengthUI(strength);
    });
});

function calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
}

function updatePasswordStrengthUI(strength) {
    // This would update a visual password strength indicator
    console.log(`Password strength: ${strength}/5`);
}

// Add success animation to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes successPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.02); }
        100% { transform: scale(1); }
    }
    .success-animation {
        animation: successPulse 0.6s ease-in-out;
    }
`;
document.head.appendChild(style);