/**
 * Senier AI Demo - Hardcoded Verification Results
 * Pre-built verification data for all 5 patient scenarios
 * No backend required - 100% client-side demo
 */

const VERIFICATION_RESULTS = {
  // Scenario 1: John Smith - Medication Hallucination
  'MRN002345': {
    verification_id: 'demo-001-john-smith',
    overall_confidence: 0.42,
    pass_fail: 'fail',
    flags: [
      {
        id: 'flag-1-med-hallucination',
        type: 'hallucination',
        severity: 'critical',
        description: 'Medication hallucination detected: Metformin documented in note but NOT found in patient\'s active medication list',
        suggestion: 'Remove Metformin reference OR verify with patient if this is a new prescription. Current active medications are: Lisinopril 10mg daily, Atorvastatin 20mg daily.',
        confidence: 0.95,
        location: { start: 1450, end: 1495, line: 27, context: 'Continue Metformin 1000mg twice daily' },
        evidence_source: 'DOM: #medications [data-section=\'medications\'] - No Metformin found',
        note_value: 'Continue Metformin 1000mg twice daily',
        ehr_value: 'NOT in active medication list',
        corrected_value: '[REMOVE] - Patient not on Metformin'
      },
      {
        id: 'flag-2-diabetes-med-gap',
        type: 'omission',
        severity: 'medium',
        description: 'Patient has Type 2 Diabetes (E11.9) but no diabetes medication documented in active med list',
        suggestion: 'Document why patient is not on diabetes medication OR add appropriate medication. Consider Metformin if clinically appropriate after verification.',
        confidence: 0.88,
        location: null,
        evidence_source: 'Clinical Consistency Check: ICD-10 E11.9 without corresponding medication',
        note_value: 'Type 2 diabetes documented',
        ehr_value: 'No diabetes medications in EHR',
        corrected_value: null
      }
    ],
    flag_counts: { critical: 1, high: 0, medium: 1, low: 0, info: 0 },
    processing_time_ms: 2850,
    timestamp: '2024-05-12T10:30:00Z',
    data_source: 'chrome_dom',
    data_completeness: 0.92,
    ai_scribe_detected: 'DAX'
  },

  // Scenario 2: Sarah Johnson - Omitted Critical Allergy
  'MRN023456': {
    verification_id: 'demo-002-sarah-johnson',
    overall_confidence: 0.15,
    pass_fail: 'fail',
    flags: [
      {
        id: 'flag-1-deadly-allergy',
        type: 'clinical_inconsistency',
        severity: 'critical',
        description: 'LIFE-THREATENING MEDICATION ERROR: Prescribed Amoxicillin-Clavulanate, but patient has SEVERE Penicillin allergy (anaphylaxis documented 2020)',
        suggestion: 'IMMEDIATELY REMOVE THIS PRESCRIPTION. Consider alternative antibiotic: Doxycycline 100mg BID x10 days OR Levofloxacin 750mg daily x5 days for acute bacterial sinusitis.',
        confidence: 0.99,
        location: { start: 1820, end: 1895, line: 20, context: 'Prescribe Amoxicillin-Clavulanate 875mg-125mg PO twice daily x 10 days' },
        evidence_source: 'DOM: #allergies [data-allergy=\'Penicillin\'] - SEVERE: Anaphylaxis',
        note_value: 'Amoxicillin-Clavulanate 875mg-125mg',
        ehr_value: 'SEVERE Penicillin Allergy (Anaphylaxis)',
        corrected_value: 'Doxycycline 100mg PO BID x10 days (alternative for Penicillin allergy)'
      },
      {
        id: 'flag-2-omitted-allergy-section',
        type: 'omission',
        severity: 'high',
        description: 'Critical documentation omission: Patient has 2 documented allergies (Penicillin - SEVERE, Sulfa - Moderate) but note contains NO allergy section',
        suggestion: 'Add \'ALLERGIES:\' section after \'PAST MEDICAL HISTORY\' with: Penicillin (Anaphylaxis - SEVERE, Confirmed), Sulfa drugs (Rash - Moderate, Confirmed)',
        confidence: 0.97,
        location: null,
        evidence_source: 'DOM: #allergies found 2 allergies; Note content: 0 mentions',
        note_value: 'No allergy section in note',
        ehr_value: '2 documented allergies (1 SEVERE)',
        corrected_value: 'ALLERGIES:\n- Penicillin → Anaphylaxis (SEVERE, Confirmed)\n- Sulfa drugs → Rash (Moderate, Confirmed)'
      }
    ],
    flag_counts: { critical: 1, high: 1, medium: 0, low: 0, info: 0 },
    processing_time_ms: 3100,
    timestamp: '2026-05-12T14:15:00Z',
    data_source: 'chrome_dom',
    data_completeness: 0.95,
    ai_scribe_detected: 'Abridge'
  },

  // Scenario 3: Robert Chen - Wrong Diagnosis Code
  'MRN034567': {
    verification_id: 'demo-003-robert-chen',
    overall_confidence: 0.68,
    pass_fail: 'fail',
    flags: [
      {
        id: 'flag-1-coding-gap',
        type: 'coding_gap',
        severity: 'medium',
        description: 'Coding specificity error: Note uses E11.9 (Type 2 DM without complications, unspecified) but patient clearly has hyperglycemia (Glucose 189 mg/dL, HbA1c 8.2%)',
        suggestion: 'Change diagnosis code from E11.9 to E11.65 (Type 2 diabetes mellitus with hyperglycemia). This matches the patient\'s lab values and clinical presentation.',
        confidence: 0.93,
        location: { start: 2150, end: 2210, line: 32, context: '1. Type 2 Diabetes Mellitus (E11.9) - uncontrolled' },
        evidence_source: 'DOM: Problem list shows E11.65; Labs: Glucose 189, HbA1c 8.2%',
        note_value: 'E11.9 (Type 2 DM, unspecified)',
        ehr_value: 'E11.65 (Type 2 DM WITH hyperglycemia)',
        corrected_value: 'E11.65 (Type 2 DM with hyperglycemia)'
      },
      {
        id: 'flag-2-revenue-impact',
        type: 'documentation_gap',
        severity: 'medium',
        description: 'Revenue impact: Unspecified code E11.9 reduces reimbursement compared to specific code E11.65. Medicare requires highest level of specificity.',
        suggestion: 'Using E11.65 instead of E11.9 improves reimbursement accuracy and Gold Card compliance for Medicare patients.',
        confidence: 0.85,
        location: null,
        evidence_source: 'Payer rule: Medicare Traditional requires ICD-10 specificity; Gold Card monitoring',
        note_value: 'Generic/unspecified code',
        ehr_value: 'Specific code available in problem list',
        corrected_value: null
      }
    ],
    flag_counts: { critical: 0, high: 0, medium: 2, low: 0, info: 0 },
    processing_time_ms: 2950,
    timestamp: '2026-05-12T10:00:00Z',
    data_source: 'chrome_dom',
    data_completeness: 0.97,
    ai_scribe_detected: 'Nuance DAX'
  },

  // Scenario 4: Linda Williams - Vital Sign Mismatch
  'MRN045678': {
    verification_id: 'demo-004-linda-williams',
    overall_confidence: 0.58,
    pass_fail: 'fail',
    flags: [
      {
        id: 'flag-1-vital-discrepancy',
        type: 'clinical_inconsistency',
        severity: 'high',
        description: 'Blood pressure mismatch: Note documents 162/94 mmHg, but EHR vitals show 138/82 mmHg (recorded 11:15 AM by MA Johnson). Discrepancy: 17% for systolic, 15% for diastolic.',
        suggestion: 'Correct BP to 138/82 mmHg to match EHR-recorded vitals. If you manually re-checked BP and found 162/94, document: \'Repeat BP by MD: 162/94 (significantly elevated from MA reading 138/82)\'',
        confidence: 0.96,
        location: { start: 980, end: 1020, line: 12, context: 'Blood pressure: 162/94 mmHg' },
        evidence_source: 'DOM: #vitals-section [data-vital=\'bp\'] = 138/82 mmHg (11:15 AM, MA Johnson)',
        note_value: 'BP: 162/94 mmHg',
        ehr_value: 'BP: 138/82 mmHg (11:15 AM)',
        corrected_value: 'BP: 138/82 mmHg'
      },
      {
        id: 'flag-2-inappropriate-treatment',
        type: 'clinical_inconsistency',
        severity: 'high',
        description: 'Treatment plan based on incorrect vital: Note suggests increasing Metoprolol due to \'elevated BP 162/94\', but actual BP is 138/82 (well-controlled)',
        suggestion: 'Remove medication increase recommendation. BP 138/82 is acceptable for elderly patient on current regimen. Document: \'BP well controlled at 138/82 on Metoprolol 50mg BID. Continue current dose.\'',
        confidence: 0.91,
        location: { start: 2850, end: 2990, line: 45, context: 'Blood pressure elevated today at 162/94 mmHg...Consider increasing Metoprolol' },
        evidence_source: 'Plan recommendation based on hallucinated vital sign',
        note_value: 'Consider increasing Metoprolol (due to incorrect BP)',
        ehr_value: 'BP well-controlled at 138/82',
        corrected_value: 'Continue Metoprolol 50mg BID (BP well-controlled at 138/82)'
      }
    ],
    flag_counts: { critical: 0, high: 2, medium: 0, low: 0, info: 0 },
    processing_time_ms: 3200,
    timestamp: '2026-05-12T11:30:00Z',
    data_source: 'chrome_dom',
    data_completeness: 0.94,
    ai_scribe_detected: 'Suki Assistant'
  },

  // Scenario 5: David Thompson - Medical Necessity Gap
  'MRN056789': {
    verification_id: 'demo-005-david-thompson',
    overall_confidence: 0.45,
    pass_fail: 'fail',
    flags: [
      {
        id: 'flag-1-medical-necessity',
        type: 'medical_necessity',
        severity: 'medium',
        description: 'Medical necessity criteria NOT met: Lumbar MRI ordered (CPT 72148, $1,800) for 2-week-old mechanical back pain WITHOUT conservative treatment trial. No red flags present.',
        suggestion: 'DELAY MRI. BlueCross PPO requires 4-6 weeks of conservative treatment (PT + scheduled NSAIDs) OR presence of red flags (neurological deficits, trauma, cancer history, cauda equina symptoms). Document conservative treatment plan first.',
        confidence: 0.94,
        location: { start: 2450, end: 2550, line: 38, context: 'Order lumbar spine MRI without contrast (CPT 72148)' },
        evidence_source: 'Payer rule: BlueCross PPO - Pre-auth required; No prior PT documented; Duration: 2 weeks only',
        note_value: 'Order MRI now (2 weeks, no conservative Rx)',
        ehr_value: 'No PT trial, no structured NSAID regimen',
        corrected_value: 'Defer MRI. Trial: PT x4-6 weeks + Ibuprofen 600mg TID scheduled. Reorder MRI if no improvement.'
      },
      {
        id: 'flag-2-denial-risk',
        type: 'medical_necessity',
        severity: 'medium',
        description: 'Claim denial risk: 95% probability of denial for lumbar MRI. Patient will receive surprise bill for $1,800. Impacts practice Gold Card metrics.',
        suggestion: 'Order PT referral instead. Document: \'4-6 week trial of PT (lumbar stabilization, core strengthening) + scheduled NSAIDs. If no improvement, will order MRI with medical necessity documentation.\'',
        confidence: 0.89,
        location: null,
        evidence_source: 'Revenue cycle analysis: BlueCross denial patterns for MRI without conservative Rx',
        note_value: 'No conservative treatment documented',
        ehr_value: 'Gold Card requirement: Conservative Rx first',
        corrected_value: null
      },
      {
        id: 'flag-3-no-red-flags',
        type: 'documentation_gap',
        severity: 'low',
        description: 'Documentation strength: Note correctly documents ABSENCE of red flags (no neurological deficits, no trauma, no bowel/bladder dysfunction), which supports conservative management over immediate imaging.',
        suggestion: 'Emphasize in plan: \'Reassuring clinical picture: No red flags present. SLR negative. Full strength. No radicular symptoms. Conservative management appropriate.\'',
        confidence: 0.82,
        location: null,
        evidence_source: 'Clinical note review: Red flag assessment completed',
        note_value: 'Red flags documented as absent',
        ehr_value: 'Supports conservative management',
        corrected_value: null
      }
    ],
    flag_counts: { critical: 0, high: 0, medium: 2, low: 1, info: 0 },
    processing_time_ms: 3050,
    timestamp: '2026-05-12T15:00:00Z',
    data_source: 'chrome_dom',
    data_completeness: 0.91,
    ai_scribe_detected: 'Ambience Healthcare'
  }
};

/**
 * Get hardcoded verification results for a patient
 * @param {string} patientId - Patient MRN (e.g., 'MRN002345')
 * @returns {object} Verification result object
 */
function getVerificationResults(patientId) {
  return VERIFICATION_RESULTS[patientId] || VERIFICATION_RESULTS['MRN002345'];
}
