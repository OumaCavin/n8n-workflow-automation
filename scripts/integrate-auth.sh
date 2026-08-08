#!/bin/bash
# Cavin Otieno - Update dashboard.html with authentication integration

DASHBOARD="dashboard.html"

# Check if dashboard exists
if [ ! -f "$DASHBOARD" ]; then
    echo "Error: $DASHBOARD not found"
    exit 1
fi

# Create backup
cp "$DASHBOARD" "${DASHBOARD}.backup"

# 1. Add CSS link after existing styles
sed -i 's|<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>|<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n    <link rel="stylesheet" href="css/auth-styles.css">|' "$DASHBOARD"

# 2. Add Supabase SDK before auth-dashboard.js
sed -i 's|<script src="js/auth-dashboard.js"></script>|<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n    <script src="js/auth-dashboard.js"></script>|' "$DASHBOARD"

# 3. Update header section to add auth buttons and user info
# This is more complex, so we'll use a Python script for precision

python3 << 'PYTHON_SCRIPT'
import re

with open('dashboard.html', 'r') as f:
    content = f.read()

# Find the header-actions section and add auth elements
# Look for the header-actions div
header_actions_pattern = r'(<div class="header-actions">)(.*?)(</div>)'

def add_auth_to_header(match):
    prefix = match.group(1)
    existing_content = match.group(2)
    suffix = match.group(3)

    auth_html = '''
            <div class="sync-status" id="syncStatus">
                <span class="sync-indicator"></span>
                <span id="syncText">Local Mode</span>
            </div>
            <div id="userInfo" style="display: none;"></div>
            <div id="authButtons" class="auth-buttons">
                <a href="auth.html" class="btn-signin">Sign In</a>
                <a href="auth.html?signup=true" class="btn-signup">Sign Up</a>
            </div>
'''

    return prefix + existing_content + auth_html + suffix

content = re.sub(header_actions_pattern, add_auth_to_header, content, flags=re.DOTALL)

with open('dashboard.html', 'w') as f:
    f.write(content)

print("Dashboard updated with authentication integration")
PYTHON_SCRIPT

echo "Auth integration script completed"
