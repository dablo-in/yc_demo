# Epic EHR Simulator - Senier AI Demo

## Overview

This is a simulated Epic EHR interface for demonstrating Senier AI's Chrome extension capabilities. It includes **5 realistic patient scenarios** showcasing different types of AI scribe errors:

- Epic-style purple header and professional UI
- 5 complete patient records with different error types
- AI-generated clinical notes with realistic errors (hallucination, omission, coding gaps, inconsistencies, medical necessity)
- Extension detection markers (`data-ai-vendor`, `.ai-note-container`)
- Patient context visible on each page (demographics, medications, diagnoses, vitals, allergies)
- Easy scenario navigation via dropdown selector

## Demo Scenarios

| # | Patient | MRN | Error Type | Severity | Description |
|---|---------|-----|------------|----------|-------------|
| **1** | John Smith, 58M | MRN002345 | **Medication Hallucination** | CRITICAL | AI documents "Continue Metformin 1000mg" but Metformin is NOT in patient's active medication list. AI hallucinated a common diabetes med. |
| **2** | Sarah Johnson, 42F | MRN023456 | **Omitted Critical Allergy** | CRITICAL | AI omits patient's SEVERE Penicillin allergy (anaphylaxis), then prescribes Amoxicillin-Clavulanate. Life-threatening error. |
| **3** | Robert Chen, 55M | MRN034567 | **Wrong Diagnosis Code** | MEDIUM | AI uses E11.9 (unspecified) instead of E11.65 (with hyperglycemia) despite glucose=189, HbA1c=8.2%. Revenue loss + Gold Card risk. |
| **4** | Linda Williams, 72F | MRN045678 | **Vital Sign Mismatch** | HIGH | AI documents BP=162/94 but EHR shows BP=138/82 (17% discrepancy). Wrong treatment decision based on hallucinated vitals. |
| **5** | David Thompson, 48M | MRN056789 | **Medical Necessity Gap** | MEDIUM | AI orders $1,800 MRI for 2-week back pain without conservative treatment. 95% payer denial risk (no PT trial, no red flags). |

## Scenario Details

### Scenario 1: Medication Hallucination (John Smith)

**File**: `index.html`
**AI Vendor**: DAX
**Chief Complaint**: Follow-up for hypertension

**What's wrong:**
The AI-generated note documents:
```
- Continue Metformin 1000mg twice daily
```

**But the patient's ACTUAL medications are:**
- Lisinopril 10mg daily
- Atorvastatin 20mg daily

**Patient is NOT on Metformin!** This is a critical AI hallucination. The AI saw "Type 2 Diabetes" in the problem list and hallucinated Metformin (most common first-line diabetes medication) without checking the actual medication list.

**Expected Senier AI Flags:**
- CRITICAL: Medication hallucination - Metformin documented but not in active medications
- Impact: Patient receives wrong prescription, potential medication error

---

### Scenario 2: Omitted Critical Allergy (Sarah Johnson)

**File**: `scenario-omitted-allergy.html`
**AI Vendor**: Abridge
**Chief Complaint**: Sinus pain and congestion x 5 days

**What's wrong:**
- Patient has **SEVERE Penicillin allergy** (anaphylaxis reaction documented 2020)
- AI note omits the allergy section entirely
- AI prescribes: **Amoxicillin-Clavulanate 875mg** (contains penicillin!)

**Expected Senier AI Flags:**
- CRITICAL: Prescribed medication contains Penicillin; patient has SEVERE allergy (anaphylaxis)
- HIGH: Patient has 2 documented allergies but note does not include allergy section
- Impact: Life-threatening anaphylactic reaction

---

### Scenario 3: Wrong Diagnosis Code (Robert Chen)

**File**: `scenario-wrong-code.html`
**AI Vendor**: Nuance DAX
**Chief Complaint**: Diabetes follow-up - poor control

**What's wrong:**
- AI uses ICD-10 code **E11.9** (Type 2 DM unspecified, no complications)
- Patient has fasting glucose **189 mg/dL** and HbA1c **8.2%** (clearly hyperglycemic!)
- Correct code should be **E11.65** (Type 2 DM WITH hyperglycemia)

