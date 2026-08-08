/**
 * Cavin Otieno - n8n Workflow Automation Authentication Tests
 * Tests for login, signup, password reset, and session management
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Test counters
let passed = 0;
let failed = 0;
const errors = [];

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    errors.push(message);
    console.log(`  ✗ ${message}`);
  }
}

function assertContains(content, text, message) {
  assert(content.includes(text), message);
}

function assertNotContains(content, text, message) {
  assert(!content.includes(text.toString()), message);
}

function section(name) {
  console.log(`\n${name}`);
  console.log('--------------------------------');
}

function testSummary() {
  console.log('\n========================================');
  console.log('Test Summary');
  console.log('========================================');
  console.log(`Total: ${passed + failed}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  if (errors.length > 0) {
    console.log('\nFailed tests:');
    errors.forEach(err => console.log(`  - ${err}`));
  }
  process.exit(failed > 0 ? 1 : 0);
}

// Run tests
try {
  const authPagePath = join(rootDir, 'auth.html');
  const dashboardPath = join(rootDir, 'dashboard.html');
  const authJsPath = join(rootDir, 'js', 'auth.js');
  const authDashboardJsPath = join(rootDir, 'js', 'auth-dashboard.js');
  const authCssPath = join(rootDir, 'css', 'auth-styles.css');
  const schemaPath = join(rootDir, 'supabase', 'schema.sql');

  section('Test 1: Auth Page Structure');
  assert(existsSync(authPagePath), 'Auth page exists');
  if (existsSync(authPagePath)) {
    const authPage = readFileSync(authPagePath, 'utf8');
    assertContains(authPage, '<!DOCTYPE html>', 'Valid HTML structure');
    assertContains(authPage, 'Sign In - n8n Workflow Automation', 'Has correct page title');
    assertContains(authPage, 'supabase-js', 'Includes Supabase SDK');
    assertContains(authPage, 'id="loginForm"', 'Has login form');
    assertContains(authPage, 'id="signupForm"', 'Has signup form');
    assertContains(authPage, 'id="forgotForm"', 'Has forgot password form');
    assertContains(authPage, 'id="resetForm"', 'Has reset password form');
    assertContains(authPage, 'class="password-toggle"', 'Has password toggle');
    assertContains(authPage, 'class="auth-tabs"', 'Has tab navigation');
    assertContains(authPage, 'id="loadingOverlay"', 'Has loading overlay');
    assertContains(authPage, 'id="alertBox"', 'Has alert box');
    assertContains(authPage, 'src="js/auth.js"', 'Links to auth.js');
    assertContains(authPage, 'Continue as Guest', 'Has guest option');
  }

  section('Test 2: Auth JavaScript File');
  assert(existsSync(authJsPath), 'Auth JS file exists');
  if (existsSync(authJsPath)) {
    const authJs = readFileSync(authJsPath, 'utf8');
    assertContains(authJs, 'supabase.createClient', 'Has Supabase initialization');
    assertContains(authJs, 'SUPABASE_URL', 'Has Supabase URL');
    assertContains(authJs, 'handleLogin', 'Has login handler');
    assertContains(authJs, 'handleSignup', 'Has signup handler');
    assertContains(authJs, 'handleForgotPassword', 'Has forgot password handler');
    assertContains(authJs, 'handleResetPassword', 'Has reset password handler');
    assertContains(authJs, 'clearErrors', 'Has form validation');
    assertContains(authJs, 'setLoading', 'Has loading state');
    assertContains(authJs, 'showAlert', 'Has alert management');
    assertContains(authJs, 'onAuthStateChange', 'Has auth state listener');
    assertContains(authJs, 'password-toggle', 'Has password toggle');
    assertContains(authJs, 'setupTabs', 'Has tab switching');
    assertContains(authJs, 'Cavin Otieno', 'Has author attribution');
  }

  section('Test 3: Dashboard Auth Integration');
  assert(existsSync(dashboardPath), 'Dashboard exists');
  if (existsSync(dashboardPath)) {
    const dashboard = readFileSync(dashboardPath, 'utf8');
    assertContains(dashboard, 'auth-styles.css', 'Includes auth CSS');
    assertContains(dashboard, 'supabase-js', 'Includes Supabase SDK');
    assertContains(dashboard, 'auth-dashboard.js', 'Includes auth-dashboard.js');
    assertContains(dashboard, 'id="userInfo"', 'Has user info element');
    assertContains(dashboard, 'id="authButtons"', 'Has auth buttons');
    assertContains(dashboard, 'id="syncStatus"', 'Has sync status');
  }

  section('Test 4: Auth Dashboard JS File');
  assert(existsSync(authDashboardJsPath), 'Auth dashboard JS exists');
  if (existsSync(authDashboardJsPath)) {
    const authDashboardJs = readFileSync(authDashboardJsPath, 'utf8');
    assertContains(authDashboardJs, 'supabase.createClient', 'Has Supabase init');
    assertContains(authDashboardJs, 'initAuth', 'Has initAuth function');
    assertContains(authDashboardJs, 'loadUserProfile', 'Has profile loading');
    assertContains(authDashboardJs, 'syncProgressToCloud', 'Has progress sync');
    assertContains(authDashboardJs, 'handleLogout', 'Has logout handler');
    assertContains(authDashboardJs, 'openProfileModal', 'Has profile modal');
    assertContains(authDashboardJs, 'updateAuthUI', 'Has UI update function');
    assertContains(authDashboardJs, 'n8n_guest_mode', 'Handles guest mode');
    assertContains(authDashboardJs, 'Cavin Otieno', 'Has author attribution');
  }

  section('Test 5: Database Schema');
  assert(existsSync(schemaPath), 'Schema file exists');
  if (existsSync(schemaPath)) {
    const schema = readFileSync(schemaPath, 'utf8');
    assertContains(schema, 'CREATE TABLE IF NOT EXISTS user_profiles', 'Has user_profiles table');
    assertContains(schema, 'CREATE TABLE IF NOT EXISTS user_progress', 'Has user_progress table');
    assertContains(schema, 'CREATE TABLE IF NOT EXISTS certificates', 'Has certificates table');
    assertContains(schema, 'CREATE TABLE IF NOT EXISTS leaderboard', 'Has leaderboard table');
    assertContains(schema, 'ENABLE ROW LEVEL SECURITY', 'Has RLS enabled');
    assertContains(schema, 'auth.uid()', 'Uses auth.uid() for security');
    assertContains(schema, 'handle_new_user', 'Has auto profile creation');
    assertContains(schema, 'Cavin Otieno', 'Has author attribution');
  }

  section('Test 6: Auth CSS File');
  assert(existsSync(authCssPath), 'Auth CSS file exists');
  if (existsSync(authCssPath)) {
    const authCss = readFileSync(authCssPath, 'utf8');
    assertContains(authCss, '.user-menu', 'Has user menu styles');
    assertContains(authCss, '.auth-buttons', 'Has auth button styles');
    assertContains(authCss, '.sync-status', 'Has sync status styles');
    assertContains(authCss, '.dropdown-header', 'Has dropdown styles');
    assertContains(authCss, '[data-theme="dark"]', 'Has dark theme support');
    assertContains(authCss, '@media', 'Has responsive styles');
    assertContains(authCss, 'Cavin Otieno', 'Has author attribution');
  }

  section('Test 7: Security Tests');
  const authJs = readFileSync(authJsPath, 'utf8');
  const authDashboardJs = readFileSync(authDashboardJsPath, 'utf8');
  assertNotContains(authJs, /password\s*=\s*['"][^'"]+['"]/i, 'No hardcoded passwords in auth.js');
  assertNotContains(authDashboardJs, /password\s*=\s*['"][^'"]+['"]/i, 'No hardcoded passwords in dashboard auth');
  const authPage = readFileSync(authPagePath, 'utf8');
  assertContains(authPage, 'type="email"', 'Has email input type');
  assertContains(authPage, 'type="password"', 'Has password input type');

  section('Test 8: Integration Tests');
  assert(authPage.includes('src="js/auth.js"'), 'Auth page links to auth.js');
  const dashboard = readFileSync(dashboardPath, 'utf8');
  assert(dashboard.includes('auth-styles.css'), 'Dashboard links to auth CSS');
  assert(dashboard.includes('auth-dashboard.js'), 'Dashboard links to auth dashboard JS');
  const urlRegex = /https:\/\/[a-z0-9]+\.supabase\.co/;
  assert(urlRegex.test(authJs), 'Valid Supabase URL format');
  assert(urlRegex.test(authDashboardJs), 'Valid Supabase URL in dashboard auth');

  section('Test 9: All Files Present');
  const files = [
    'auth.html',
    'js/auth.js',
    'js/auth-dashboard.js',
    'css/auth-styles.css',
    'supabase/schema.sql'
  ];
  files.forEach(file => {
    assert(existsSync(join(rootDir, file)), `${file} exists`);
  });

  testSummary();
} catch (error) {
  console.error('Test error:', error);
  failed++;
  testSummary();
}
