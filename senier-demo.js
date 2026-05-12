/**
 * Senier AI Demo - Main JavaScript Logic
 * Handles verification workflow, UI interactions, and state management
 * 100% client-side - no backend calls required
 */

// Global state
let currentVerification = null;
let flagStates = new Map(); // flag_id -> { action: 'accepted'|'dismissed'|'pending', timestamp }
let originalNoteContent = '';

/**
 * Initialize demo on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  // Store original note content for reset
  const noteTextarea = document.getElementById('clinical-note');
  if (noteTextarea) {
    originalNoteContent = noteTextarea.value;
  }

  // Attach event listeners
  attachEventListeners();
});

/**
 * Attach all event listeners
 */
function attachEventListeners() {
  // Run Verification button
  const runButton = document.getElementById('run-verification');
  if (runButton) {
    runButton.addEventListener('click', runVerification);
  }

  // Close panel button
  const closeButton = document.getElementById('close-panel');
  if (closeButton) {
    closeButton.addEventListener('click', closePanel);
  }

  // Approve & Sign button
  const approveButton = document.getElementById('approve-sign');
  if (approveButton) {
    approveButton.addEventListener('click', approveAndSign);
  }

  // Reset Demo button
  const resetButton = document.getElementById('reset-demo');
  if (resetButton) {
    resetButton.addEventListener('click', resetDemo);
  }

  // Event delegation for flag interactions
  document.addEventListener('click', handleFlagInteractions);
}

/**
 * Run verification - Main entry point
 */
async function runVerification() {
  const button = document.getElementById('run-verification');
  button.disabled = true;
  button.innerHTML = '<span class="senier-icon">⏳</span> <span class="senier-text">Verifying...</span>';

  // Show loading animation
  showLoadingAnimation();

  // Simulate 5-stage verification progress (2.8 seconds)
  await simulateVerificationProgress();

  // Get patient ID from DOM
  const patientIdElement = document.querySelector('[data-patient-id]');
  const patientId = patientIdElement ? patientIdElement.dataset.patientId : 'MRN002345';

  // Load hardcoded results
  currentVerification = getVerificationResults(patientId);
  flagStates.clear(); // Reset flag states

  // Hide loading
  hideLoadingAnimation();

  // Display results in side panel
  displayResults(currentVerification);

  // Re-enable button
  button.disabled = false;
  button.innerHTML = '<span class="senier-icon">🔍</span> <span class="senier-text">Re-run Verification</span>';

  // Update status
  const statusElement = document.getElementById('verification-status');
  if (statusElement) {
    statusElement.textContent = `Last verified: ${new Date().toLocaleTimeString()}`;
  }
}

/**
 * Show loading animation overlay
 */
function showLoadingAnimation() {
  const overlay = document.getElementById('senier-loading-overlay');
  if (!overlay) return;

  // Reset all stages
  for (let i = 1; i <= 5; i++) {
    const stage = document.getElementById(`stage-${i}`);
    if (stage) {
      stage.classList.remove('active', 'complete');
    }
  }

  // Reset progress bar
  const progressFill = document.getElementById('progress-fill');
  if (progressFill) {
    progressFill.style.width = '0%';
  }

  overlay.classList.remove('hidden');
}

/**
 * Hide loading animation overlay
 */
function hideLoadingAnimation() {
  const overlay = document.getElementById('senier-loading-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
  }
}

/**
 * Simulate 5-stage verification progress
 */
async function simulateVerificationProgress() {
  const stages = [
    { id: 1, name: 'Pre-processing', duration: 400, progress: 20 },
    { id: 2, name: 'Clinical Analysis', duration: 1200, progress: 50 },
    { id: 3, name: 'Coding Check', duration: 800, progress: 75 },
    { id: 4, name: 'Scoring', duration: 400, progress: 90 },
    { id: 5, name: 'Finalizing', duration: 200, progress: 100 }
  ];

  const progressFill = document.getElementById('progress-fill');

  for (const stage of stages) {
    // Mark stage as active
    const stageElement = document.getElementById(`stage-${stage.id}`);
    if (stageElement) {
      stageElement.classList.add('active');
    }

    // Update progress bar
    if (progressFill) {
      progressFill.style.width = `${stage.progress}%`;
    }

    // Wait for stage duration
    await new Promise(resolve => setTimeout(resolve, stage.duration));

    // Mark stage as complete
    if (stageElement) {
      stageElement.classList.remove('active');
      stageElement.classList.add('complete');
    }
  }
}