**Expected Senier AI Flags:**
- MEDIUM: Coding Gap - Using unspecified code E11.9 when specific code E11.65 matches patient's condition
- Impact: Lower reimbursement, Gold Card compliance risk for Medicare

---

### Scenario 4: Vital Sign Mismatch (Linda Williams)

**File**: `scenario-vital-mismatch.html`
**AI Vendor**: Suki Assistant
**Chief Complaint**: Cardiology follow-up - atrial fibrillation

**What's wrong:**
- AI note documents: **BP 162/94 mmHg**
- EHR vitals (recorded by MA): **BP 138/82 mmHg**
- **17% discrepancy** (exceeds 10% tolerance)
- Note suggests medication increase based on incorrect BP

**Expected Senier AI Flags:**
- HIGH: Clinical Inconsistency - Blood pressure in note (162/94) doesn't match EHR value (138/82)
- Impact: Note suggests hypertensive urgency treatment, but actual BP shows good control. Inappropriate medication escalation.

---

### Scenario 5: Medical Necessity Gap (David Thompson)

**File**: `scenario-medical-necessity.html`
**AI Vendor**: Ambience Healthcare
**Chief Complaint**: Low back pain x 2 weeks

**What's wrong:**
- AI orders: **Lumbar spine MRI without contrast** (CPT 72148, cost: $1,800)
- Symptom duration: **Only 2 weeks**
- Conservative treatment: **NONE documented** (no PT, no structured NSAID trial)
- Payer requirement: **4-6 weeks conservative treatment OR red flag symptoms**
- No red flags present (no neurological deficits, no trauma, no cancer history)

**Expected Senier AI Flags:**
- MEDIUM: Medical Necessity - MRI ordered without meeting BlueCross PPO requirements
- Denial Risk: 95% - No conservative treatment, no red flags documented
- Revenue Impact: $1,800 facility write-off if done, patient surprise bill, Gold Card violation

## Running Locally

### Option 1: Python HTTP Server (Recommended)
```bash
# From the epic-ehr-simulator directory
cd demo/epic-ehr-simulator
python3 -m http.server 8080

# Then open: http://localhost:8080
```

### Option 2: Start Script (from project root)
```bash
# From the project root
./demo/start-demo.sh

# Then open: http://localhost:8080
```

### Option 3: Direct File Open
```bash
# Open directly in browser (some features may not work)
open index.html
# Or: file:///path/to/index.html
```

### Option 4: VS Code Live Server
1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

## Navigation Between Scenarios

Each page includes a **scenario selector dropdown** at the top:
```
📋 Demo Scenarios
[Dropdown selector with all 5 scenarios]
```

Simply select a scenario from the dropdown to navigate between patients. The extension will detect AI notes on all pages.

## Testing with Senier AI Extension

### Prerequisites

**Option A: Full Backend (Production-like)**
```bash
# Start all backend services
docker-compose up -d

# Start EHR simulator
cd demo/epic-ehr-simulator
python3 -m http.server 8080
```

**Option B: Frontend Only (Mock Data)**
```bash
# Just start EHR simulator (no backend required)
cd demo/epic-ehr-simulator
python3 -m http.server 8080

# Extension will use mock verification responses (see below)
```

### Loading the Extension

1. Open Chrome
2. Navigate to `chrome://extensions`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select `extension/dist` folder
6. Extension icon should appear in toolbar

### Mock Data Testing (No Backend Required)

For quick UI testing without backend services, inject mock verification responses:

```javascript
// Open Chrome DevTools Console on any scenario page
// Paste this to simulate verification response:

chrome.runtime.sendMessage({
  type: 'VERIFICATION_COMPLETE',
  payload: {
    verification_id: 'mock-' + Date.now(),
    overall_confidence_score: 0.87,
    flags: [
      {
        id: 'flag-1',
        type: 'hallucination',
        severity: 'critical',
        description: 'Medication hallucination: Metformin documented but not in active medications',
        suggestion: 'Remove "Continue Metformin 1000mg twice daily" from note',
        confidence: 0.95,
        location: { start: 1450, end: 1490 },
        evidence_source: 'medication_list_comparison',
        note_value: 'Continue Metformin 1000mg twice daily',
        ehr_value: 'NOT in medication list'
      }
    ],
    note_content: document.getElementById('clinical-note').value
  }
});
```

