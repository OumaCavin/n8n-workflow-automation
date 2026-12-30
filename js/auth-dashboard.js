// Cavin Otieno - n8n Workflow Automation Dashboard Authentication Integration
// Handles user session, profile display, and progress sync

// Supabase Configuration
const SUPABASE_URL = 'https://whqjfakahvtjkgbhakrg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_30IcbeYbjUVcMjL10Aj0lA_tMzcuf4l';

// Initialize Supabase client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// User state
let currentUser = null;
let userProfile = null;

// Initialize authentication
async function initAuth() {
    // The course content is public, so an unauthenticated visitor keeps full
    // access. Signing in only adds cross-device progress sync.
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();

        if (session) {
            currentUser = session.user;
            await loadUserProfile();
            updateAuthUI();
            setupProgressSync();
        } else {
            updateAuthUI();
        }
    } catch (error) {
        console.error('Session check failed', error);
        updateAuthUI();
    }

    // Listen for auth state changes
    supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
            currentUser = session.user;
            await loadUserProfile();
            updateAuthUI();
            setupProgressSync();
        } else if (event === 'SIGNED_OUT') {
            currentUser = null;
            userProfile = null;
            updateAuthUI();
            // Stay on the dashboard in guest mode instead of bouncing away.
            localStorage.setItem('n8n_guest_mode', 'true');
        }
    });
}

// Load user profile from Supabase
async function loadUserProfile() {
    if (!currentUser) return;

    try {
        const { data, error } = await supabaseClient
            .from('user_profiles')
            .select('*')
            .eq('id', currentUser.id)
            .single();

        if (error && error.code === 'PGRST116') {
            // Profile doesn't exist, create one
            await createUserProfile();
        } else if (data) {
            userProfile = data;
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Create new user profile
async function createUserProfile() {
    if (!currentUser) return;

    try {
        const { data, error } = await supabaseClient
            .from('user_profiles')
            .insert({
                id: currentUser.id,
                email: currentUser.email,
                full_name: currentUser.user_metadata?.full_name || currentUser.email.split('@')[0],
                display_name: currentUser.user_metadata?.full_name || currentUser.email.split('@')[0],
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating profile:', error);
        } else {
            userProfile = data;
        }
    } catch (error) {
        console.error('Error creating profile:', error);
    }
}

// Update UI based on auth state
function updateAuthUI() {
    const userInfo = document.getElementById('userInfo');
    const authButtons = document.getElementById('authButtons');

    if (currentUser && userProfile) {
        // User is logged in
        if (userInfo) {
            userInfo.innerHTML = `
                <div class="user-menu">
                    <button class="user-avatar-btn" id="userAvatarBtn">
                        <span class="user-avatar">${getInitials(userProfile.display_name || userProfile.full_name)}</span>
                        <span class="user-name">${userProfile.display_name || userProfile.full_name}</span>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </button>
                    <div class="user-dropdown" id="userDropdown">
                        <div class="dropdown-header">
                            <span class="dropdown-name">${userProfile.display_name || userProfile.full_name}</span>
                            <span class="dropdown-email">${currentUser.email}</span>
                        </div>
                        <div class="dropdown-divider"></div>
                        <a href="#" class="dropdown-item" onclick="openProfileModal()">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                            Profile Settings
                        </a>
                        <a href="#" class="dropdown-item" onclick="syncProgress()">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="23 4 23 10 17 10"></polyline>
                                <polyline points="1 20 1 14 7 14"></polyline>
                                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                            </svg>
                            Sync Progress
                        </a>
                        <div class="dropdown-divider"></div>
                        <a href="#" class="dropdown-item logout" onclick="handleLogout()">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                <polyline points="16 17 21 12 16 7"></polyline>
                                <line x1="21" y1="12" x2="9" y2="12"></line>
                            </svg>
                            Sign Out
                        </a>
                    </div>
                </div>
            `;
            userInfo.style.display = 'flex';
        }
        if (authButtons) {
            authButtons.style.display = 'none';
        }

        // Add click listener for dropdown
        setTimeout(() => {
            const avatarBtn = document.getElementById('userAvatarBtn');
            const dropdown = document.getElementById('userDropdown');
            if (avatarBtn && dropdown) {
                avatarBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdown.classList.toggle('active');
                });
                document.addEventListener('click', () => {
                    dropdown.classList.remove('active');
                });
            }
        }, 100);
    } else {
        // User is not logged in
        if (userInfo) {
            userInfo.style.display = 'none';
        }
        if (authButtons) {
            authButtons.style.display = 'flex';
        }
    }

    updateSyncPrompt();
}

// Show a non-blocking hint that progress can be synced across devices.
function updateSyncPrompt() {
    const prompt = document.getElementById('syncPrompt');
    if (!prompt) return;

    if (currentUser) {
        prompt.hidden = true;
        return;
    }

    prompt.hidden = false;
    const dismissBtn = document.getElementById('syncPromptDismiss');
    if (dismissBtn && !dismissBtn.dataset.bound) {
        dismissBtn.dataset.bound = 'true';
        dismissBtn.addEventListener('click', () => {
            prompt.hidden = true;
        });
    }
}

// Get initials from name
function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}

// Handle logout
async function handleLogout() {
    try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            console.error('Logout error:', error);
        }
        // Redirect is handled by onAuthStateChange
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// Setup progress synchronization
function setupProgressSync() {
    if (!currentUser) return;

    // Listen for localStorage changes
    window.addEventListener('storage', async (e) => {
        if (e.key && e.key.startsWith('n8n_') && currentUser) {
            await syncProgressToCloud();
        }
    });

    // Sync on key changes
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key, value) {
        originalSetItem.apply(this, arguments);
        if (key.startsWith('n8n_') && currentUser) {
            // Debounce sync
            clearTimeout(window.syncTimeout);
            window.syncTimeout = setTimeout(() => {
                syncProgressToCloud();
            }, 1000);
        }
    };
}