/**
 * Display verification results in side panel
 */
function displayResults(verification) {
  const panel = document.getElementById('senier-results-panel');
  if (!panel) return;

  // Populate summary bar
  const passFail = document.getElementById('pass-fail-indicator');
  if (passFail) {
    passFail.textContent = verification.pass_fail === 'pass' ? '✓ PASS' : '✗ FAIL';
    passFail.className = `senier-pass-fail ${verification.pass_fail}`;
  }

  const confidenceScore = document.getElementById('confidence-score');
  if (confidenceScore) {
    confidenceScore.textContent = Math.round(verification.overall_confidence * 100) + '%';
  }

  const totalFlags = document.getElementById('total-flags');
  if (totalFlags) {
    totalFlags.textContent = verification.flags.length;
  }

  // Populate severity badges
  updateSeverityBadge('critical-count', verification.flag_counts.critical);
  updateSeverityBadge('high-count', verification.flag_counts.high);
  updateSeverityBadge('medium-count', verification.flag_counts.medium);
  updateSeverityBadge('low-count', verification.flag_counts.low);

  // Render flag cards
  renderFlagCards(verification.flags);

  // Show panel with slide-in animation
  panel.classList.remove('hidden');

  // Update approve button state
  updateApproveButtonState();
}

/**
 * Update severity badge count
 */
function updateSeverityBadge(elementId, count) {
  const badge = document.getElementById(elementId);
  if (badge) {
    const countElement = badge.querySelector('.count');
    if (countElement) {
      countElement.textContent = count;
    }
  }
}

/**
 * Render flag cards in container
 */
function renderFlagCards(flags) {
  const container = document.getElementById('flags-container');
  if (!container) return;

  container.innerHTML = '';

  flags.forEach((flag, index) => {
    const card = createFlagCard(flag, index);
    container.appendChild(card);
  });
}

/**
 * Create individual flag card element
 */
function createFlagCard(flag, index) {
  const card = document.createElement('div');
  card.className = 'senier-flag-card';
  card.dataset.flagId = flag.id;
  card.dataset.severity = flag.severity;

  const hasComparison = flag.note_value && flag.ehr_value;
  const hasLocation = flag.location !== null;

  // Determine if critical/high flags should auto-expand
  const isAutoExpanded = flag.severity === 'critical' || flag.severity === 'high';

  card.innerHTML = `
    <div class="senier-flag-header">
      <div class="senier-flag-title-row">
        <div class="senier-flag-badges">
          <span class="senier-severity-tag ${flag.severity}">${flag.severity.toUpperCase()}</span>
          <span class="senier-type-tag">${flag.type.replace(/_/g, ' ')}</span>
        </div>
        <button class="senier-expand-toggle" data-flag-id="${flag.id}">
          <svg class="senier-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>
      </div>
      <h4 class="senier-flag-title">${flag.description.split(':')[0]}</h4>
    </div>

    <div class="senier-flag-body ${isAutoExpanded ? '' : 'collapsed'}" id="flag-body-${index}">
      <div class="senier-flag-description">
        <p>${flag.description}</p>
      </div>

      ${hasComparison ? `
      <div class="senier-comparison">
        <div class="senier-comparison-box note-value">
          <div class="senier-comparison-label">In AI Note</div>
          <div class="senier-comparison-content">${escapeHtml(flag.note_value)}</div>
        </div>
        <div class="senier-comparison-arrow">≠</div>
        <div class="senier-comparison-box ehr-value">
          <div class="senier-comparison-label">In EHR</div>
          <div class="senier-comparison-content">${escapeHtml(flag.ehr_value)}</div>
        </div>
      </div>
      ` : ''}

      <div class="senier-suggestion">
        <div class="senier-suggestion-label">✓ Suggested Action</div>
        <p>${flag.suggestion}</p>
      </div>

      <div class="senier-evidence">
        <span class="senier-evidence-label">Evidence Source:</span>
        <span class="senier-evidence-text">${flag.evidence_source}</span>
      </div>

      <div class="senier-confidence">
        <span class="senier-confidence-label">Confidence:</span>
        <div class="senier-confidence-bar">
          <div class="senier-confidence-fill" style="width: ${flag.confidence * 100}%"></div>
        </div>
        <span class="senier-confidence-value">${Math.round(flag.confidence * 100)}%</span>
      </div>

      <div class="senier-flag-actions">
        <button class="senier-accept-button" data-flag-id="${flag.id}">
          ✓ Accept & Apply Fix
        </button>
        <button class="senier-dismiss-button" data-flag-id="${flag.id}">
          × Dismiss
        </button>
        ${hasLocation ? `
        <button class="senier-show-in-note-button" data-flag-id="${flag.id}">
          → Show in Note
        </button>
        ` : ''}
      </div>
    </div>
  `;

  return card;
}

