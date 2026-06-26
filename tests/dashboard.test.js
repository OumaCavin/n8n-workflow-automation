/**
 * n8n Workflow Automation Dashboard Tests
 * Tests for dashboard functionality and workflow JSON validation
 */

import { readdir, readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const workflowsDir = join(__dirname, '..', 'workflows');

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

function assertEqual(actual, expected, message) {
  const condition = actual === expected;
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    errors.push(`${message} (expected: ${expected}, got: ${actual})`);
    console.log(`  ✗ ${message}`);
  }
}

// Test workflow JSON schema
function validateWorkflowSchema(workflow) {
  const errors = [];

  if (!workflow.name || typeof workflow.name !== 'string') {
    errors.push('Missing or invalid name');
  }
  if (!Array.isArray(workflow.nodes)) {
    errors.push('Missing or invalid nodes array');
  }
  if (!workflow.connections || typeof workflow.connections !== 'object') {
    errors.push('Missing or invalid connections');
  }
  if (!Array.isArray(workflow.tags)) {
    errors.push('Missing or invalid tags array');
  }
  if (!['beginner', 'intermediate', 'advanced'].includes(workflow.difficulty)) {
    errors.push('Missing or invalid difficulty level');
  }

  // Validate each node
  if (Array.isArray(workflow.nodes)) {
    workflow.nodes.forEach((node, index) => {
      if (!node.id) errors.push(`Node ${index}: missing id`);
      if (!node.name) errors.push(`Node ${index}: missing name`);
      if (!node.type) errors.push(`Node ${index}: missing type`);
    });
  }

  return errors;
}

// Test dashboard HTML structure
function validateDashboardStructure(html) {
  const errors = [];

  const checks = [
    { pattern: /data-theme=/, name: 'theme attribute' },
    { pattern: /localStorage/, name: 'localStorage usage' },
    { pattern: /toggleTheme/, name: 'toggleTheme function' },
    { pattern: /completedWorkflows/, name: 'progress tracking' },
    { pattern: /filterWorkflows/, name: 'search functionality' },
    { pattern: /filterByDifficulty/, name: 'difficulty filter' },
    { pattern: /progress-ring|progressRing/, name: 'progress indicator' },
    { pattern: /resetProgress/, name: 'reset progress function' },
    { pattern: /module-tabs|module-tab/, name: 'module tabs' },
    { pattern: /difficulty-/, name: 'difficulty badges' },
    { pattern: /data-difficulty=/, name: 'difficulty attributes' },
    { pattern: /data-workflow-id=/, name: 'workflow IDs' },
    { pattern: /toggleComplete/, name: 'mark complete button' },
    { pattern: /workflow-card/, name: 'workflow cards' }
  ];

  checks.forEach(check => {
    if (!check.pattern.test(html)) {
      errors.push(`Missing: ${check.name}`);
    }
  });

  return errors;
}

// Test CSS for theme support
function validateCSS(css) {
  const errors = [];

  const checks = [
    { pattern: /--background-light:/, name: 'background variable' },
    { pattern: /--text-dark:/, name: 'text variable' },
    { pattern: /\[data-theme="dark"\]/, name: 'dark theme support' },
    { pattern: /--primary-color:/, name: 'primary color variable' }
  ];

  checks.forEach(check => {
    if (!check.pattern.test(css)) {
      errors.push(`CSS missing: ${check.name}`);
    }
  });

  return errors;
}