// Sync progress to cloud
async function syncProgressToCloud() {
    if (!currentUser) return;

    try {
        const completedWorkflows = JSON.parse(localStorage.getItem('n8n_completed') || '{}');
        const favorites = JSON.parse(localStorage.getItem('n8n_favorites') || '[]');
        const theme = localStorage.getItem('n8n_theme') || 'light';
        const timeSpent = parseInt(localStorage.getItem('n8n_time_spent') || '0');
        const streak = JSON.parse(localStorage.getItem('n8n_streak') || '{}');
        const quizScores = JSON.parse(localStorage.getItem('n8n_quiz_scores') || '{}');

        const { error } = await supabaseClient
            .from('user_progress')
            .upsert({
                user_id: currentUser.id,
                completed_workflows: completedWorkflows,
                favorites: favorites,
                theme: theme,
                time_spent: timeSpent,
                streak: streak,
                quiz_scores: quizScores,
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'user_id'
            });

        if (error) {
            console.error('Sync error:', error);
        }
    } catch (error) {
        console.error('Sync error:', error);
    }
}

// Load progress from cloud
async function loadProgressFromCloud() {
    if (!currentUser) return;

    try {
        const { data, error } = await supabaseClient
            .from('user_progress')
            .select('*')
            .eq('user_id', currentUser.id)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error('Load progress error:', error);
            return;
        }

        if (data) {
            // Merge cloud progress with local
            const localCompleted = JSON.parse(localStorage.getItem('n8n_completed') || '{}');
            const cloudCompleted = data.completed_workflows || {};

            // Use the most recent completion times
            const mergedCompleted = { ...cloudCompleted, ...localCompleted };
            Object.keys(mergedCompleted).forEach(key => {
                const localTime = localCompleted[key]?.completedAt || 0;
                const cloudTime = cloudCompleted[key]?.completedAt || 0;
                if (cloudTime > localTime) {
                    mergedCompleted[key] = cloudCompleted[key];
                }
            });

            localStorage.setItem('n8n_completed', JSON.stringify(mergedCompleted));
            localStorage.setItem('n8n_favorites', JSON.stringify(data.favorites || []));
            localStorage.setItem('n8n_theme', data.theme || 'light');
            localStorage.setItem('n8n_time_spent', String(data.time_spent || 0));
            localStorage.setItem('n8n_streak', JSON.stringify(data.streak || {}));
            localStorage.setItem('n8n_quiz_scores', JSON.stringify(data.quiz_scores || {}));

            // Reload page to apply changes
            if (typeof updateProgress === 'function') updateProgress();
            if (typeof markCompletedWorkflows === 'function') markCompletedWorkflows();
            if (typeof markFavorites === 'function') markFavorites();
            if (typeof updateAnalytics === 'function') updateAnalytics();
            if (typeof filterWorkflows === 'function') filterWorkflows();
        }
    } catch (error) {
        console.error('Load progress error:', error);
    }
}