/**
 * Handle all flag interactions via event delegation
 */
function handleFlagInteractions(event) {
  // Expand/Collapse toggle
  if (event.target.closest('.senier-expand-toggle') ||
      (event.target.closest('.senier-flag-header') && !event.target.closest('button'))) {
    const header = event.target.closest('.senier-flag-header');
    if (header) {
      const card = header.closest('.senier-flag-card');
      const body = card.querySelector('.senier-flag-body');
      if (body) {
        body.classList.toggle('collapsed');
      }
    }
    return;
  }

  // Accept flag
  if (event.target.closest('.senier-accept-button')) {
    const button = event.target.closest('.senier-accept-button');
    const flagId = button.dataset.flagId;
    acceptFlag(flagId);
    return;
  }

  // Dismiss flag
  if (event.target.closest('.senier-dismiss-button')) {
    const button = event.target.closest('.senier-dismiss-button');
    const flagId = button.dataset.flagId;
    dismissFlag(flagId);
    return;
  }

  // Show in note
  if (event.target.closest('.senier-show-in-note-button')) {
    const button = event.target.closest('.senier-show-in-note-button');
    const flagId = button.dataset.flagId;
    showInNote(flagId);
    return;
  }
}

/**
 * Accept a flag and apply correction
 */
function acceptFlag(flagId) {
  const card = document.querySelector(`[data-flag-id="${flagId}"]`);
  if (!card) return;

  card.classList.add('accepted');
  card.classList.remove('dismissed');

  flagStates.set(flagId, { action: 'accepted', timestamp: Date.now() });

  // Find flag in current verification
  const flag = currentVerification.flags.find(f => f.id === flagId);
  if (!flag) return;

  // Apply correction if available
  if (flag.corrected_value) {
    applyCorrection(flag);
  }

  updateApproveButtonState();
  showToast(`✓ Flag accepted: ${flag.description.split(':')[0]}`, 'success');
}

/**
 * Dismiss a flag
 */
function dismissFlag(flagId) {
  const card = document.querySelector(`[data-flag-id="${flagId}"]`);
  if (!card) return;

  card.classList.add('dismissed');
  card.classList.remove('accepted');

  flagStates.set(flagId, { action: 'dismissed', timestamp: Date.now() });

  const flag = currentVerification.flags.find(f => f.id === flagId);
  if (flag) {
    showToast(`✗ Flag dismissed: ${flag.description.split(':')[0]}`, 'info');
  }

  updateApproveButtonState();
}

/**
 * Show flagged text in note (highlight and scroll to)
 */
function showInNote(flagId) {
  const flag = currentVerification.flags.find(f => f.id === flagId);
  if (!flag || !flag.location) return;

  const noteTextarea = document.getElementById('clinical-note');
  if (!noteTextarea) return;

  const { start, end } = flag.location;

  // Focus and select the problematic text
  noteTextarea.focus();
  noteTextarea.setSelectionRange(start, end);

  // Scroll to the location (approximate based on character position)
  const totalLength = noteTextarea.value.length;
  const scrollRatio = start / totalLength;
  noteTextarea.scrollTop = noteTextarea.scrollHeight * scrollRatio;

  // Flash effect
  noteTextarea.style.background = '#FEF3C7';
  setTimeout(() => {
    noteTextarea.style.background = 'white';
  }, 1500);

  showToast('📍 Scrolled to problematic text in note', 'info');
}

/**
 * Apply correction to note content
 */
function applyCorrection(flag) {
  const noteTextarea = document.getElementById('clinical-note');
  if (!noteTextarea || !flag.location) return;

  const noteContent = noteTextarea.value;
  const { start, end } = flag.location;

  const before = noteContent.substring(0, start);
  const errorText = noteContent.substring(start, end);
  const after = noteContent.substring(end);

  // Apply correction with strikethrough notation
  const corrected = before +
    `[❌ REMOVED: ${errorText}]${flag.corrected_value && flag.corrected_value !== '[REMOVE] - Patient not on Metformin' ? '\n[✓ CORRECTED TO: ' + flag.corrected_value + ']' : ''}` +
    after;

  noteTextarea.value = corrected;
}

