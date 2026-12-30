/**
 * Cavin Otieno - n8n Workflow Automation Authentication Tests
 * Tests for login, signup, password reset, and session management
 */

const fs = require('fs');
const path = require('path');

describe('Authentication System Tests', () => {
    const authPagePath = path.join(__dirname, '..', 'auth.html');
    const dashboardPath = path.join(__dirname, '..', 'dashboard.html');

    describe('Auth Page Structure', () => {
        test('Auth page exists', () => {
            expect(fs.existsSync(authPagePath)).toBe(true);
        });

        test('Auth page has valid HTML structure', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('<!DOCTYPE html>');
            expect(content).toContain('<html lang="en">');
            expect(content).toContain('<title>Sign In - n8n Workflow Automation</title>');
        });

        test('Auth page includes Supabase SDK', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('supabase-js');

            const authScript = fs.readFileSync(
                path.join(__dirname, '..', 'js', 'auth.js'),
                'utf8'
            );
            expect(authScript).toContain('SUPABASE_URL');
            expect(authScript).toContain('SUPABASE_ANON_KEY');
        });

        test('Auth page has login form', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('id="loginForm"');
            expect(content).toContain('id="loginEmail"');
            expect(content).toContain('id="loginPassword"');
        });

        test('Auth page has signup form', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('id="signupForm"');
            expect(content).toContain('id="signupName"');
            expect(content).toContain('id="signupEmail"');
            expect(content).toContain('id="signupPassword"');
            expect(content).toContain('id="signupConfirm"');
        });

        test('Auth page has forgot password form', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('id="forgotForm"');
            expect(content).toContain('id="forgotEmail"');
        });

        test('Auth page has reset password form', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('id="resetForm"');
            expect(content).toContain('id="resetPassword"');
            expect(content).toContain('id="resetConfirm"');
        });

        test('Auth page has password visibility toggle', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('class="password-toggle"');
        });

        test('Auth page has tabs for login/signup', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('class="auth-tabs"');
            expect(content).toContain('data-tab="login"');
            expect(content).toContain('data-tab="signup"');
        });

        test('Auth page has loading overlay', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('id="loadingOverlay"');
        });

        test('Auth page has alert box for messages', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('id="alertBox"');
        });

        test('Auth page links to auth.js', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('src="js/auth.js"');
        });

        test('Auth page has "Continue as Guest" option', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('Continue as Guest');
        });
    });

    describe('Auth JavaScript File', () => {
        test('Auth JS file exists', () => {
            const authJsPath = path.join(__dirname, '..', 'js', 'auth.js');
            expect(fs.existsSync(authJsPath)).toBe(true);
        });

        test('Auth JS has Supabase initialization', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('supabase.createClient');
            expect(content).toContain('SUPABASE_URL');
            expect(content).toContain('SUPABASE_ANON_KEY');
        });

        test('Auth JS has login handler', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('handleLogin');
            expect(content).toContain('signInWithPassword');
        });

        test('Auth JS has signup handler', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('handleSignup');
            expect(content).toContain('signUp');
        });

        test('Auth JS has forgot password handler', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('handleForgotPassword');
            expect(content).toContain('resetPasswordForEmail');
        });

        test('Auth JS has reset password handler', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('handleResetPassword');
            expect(content).toContain('updateUser');
        });

        test('Auth JS has form validation', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('clearErrors');
            expect(content).toContain('showFieldError');
        });

        test('Auth JS has loading state management', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('setLoading');
        });

        test('Auth JS has alert management', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('showAlert');
            expect(content).toContain('hideAlert');
        });

        test('Auth JS has auth state change listener', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('onAuthStateChange');
        });

        test('Auth JS has password toggle functionality', () => {
            const page = fs.readFileSync(authPagePath, 'utf8');
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(page).toContain('class="password-toggle"');
            expect(page).toContain('type="password"');
            expect(content).toContain('password-toggle');
        });

        test('Auth JS has tab switching functionality', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');

            expect(content).toContain('setupTabs');
            expect(content).toContain('showForm');
        });
    });

    describe('Dashboard Auth Integration', () => {
        test('Dashboard exists', () => {
            expect(fs.existsSync(dashboardPath)).toBe(true);
        });

        test('Dashboard includes auth CSS', () => {
            const content = fs.readFileSync(dashboardPath, 'utf8');

            expect(content).toContain('auth-styles.css');
        });

        test('Dashboard includes Supabase SDK', () => {
            const content = fs.readFileSync(dashboardPath, 'utf8');

            expect(content).toContain('supabase-js');
        });

        test('Dashboard includes auth-dashboard.js', () => {
            const content = fs.readFileSync(dashboardPath, 'utf8');

            expect(content).toContain('auth-dashboard.js');
        });

        test('Dashboard has user info element', () => {
            const content = fs.readFileSync(dashboardPath, 'utf8');

            expect(content).toContain('id="userInfo"');
        });

        test('Dashboard has auth buttons element', () => {
            const content = fs.readFileSync(dashboardPath, 'utf8');

            expect(content).toContain('id="authButtons"');
            expect(content).toContain('btn-signin');
            expect(content).toContain('btn-signup');
        });

        test('Dashboard has sync status element', () => {
            const content = fs.readFileSync(dashboardPath, 'utf8');

            expect(content).toContain('id="syncStatus"');
        });
    });

    describe('Auth Dashboard JS File', () => {
        test('Auth dashboard JS file exists', () => {
            const authDashboardJsPath = path.join(__dirname, '..', 'js', 'auth-dashboard.js');
            expect(fs.existsSync(authDashboardJsPath)).toBe(true);
        });

        test('Auth dashboard JS has Supabase initialization', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('supabase.createClient');
            expect(content).toContain('SUPABASE_URL');
            expect(content).toContain('SUPABASE_ANON_KEY');
        });

        test('Auth dashboard JS has initAuth function', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('initAuth');
            expect(content).toContain('getSession');
        });

        test('Auth dashboard JS has profile loading', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('loadUserProfile');
            expect(content).toContain('user_profiles');
        });

        test('Auth dashboard JS has progress sync', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('syncProgressToCloud');
            expect(content).toContain('loadProgressFromCloud');
            expect(content).toContain('user_progress');
        });

        test('Auth dashboard JS has logout handler', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('handleLogout');
            expect(content).toContain('signOut');
        });

        test('Auth dashboard JS has profile modal', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('openProfileModal');
            expect(content).toContain('createProfileModal');
            expect(content).toContain('closeProfileModal');
        });

        test('Auth dashboard JS has UI update function', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('updateAuthUI');
        });

        test('Auth dashboard JS has auth state change listener', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('onAuthStateChange');
        });

        test('Auth dashboard JS handles guest mode', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(content).toContain('n8n_guest_mode');
            expect(content).toContain('continueAsGuest');
        });
    });

    describe('Database Schema', () => {
        test('Supabase schema file exists', () => {
            const schemaPath = path.join(__dirname, '..', 'supabase', 'schema.sql');
            expect(fs.existsSync(schemaPath)).toBe(true);
        });

        test('Schema has user_profiles table', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toContain('CREATE TABLE IF NOT EXISTS user_profiles');
            expect(content).toContain('id UUID PRIMARY KEY');
            expect(content).toContain('email TEXT');
            expect(content).toContain('display_name TEXT');
        });

        test('Schema has user_progress table', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toContain('CREATE TABLE IF NOT EXISTS user_progress');
            expect(content).toContain('completed_workflows JSONB');
            expect(content).toContain('favorites TEXT[]');
            expect(content).toContain('quiz_scores JSONB');
        });

        test('Schema has certificates table', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toContain('CREATE TABLE IF NOT EXISTS certificates');
        });

        test('Schema has leaderboard table', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toContain('CREATE TABLE IF NOT EXISTS leaderboard');
            expect(content).toContain('total_completed');
            expect(content).toContain('streak_days');
        });

        test('Schema has Row Level Security enabled', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toContain('ENABLE ROW LEVEL SECURITY');
        });

        test('Schema has RLS policies for user_profiles', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toMatch(/CREATE POLICY[\s\S]*user_profiles/);
        });

        test('Schema has RLS policies for user_progress', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toMatch(/CREATE POLICY[\s\S]*user_progress/);
        });

        test('Schema has auto profile creation trigger', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            expect(content).toContain('handle_new_user');
            expect(content).toMatch(/CREATE TRIGGER[\s\S]*on_auth_user_created/);
        });
    });

    describe('Auth CSS File', () => {
        test('Auth CSS file exists', () => {
            const cssPath = path.join(__dirname, '..', 'css', 'auth-styles.css');
            expect(fs.existsSync(cssPath)).toBe(true);
        });

        test('Auth CSS has user menu styles', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth-styles.css'), 'utf8');

            expect(content).toContain('.user-menu');
            expect(content).toContain('.user-avatar-btn');
            expect(content).toContain('.user-dropdown');
        });

        test('Auth CSS has auth button styles', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth-styles.css'), 'utf8');

            expect(content).toContain('.auth-buttons');
            expect(content).toContain('.btn-signin');
            expect(content).toContain('.btn-signup');
        });

        test('Auth CSS has sync status styles', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth-styles.css'), 'utf8');

            expect(content).toContain('.sync-status');
            expect(content).toContain('.sync-indicator');
        });

        test('Auth CSS has dropdown styles', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth-styles.css'), 'utf8');

            expect(content).toContain('.dropdown-header');
            expect(content).toContain('.dropdown-item');
            expect(content).toContain('.dropdown-divider');
        });

        test('Auth CSS has dark theme support', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth-styles.css'), 'utf8');

            expect(content).toContain('[data-theme="dark"]');
            expect(content).toContain('[data-theme="light"]');
        });

        test('Auth CSS has responsive styles', () => {
            const content = fs.readFileSync(path.join(__dirname, '..', 'css', 'auth-styles.css'), 'utf8');

            expect(content).toContain('@media');
        });
    });

    describe('Security Tests', () => {
        test('No hardcoded passwords in source', () => {
            const authJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');
            const authDashboardJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            expect(authJs).not.toMatch(/password\s*=\s*['"][^'"]+['"]/i);
            expect(authDashboardJs).not.toMatch(/password\s*=\s*['"][^'"]+['"]/i);
        });

        test('Auth forms have proper input types', () => {
            const content = fs.readFileSync(authPagePath, 'utf8');

            expect(content).toContain('type="email"');
            expect(content).toContain('type="password"');
        });

        test('Schema uses parameterized queries', () => {
            const schema = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8');

            // Check that policies use auth.uid() for security
            expect(schema).toContain('auth.uid()');
        });
    });

    describe('Integration Tests', () => {
        test('All auth-related files are linked correctly', () => {
            const authPage = fs.readFileSync(authPagePath, 'utf8');
            const dashboard = fs.readFileSync(dashboardPath, 'utf8');

            // Auth page links to auth.js
            expect(authPage).toContain('src="js/auth.js"');

            // Dashboard links to auth-dashboard.js and auth-styles.css
            expect(dashboard).toContain('auth-styles.css');
            expect(dashboard).toContain('auth-dashboard.js');
        });

        test('Supabase URL is valid format', () => {
            const authJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');
            const authDashboardJs = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth-dashboard.js'), 'utf8');

            const urlRegex = /https:\/\/[a-z0-9]+\.supabase\.co/;
            expect(authJs).toMatch(urlRegex);
            expect(authDashboardJs).toMatch(urlRegex);
        });

        test('All files use Cavin Otieno author attribution', () => {
            const files = [
                path.join(__dirname, '..', 'js', 'auth.js'),
                path.join(__dirname, '..', 'js', 'auth-dashboard.js'),
                path.join(__dirname, '..', 'css', 'auth-styles.css'),
                path.join(__dirname, '..', 'supabase', 'schema.sql')
            ];

            files.forEach(file => {
                if (fs.existsSync(file)) {
                    const content = fs.readFileSync(file, 'utf8');
                    expect(content).toContain('Cavin Otieno');
                }
            });
        });
    });
});

describe('Test Summary', () => {
    test('All authentication components are present', () => {
        const files = [
            'auth.html',
            'js/auth.js',
            'js/auth-dashboard.js',
            'css/auth-styles.css',
            'supabase/schema.sql'
        ];

        files.forEach(file => {
            const filePath = path.join(__dirname, '..', file);
            expect(fs.existsSync(filePath)).toBe(true);
        });
    });
});