// Sync progress (manual)
async function syncProgress() {
    if (!currentUser) {
        showToast('Please sign in to sync progress');
        return;
    }

    await syncProgressToCloud();
    await loadProgressFromCloud();
    showToast('Progress synced successfully!');
}

// Open profile modal
function openProfileModal() {
    // Create modal if it doesn't exist
    let modal = document.getElementById('profileModal');
    if (!modal) {
        createProfileModal();
        modal = document.getElementById('profileModal');
    }

    if (userProfile) {
        document.getElementById('profileName').value = userProfile.display_name || userProfile.full_name || '';
        document.getElementById('profileEmail').value = currentUser.email;
    }

    modal.classList.add('active');
}

// Create profile modal
function createProfileModal() {
    const modalHTML = `
        <div class="modal" id="profileModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Profile Settings</h2>
                    <button class="close-btn" onclick="closeProfileModal()">&times;</button>
                </div>
                <form id="profileForm">
                    <div class="form-group">
                        <label for="profileName">Display Name</label>
                        <input type="text" id="profileName" class="form-input" placeholder="Your display name">
                    </div>
                    <div class="form-group">
                        <label for="profileEmail">Email</label>
                        <input type="email" id="profileEmail" class="form-input" disabled>
                    </div>
                    <div class="form-group">
                        <label for="profilePassword">New Password</label>
                        <input type="password" id="profilePassword" class="form-input" placeholder="Leave blank to keep current">
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" onclick="closeProfileModal()">Cancel</button>
                        <button type="submit" class="btn btn-primary">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add modal styles
    const styles = document.createElement('style');
    styles.textContent = `
        .modal {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 1000;
        }
        .modal.active {
            display: flex;
        }
        .modal-content {
            background: var(--background-white);
            border-radius: 12px;
            padding: 2rem;
            width: 100%;
            max-width: 400px;
            margin: 1rem;
        }
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
        }
        .modal-header h2 {
            font-size: 1.25rem;
            color: var(--text-dark);
        }
        .close-btn {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: var(--text-muted);
        }
        .form-group {
            margin-bottom: 1rem;
        }
        .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 500;
            color: var(--text-dark);
        }
        .form-input {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            font-size: 1rem;
        }
        .modal-actions {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
        }
        .btn {
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            font-weight: 500;
            cursor: pointer;
            border: none;
        }
        .btn-primary {
            background: var(--primary-color);
            color: white;
        }
        .btn-secondary {
            background: var(--background-light);
            color: var(--text-dark);
        }
    `;
    document.head.appendChild(styles);

    // Form submit handler
    document.getElementById('profileForm').addEventListener('submit', handleProfileUpdate);
}

// Close profile modal
function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Handle profile update
async function handleProfileUpdate(e) {
    e.preventDefault();

    if (!currentUser) return;

    const displayName = document.getElementById('profileName').value.trim();
    const newPassword = document.getElementById('profilePassword').value;

    try {
        // Update profile
        const { error: profileError } = await supabaseClient
            .from('user_profiles')
            .update({ display_name: displayName })
            .eq('id', currentUser.id);

        if (profileError) {
            throw profileError;
        }

        // Update password if provided
        if (newPassword && newPassword.length >= 8) {
            const { error: passwordError } = await supabaseClient.auth.updateUser({
                password: newPassword
            });

            if (passwordError) {
                throw passwordError;
            }
        }

        // Update local state
        if (userProfile) {
            userProfile.display_name = displayName;
        }

        updateAuthUI();
        closeProfileModal();
        showToast('Profile updated successfully!');

    } catch (error) {
        console.error('Profile update error:', error);
        showToast('Failed to update profile: ' + error.message);
    }
}

// Guest mode - continue without account
function continueAsGuest() {
    localStorage.setItem('n8n_guest_mode', 'true');
    window.location.href = 'dashboard.html';
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initAuth);