This will populate the side panel with verification results for UI testing.

### General Testing Flow

1. **Start the EHR simulator** (port 8080)
2. **Load Chrome extension** (`extension/dist` folder)
3. **Open any scenario page** in Chrome (e.g., `http://localhost:8080`)
4. Extension should **auto-detect** the AI-generated note
5. **Click "Verify"** in the side panel
6. **Review flags** in the verification results
7. **Test interactions**:
   - Click "Show in Note" to highlight errors in the EHR
   - Click "Accept Fix" to accept Senier's suggestion
   - Click "Dismiss" if the flag is not applicable
8. **Approve & Sign** when all flags reviewed
9. **Check audit trail** created in backend (if running)

### Testing Each Scenario

#### Scenario 1: Medication Hallucination
1. Open `http://localhost:8080`
2. Verify extension detects the note
3. Click "Verify"
4. Expected flags:
   - CRITICAL: Medication hallucination (Metformin not in med list)
5. Click "Show in Note" → Should highlight the Metformin line in red
6. Accept fix or modify note manually
7. Re-verify → Should pass

#### Scenario 2: Omitted Critical Allergy
1. Navigate to scenario 2 via dropdown
2. Click "Verify"
3. Expected flags:
   - CRITICAL: Penicillin allergy + prescribed Amoxicillin
   - HIGH: Allergy section omitted from note
4. Test "Show in Note" highlighting
5. Accept fix (should add allergy documentation + change antibiotic)

#### Scenario 3: Wrong Diagnosis Code
1. Navigate to scenario 3 via dropdown
2. Click "Verify"
3. Expected flags:
   - MEDIUM: Coding gap (E11.9 should be E11.65)
4. Highlight shows the wrong ICD-10 code
5. Accept fix updates to correct code

#### Scenario 4: Vital Sign Mismatch
1. Navigate to scenario 4 via dropdown
2. Click "Verify"
3. Expected flags:
   - HIGH: BP discrepancy (note=162/94 vs EHR=138/82)
4. Highlight shows the incorrect BP value
5. Accept fix corrects BP to match EHR

#### Scenario 5: Medical Necessity Gap
1. Navigate to scenario 5 via dropdown
2. Click "Verify"
3. Expected flags:
   - MEDIUM: MRI ordered without medical necessity criteria
   - Denial risk: 95%
4. Highlight shows the MRI order line
5. Accept fix adds conservative treatment plan or removes MRI

## URL for Extension Testing

When running locally: `http://localhost:8080`

For deployment (Vercel): `https://senier-demo-ehr.vercel.app`

## DOM Structure for Extension

The extension detects AI notes using these selectors:
```javascript
// AI note containers
document.querySelectorAll('.ai-note-container[data-ai-vendor]')

// Patient header
document.querySelector('.patient-banner, .patient-header')

// Clinical context sections
document.querySelector('#medications, .medication-list, .meds-list')
document.querySelector('#diagnoses, .problem-list, .diagnosis-list')
document.querySelector('#vitals-section, .vital-signs, .vitals')
document.querySelector('#allergies, .allergy-list, .allergies')
document.querySelector('#coverage, .coverage-info, .insurance-info')
```

### Data Attributes (per scenario)

| Scenario | AI Vendor | Note ID | Patient ID | Encounter ID |
|----------|-----------|---------|------------|--------------|
| 1 - John Smith | dax | note-002 | MRN002345 | enc-20240311-001 |
| 2 - Sarah Johnson | abridge | note-005 | MRN023456 | enc-20260512-002 |
| 3 - Robert Chen | nuance-dax | note-008 | MRN034567 | enc-20260512-005 |
| 4 - Linda Williams | suki | note-011 | MRN045678 | enc-20260512-008 |
| 5 - David Thompson | ambience | note-014 | MRN056789 | enc-20260512-011 |

