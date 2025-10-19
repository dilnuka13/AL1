import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const auth = getAuth();

document.addEventListener('DOMContentLoaded', () => {
    const userMenuButton = document.getElementById('user-menu-button');
    const userMenu = document.getElementById('user-menu');
    const logoutBtn = document.getElementById('logout-btn');
    const userNameEl = document.getElementById('user-name');
    const userAvatarEl = document.getElementById('user-avatar');

    // --- AUTH STATE LISTENER FOR UI UPDATES ---
    onAuthStateChanged(auth, (user) => {
        if (user && userNameEl) {
            userNameEl.textContent = user.displayName || 'User';
            if (user.photoURL) {
                userAvatarEl.src = user.photoURL;
                userAvatarEl.classList.add('loaded');
            } else {
                userAvatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=059669&color=fff&bold=true&size=128`;
                userAvatarEl.classList.add('loaded');
            }
            
            // Add pulse animation to welcome user
            userNameEl.classList.add('pulse-animation');
            setTimeout(() => {
                userNameEl.classList.remove('pulse-animation');
            }, 2000);

            // Update any welcome messages on the page
            updateWelcomeMessage(user.displayName);
        }
    });

    // --- Enhanced User Profile Dropdown Logic ---
    if (userMenuButton) {
        userMenuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('hidden');
            userMenu.classList.toggle('scale-in');
            
            // Rotate chevron icon
            const chevron = userMenuButton.querySelector('.fa-chevron-down');
            if (chevron) {
                chevron.classList.toggle('rotate-180');
            }
        });
    }
    
    document.addEventListener('click', (event) => {
        if (userMenu && !userMenu.contains(event.target) && !userMenuButton.contains(event.target)) {
            userMenu.classList.add('hidden');
            const chevron = userMenuButton?.querySelector('.fa-chevron-down');
            if (chevron) {
                chevron.classList.remove('rotate-180');
            }
        }
    });

    // --- Enhanced Logout Logic ---
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const button = e.target.closest('a') || e.target;
            const originalText = button.innerHTML;
            
            button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Logging out...';
            button.disabled = true;
            
            try {
                await signOut(auth);
                button.innerHTML = '<i class="fas fa-check mr-2"></i> Success!';
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1000);
            } catch (error) {
                console.error("Logout Error: - main.js:42", error);
                button.innerHTML = originalText;
                button.disabled = false;
                
                // Show error animation
                button.classList.add('shake-animation');
                setTimeout(() => button.classList.remove('shake-animation'), 500);
            }
        });
    }

    // --- Enhanced Page Load Animation ---
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        setTimeout(() => {
            mainContent.style.opacity = 1;
            mainContent.classList.add('fade-in-up');
        }, 150);
    }
    
    // --- Enhanced Staggered Animation Function ---
    const applyStaggeredAnimation = (selector) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el, index) => {
            el.style.opacity = 0;
            el.style.transform = 'translateY(30px)';
            el.style.animation = `fadeInUp 0.6s ease-out ${index * 0.15}s forwards`;
        });
    };

    // Apply enhanced animations to relevant elements
    setTimeout(() => {
        applyStaggeredAnimation('.quick-card');
        applyStaggeredAnimation('.result-link');
        applyStaggeredAnimation('.notice-item');
        applyStaggeredAnimation('.account-card');
        applyStaggeredAnimation('.stream-card');
        applyStaggeredAnimation('.subject-btn');
        applyStaggeredAnimation('.info-item');
    }, 300);

    // --- Add hover effects to all interactive elements ---
    const interactiveElements = document.querySelectorAll('button, a, .card, .nav-link, .form-input, .stream-card, .subject-btn');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            el.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });

    // --- Enhanced loading state for forms ---
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn && !submitBtn.disabled) {
                submitBtn.style.transform = 'scale(0.95)';
            }
        });
    });

    // --- Back to Top Button ---
    createBackToTopButton();

    // --- Theme Toggle Functionality ---
    initializeThemeToggle();

    // --- Search Functionality ---
    initializeSearchFunctionality();

    // --- Notification System ---
    initializeNotificationSystem();
});

// Update welcome message on dashboard
function updateWelcomeMessage(userName) {
    const welcomeElement = document.getElementById('welcome-name');
    if (welcomeElement && userName && userName !== 'Loading...') {
        welcomeElement.textContent = userName.split(' ')[0];
    }
}

// Back to Top Button
function createBackToTopButton() {
    const backToTop = document.createElement('button');
    backToTop.innerHTML = '<i class="fas fa-chevron-up"></i>';
    backToTop.className = 'fixed bottom-8 right-8 w-12 h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl shadow-2xl flex items-center justify-center transition-all duration-300 opacity-0 scale-0 z-50';
    backToTop.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTop);

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTop.classList.remove('opacity-0', 'scale-0');
            backToTop.classList.add('opacity-100', 'scale-100');
        } else {
            backToTop.classList.remove('opacity-100', 'scale-100');
            backToTop.classList.add('opacity-0', 'scale-0');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Theme Toggle
function initializeThemeToggle() {
    // Check for saved theme preference or default to light
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    if (currentTheme === 'dark') {
        document.documentElement.classList.add('dark');
    }

    // Create theme toggle button if not exists
    if (!document.getElementById('theme-toggle')) {
        const themeToggle = document.createElement('button');
        themeToggle.id = 'theme-toggle';
        themeToggle.className = 'fixed top-4 left-4 w-10 h-10 bg-white dark:bg-gray-800 rounded-2xl shadow-lg flex items-center justify-center text-gray-600 dark:text-gray-300 z-50';
        themeToggle.innerHTML = currentTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        themeToggle.setAttribute('aria-label', 'Toggle theme');
        document.body.appendChild(themeToggle);

        themeToggle.addEventListener('click', () => {
            const isDark = document.documentElement.classList.toggle('dark');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }
}

// Search Functionality
function initializeSearchFunctionality() {
    const searchInput = document.querySelector('input[type="search"]');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            performSearch(e.target.value);
        }, 300));
    }
}

function performSearch(query) {
    if (query.length < 2) return;
    
    // This would typically make an API call
    console.log('Searching for:', query);
    // Implement search logic based on current page
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Notification System
function initializeNotificationSystem() {
    // Check for new notifications
    checkForNotifications();
    
    // Set up periodic notification checks
    setInterval(checkForNotifications, 300000); // Check every 5 minutes
}

function checkForNotifications() {
    // This would typically check with your backend
    const hasNewNotifications = Math.random() > 0.7; // Simulate random notifications
    
    if (hasNewNotifications) {
        showNotification('New past papers available!', 'success');
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-2xl shadow-2xl z-50 transform translate-x-full transition-transform duration-300 notification-${type}`;
    
    const bgColors = {
        info: 'bg-blue-500',
        success: 'bg-emerald-500',
        warning: 'bg-yellow-500',
        error: 'bg-red-500'
    };
    
    notification.className += ` ${bgColors[type]} text-white`;
    notification.innerHTML = `
        <div class="flex items-center space-x-3">
            <i class="fas fa-bell text-lg"></i>
            <span>${message}</span>
            <button class="ml-4 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Export for global access
window.showNotification = showNotification;

// Add global error handler for better UX
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    showNotification('Something went wrong. Please try again.', 'error');
});

// Add page transition effects
window.addEventListener('beforeunload', () => {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.style.opacity = '0';
        mainContent.style.transition = 'opacity 0.3s ease';
    }
});

// Network status monitoring
window.addEventListener('online', () => {
    showNotification('Connection restored', 'success');
});

window.addEventListener('offline', () => {
    showNotification('You are currently offline', 'warning');
});

// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}