async function runTests() {
  console.log('\n========================================');
  console.log('n8n Workflow Dashboard - Test Suite');
  console.log('========================================\n');

  // Test 1: Workflow files exist and are valid JSON
  console.log('Test 1: Workflow JSON Validation');
  console.log('--------------------------------');

  let workflowFiles;
  try {
    workflowFiles = await readdir(workflowsDir);
    workflowFiles = workflowFiles.filter(f => f.endsWith('.json'));
    assert(workflowFiles.length >= 8, `Found ${workflowFiles.length} workflow files (expected >= 8)`);
  } catch (err) {
    assert(false, `Cannot read workflows directory: ${err.message}`);
    return;
  }

  for (const file of workflowFiles) {
    try {
      const content = await readFile(join(workflowsDir, file), 'utf-8');
      const workflow = JSON.parse(content);

      // Validate schema
      const schemaErrors = validateWorkflowSchema(workflow);
      assert(
        schemaErrors.length === 0,
        `${file}: ${schemaErrors.length === 0 ? 'Valid schema' : schemaErrors.join(', ')}`
      );

      // Check difficulty matches content
      assertEqual(
        workflow.difficulty,
        ['beginner', 'intermediate', 'advanced'].includes(workflow.difficulty) ? workflow.difficulty : 'missing',
        `${file}: Valid difficulty level`
      );

    } catch (err) {
      assert(false, `${file}: ${err.message}`);
    }
  }

  // Test 2: Dashboard HTML validation
  console.log('\nTest 2: Dashboard HTML Structure');
  console.log('--------------------------------');

  let dashboardContent;
  try {
    const dashboardPath = join(__dirname, '..', 'dashboard.html');
    dashboardContent = await readFile(dashboardPath, 'utf-8');
    const html = dashboardContent;

    const structureErrors = validateDashboardStructure(html);
    assert(structureErrors.length === 0, `Dashboard structure: ${structureErrors.length === 0 ? 'Valid' : structureErrors.join(', ')}`);

    // Check for all modules
    const modules = ['getting-started', 'triggers', 'logic-conditions', 'data-processing', 'ai-llm', 'advanced'];
    modules.forEach(mod => {
      assert(html.includes(mod), `Module present: ${mod}`);
    });

    // Check workflow IDs are unique
    const workflowIds = html.match(/data-workflow-id="([^"]+)"/g) || [];
    const ids = workflowIds.map(id => id.match(/data-workflow-id="([^"]+)"/)[1]);
    const uniqueIds = [...new Set(ids)];
    assert(ids.length === uniqueIds.length, 'All workflow IDs are unique');

  } catch (err) {
    assert(false, `Dashboard validation: ${err.message}`);
  }

  // Test 3: CSS theme support
  console.log('\nTest 3: CSS Theme Support');
  console.log('--------------------------------');

  try {
    const cssMatch = dashboardContent.match(/<style>([\s\S]*?)<\/style>/);
    if (cssMatch) {
      const css = cssMatch[1];
      const cssErrors = validateCSS(css);
      assert(cssErrors.length === 0, `CSS theme support: ${cssErrors.length === 0 ? 'Valid' : cssErrors.join(', ')}`);
    } else {
      assert(false, 'No style tag found');
    }
  } catch (err) {
    assert(false, `CSS validation: ${err.message}`);
  }

  // Test 4: JavaScript functionality
  console.log('\nTest 4: JavaScript Functionality');
  console.log('--------------------------------');

  try {
    const jsMatch = dashboardContent.match(/<script>([\s\S]*?)<\/script>/);
    if (jsMatch) {
      const js = jsMatch[1];

      assert(js.includes('localStorage'), 'Uses localStorage for persistence');
      assert(js.includes('toggleComplete'), 'Has toggleComplete function');
      assert(js.includes('updateProgress'), 'Has updateProgress function');
      assert(js.includes('filterWorkflows'), 'Has filterWorkflows function');
      assert(js.includes('workflowData'), 'Has workflowData configuration');
      assert(js.includes('openModule'), 'Has openModule function');
      assert(js.includes('showToast'), 'Has showToast notification function');
      assert(js.includes('toggleTheme'), 'Has toggleTheme function');
    } else {
      assert(false, 'No script tag found');
    }
  } catch (err) {
    assert(false, `JavaScript validation: ${err.message}`);
  }

  // Test 5: Accessibility features
  console.log('\nTest 5: Accessibility Features');
  console.log('--------------------------------');

  try {
    // Re-use dashboardContent
    assert(dashboardContent.includes('aria-'), 'Has ARIA attributes');
    assert(dashboardContent.includes('role='), 'Has role attributes');
    assert(dashboardContent.includes('tabindex='), 'Has tabindex for keyboard navigation');
  } catch (err) {
    assert(false, `Accessibility check: ${err.message}`);
  }

  // Summary
  console.log('\n========================================');
  console.log('Test Summary');
  console.log('========================================');
  console.log(`Total: ${passed + failed}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);

  if (failed > 0) {
    console.log('\nFailed tests:');
    errors.forEach(err => console.log(`  - ${err}`));
    process.exit(1);
  } else {
    console.log('\n✓ All tests passed!');
    process.exit(0);
  }
}

runTests();