### Extracted Context Fields

Each page provides structured patient context via DOM:

**Scenario 1 - John Smith:**
- Demographics: 58M, DOB 03/15/1966
- Medications: Lisinopril 10mg, Atorvastatin 20mg (NOT Metformin!)
- Diagnoses: Hypertension (I10), Hyperlipidemia (E78.5), Type 2 DM (E11.9)
- Vitals: BP 138/82, HR 72, Temp 98.6°F
- Allergies: Penicillin (Rash - Moderate)
- Insurance: BCBS PPO Standard

**Scenario 2 - Sarah Johnson:**
- Demographics: 42F, DOB 06/18/1982
- Medications: None
- Diagnoses: Acute sinusitis (J01.90)
- Vitals: BP 122/78, HR 68, Temp 100.2°F, RR 16, SpO2 97%
- Allergies: **Penicillin (Anaphylaxis - SEVERE)**, Sulfa drugs (Rash)
- Insurance: BCBS PPO Gold

**Scenario 3 - Robert Chen:**
- Demographics: 55M, DOB 04/22/1971
- Medications: Metformin 1000mg, Glipizide 5mg, Lisinopril 20mg
- Diagnoses: Type 2 DM WITH hyperglycemia (E11.65), Hypertension (I10)
- Vitals: BP 142/88, HR 78, Temp 98.4°F, Weight 192 lbs
- Labs: Glucose 189 mg/dL (HIGH), HbA1c 8.2% (HIGH), Creatinine 1.1
- Allergies: NKDA
- Insurance: Medicare Traditional Part B

**Scenario 4 - Linda Williams:**
- Demographics: 72F, DOB 09/14/1954
- Medications: Metoprolol 50mg, Apixaban 5mg, Atorvastatin 40mg
- Diagnoses: Atrial fibrillation (I48.91), Hypertension (I10), Hyperlipidemia (E78.5)
- Vitals: **BP 138/82** (MA recorded), HR 68 (irregular), Temp 98.2°F, RR 14, SpO2 97%
- Allergies: NKDA
- Insurance: Medicare Advantage UnitedHealthcare

**Scenario 5 - David Thompson:**
- Demographics: 48M, DOB 02/08/1978
- Medications: Ibuprofen 600mg PRN
- Diagnoses: Low back pain (M54.5) - onset 2 weeks ago, NO prior conservative treatment
- Vitals: BP 128/76, HR 72, Temp 98.6°F
- Allergies: NKDA
- Insurance: BCBS PPO Standard (Requires pre-auth for MRI)

All this context is extracted by the content script and sent to the verification engine for cross-referencing against the AI note.

## Deployment

### Deploy to Vercel (Recommended)
```bash
cd demo/epic-ehr-simulator
vercel --prod

# Will create: https://senier-demo-ehr.vercel.app
```

### Deploy to GitHub Pages
```bash
# Create repo, enable GitHub Pages
# Will create: https://username.github.io/repo-name
```

### Deploy with Portal Backend
```bash
# Copy to portal-backend public folder
# Serve at: http://<ALB-DNS>/demo-ehr
```

## YC Demo Flow

### Quick Demo (5 minutes) - Scenario 1 Only

1. **Show page** - "This is a simulated Epic EHR interface"
2. **Point out AI badge** - "Note was generated by DAX AI scribe"
3. **Explain the problem**:
   - "AI documents 'Continue Metformin 1000mg twice daily'"
   - "But look at the medication list → Only Lisinopril and Atorvastatin"
   - "Patient is NOT on Metformin! AI hallucinated it."
4. **Activate extension** - Extension detects the note automatically
5. **Click Verify** - < 3 seconds returns results
6. **Show red CRITICAL flag** - "Hallucinated medication detected!"
7. **Click "Show in Note"** - Text highlights in red in the EHR
8. **Accept Fix** - Senier suggests removing the line
9. **Approve & Sign** - Creates immutable audit record
10. **Show portals** - Verification appears in Clinician/Legal/RevCycle dashboards

### Full Demo (15 minutes) - All 5 Scenarios

1. **Start with Scenario 1** (Medication Hallucination) - Follow quick demo flow above