/**
 * Update approve button state based on flag resolutions
 */
function updateApproveButtonState() {
  if (!currentVerification) return;

  const approveButton = document.getElementById('approve-sign');
  if (!approveButton) return;

  // Get all critical and high severity flags
  const criticalHighFlags = currentVerification.flags.filter(
    f => f.severity === 'critical' || f.severity === 'high'
  );

  // Check if all critical/high flags are addressed
  const allCriticalHighAddressed = criticalHighFlags.every(
    f => {
      const state = flagStates.get(f.id);
      return state && (state.action === 'accepted' || state.action === 'dismissed');
    }
  );

  approveButton.disabled = !allCriticalHighAddressed;

  if (!allCriticalHighAddressed) {
    approveButton.title = 'Address all Critical and High severity flags first';
  } else {
    approveButton.title = 'All critical/high flags addressed - ready to approve';
  }
}

/**
 * Approve and sign the note
 */
function approveAndSign() {
  if (!currentVerification) return;

  // Generate mock audit hash
  const auditHash = generateMockAuditHash();

  // Count flag actions
  const acceptedCount = [...flagStates.values()].filter(s => s.action === 'accepted').length;
  const dismissedCount = [...flagStates.values()].filter(s => s.action === 'dismissed').length;

  // Create success modal
  const modal = document.createElement('div');
  modal.className = 'senier-success-modal';
  modal.innerHTML = `
    <div class="senier-success-content">
      <div class="senier-success-icon">✓</div>
      <h2>Note Verified & Signed</h2>
      <p>Verification complete. All critical and high severity flags have been addressed.</p>

      <div class="senier-audit-info">
        <strong>Audit Trail Hash:</strong>
        <code>${auditHash}</code>
      </div>

      <div class="senier-summary-stats-modal">
        <div class="stat">
          <span class="label">Total Flags</span>
          <span class="value">${currentVerification.flags.length}</span>
        </div>
        <div class="stat">
          <span class="label">Accepted</span>
          <span class="value">${acceptedCount}</span>
        </div>
        <div class="stat">
          <span class="label">Dismissed</span>
          <span class="value">${dismissedCount}</span>
        </div>
      </div>

      <button class="senier-close-modal-button" onclick="this.closest('.senier-success-modal').remove()">
        Close
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  console.log('✅ Approval recorded with flag actions:', Object.fromEntries(flagStates));
  console.log('📝 Verification ID:', currentVerification.verification_id);
  console.log('🔐 Audit Hash:', auditHash);
}

/**
 * Generate mock audit hash (simulates SHA-256)
 */
function generateMockAuditHash() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  const data = `${currentVerification.verification_id}-${timestamp}-${random}`;

  // Simple mock hash (in real system, this would be SHA-256)
  const mockHash = btoa(data).substring(0, 32).toLowerCase();
  return `sha256:${mockHash}...`;
}

/**
 * Reset demo to initial state
 */
function resetDemo() {
  // Clear verification state
  currentVerification = null;
  flagStates.clear();

  // Hide results panel
  const panel = document.getElementById('senier-results-panel');
  if (panel) {
    panel.classList.add('hidden');
  }

  // Restore original note content
  const noteTextarea = document.getElementById('clinical-note');
  if (noteTextarea) {
    noteTextarea.value = originalNoteContent;
    noteTextarea.style.background = 'white';
  }

  // Reset button
  const button = document.getElementById('run-verification');
  if (button) {
    button.disabled = false;
    button.innerHTML = '<span class="senier-icon">🔍</span> <span class="senier-text">Run Senier AI Verification</span>';
  }

  // Clear status
  const statusElement = document.getElementById('verification-status');
  if (statusElement) {
    statusElement.textContent = '';
  }

  showToast('↻ Demo reset. Ready for new verification.', 'info');
}

/**
 * Close results panel
 */
function closePanel() {
  const panel = document.getElementById('senier-results-panel');
  if (panel) {
    panel.classList.add('hidden');
  }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
  // Remove existing toasts
  const existingToasts = document.querySelectorAll('.senier-toast');
  existingToasts.forEach(toast => toast.remove());

  const toast = document.createElement('div');
  toast.className = `senier-toast ${type}`;

  const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';

  toast.innerHTML = `
    <div class="senier-toast-icon">${icon}</div>
    <div class="senier-toast-message">${message}</div>
  `;

  document.body.appendChild(toast);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