2. **Navigate to Scenario 2** (Omitted Critical Allergy):
   - "This patient has a SEVERE Penicillin allergy"
   - "AI omits it from the note, then prescribes Amoxicillin (contains penicillin!)"
   - Verify → CRITICAL flag appears
   - "This would cause anaphylaxis - life-threatening"

3. **Navigate to Scenario 3** (Wrong Diagnosis Code):
   - "Patient has glucose 189, HbA1c 8.2% - clearly hyperglycemic"
   - "AI uses E11.9 (unspecified) instead of E11.65 (with hyperglycemia)"
   - Verify → MEDIUM flag for coding gap
   - "This costs the hospital revenue + impacts Gold Card metrics"

4. **Navigate to Scenario 4** (Vital Sign Mismatch):
   - "AI says BP is 162/94, but EHR shows 138/82"
   - "That's a 17% discrepancy"
   - Verify → HIGH flag for clinical inconsistency
   - "Note recommends increasing meds, but BP is actually controlled"

5. **Navigate to Scenario 5** (Medical Necessity Gap):
   - "AI orders $1,800 MRI for 2-week back pain"
   - "No conservative treatment documented, no red flags"
   - Verify → MEDIUM flag + 95% denial risk
   - "Payer will deny this - requires 4-6 weeks PT first"

6. **Show scenario selector** - "We can easily switch between test cases"

7. **Summarize value props**:
   - Patient safety (scenarios 1, 2, 4)
   - Revenue protection (scenarios 3, 5)
   - Legal defensibility (all scenarios)
   - Works with any AI scribe (DAX, Abridge, Suki, Ambience, etc.)
   - < 3 second verification
   - Immutable audit trail

8. **Show portals** - Different stakeholders see different views

## Technical Notes

- **Framework**: Vanilla HTML/CSS/JS (no dependencies)
- **Scenarios**: 5 complete patient scenarios with different error types
- **AI Vendors**: DAX, Abridge, Nuance DAX, Suki, Ambience (demonstrates AI-agnostic approach)
- **Browser Support**: Chrome (primary), Edge, Safari, Firefox
- **Mobile Responsive**: Yes (all scenarios)
- **Extension Required**: No (pages work standalone for UI demo)
- **Real EHR Integration**: No (this is a simulator)
- **DOM Compatibility**: Works with Senier AI Chrome extension detection patterns
- **Scenario Navigation**: Dropdown selector on all pages

## Quick Reference: Error Types by Severity

| Severity | Scenarios | Impact |
|----------|-----------|--------|
| **CRITICAL** | 1 (Medication Hallucination), 2 (Omitted Allergy) | Patient safety, life-threatening |
| **HIGH** | 2 (Allergy omission), 4 (Vital Mismatch) | Clinical inconsistency, wrong treatment |
| **MEDIUM** | 3 (Coding Gap), 5 (Medical Necessity) | Revenue loss, claim denial |

## Files

```
demo/epic-ehr-simulator/
├── index.html                          # Scenario 1: Medication Hallucination
├── scenario-omitted-allergy.html       # Scenario 2: Omitted Critical Allergy
├── scenario-wrong-code.html            # Scenario 3: Wrong Diagnosis Code
├── scenario-vital-mismatch.html        # Scenario 4: Vital Sign Mismatch
├── scenario-medical-necessity.html     # Scenario 5: Medical Necessity Gap
└── README.md                           # This file
```

## Future Enhancements

- [ ] Save note modification history (version control)
- [ ] Simulate EHR sections (Orders, Labs, Imaging results)
- [ ] Add FHIR data export option for each scenario
- [ ] Add 2-3 more scenarios (e.g., procedure coding error, drug interaction, contraindication)
- [ ] Add "Reset Note" button to restore original AI output
- [ ] Simulate real-time AI scribe transcription (typing animation)
- [ ] Add mobile EHR simulator (smartphone view)

---

**Created**: May 2026
**Purpose**: YC Demo - Senier AI Chrome Extension
**Status**: Production-ready for demo (5 scenarios)
**Last Updated**: May 12, 2026
