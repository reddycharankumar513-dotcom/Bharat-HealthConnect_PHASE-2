import { db } from '../db.js';
import { emitOperationalEvent, refreshFacilityAndJurisdictionMetrics } from './governmentEventService.js';

export interface FeedbackQuestionTemplate {
  key: string;
  label: string;
  labelHi: string;
  labelTe: string;
}

const DEFAULT_MODULE_TEMPLATES: Record<string, { moduleName: string; questions: FeedbackQuestionTemplate[] }> = {
  DOCTOR: {
    moduleName: 'Doctor Consultation',
    questions: [
      { key: 'communication', label: 'Doctor communication & listening', labelHi: 'डॉक्टर का संवाद और ध्यान', labelTe: 'వైద్యుని సంభాషణ మరియు శ్రద్ధ' },
      { key: 'waitTime', label: 'OPD waiting time experience', labelHi: 'ओपीडी प्रतीक्षा समय', labelTe: 'OPD వేచి ఉండే సమయం' },
      { key: 'clarity', label: 'Clarity of instructions & follow-up', labelHi: 'निर्देशों और फॉलो-अप की स्पष्टता', labelTe: 'సూచనలు మరియు ఫాలో-అప్ స్పష్టత' },
    ],
  },
  HOSPITAL: {
    moduleName: 'Hospital Administration',
    questions: [
      { key: 'cleanliness', label: 'Ward cleanliness & hygiene', labelHi: 'वार्ड की स्वच्छता', labelTe: 'వార్డు శుభ్రత' },
      { key: 'infrastructure', label: 'Hospital infrastructure & amenities', labelHi: 'अस्पताल सुविधाएं', labelTe: 'ఆసుపత్రి మౌలిక సదుపాయాలు' },
      { key: 'coordination', label: 'Department coordination', labelHi: 'विभाग समन्वय', labelTe: 'విభాగాల సమన్వయం' },
    ],
  },
  PHC: {
    moduleName: 'Primary Health Centre (PHC / CHC)',
    questions: [
      { key: 'accessibility', label: 'PHC accessibility & travel ease', labelHi: 'पीएचसी की सुलभता', labelTe: 'PHC అందుబాటు' },
      { key: 'staffAvailability', label: 'Medical Officer / ANM availability', labelHi: 'चिकित्सा अधिकारी उपलब्धता', labelTe: 'వైద్య సిబ్బంది లభ్యత' },
      { key: 'responseTime', label: 'Alert acknowledgement & response speed', labelHi: 'त्वरित प्रतिक्रिया समय', labelTe: 'స్పందన వేగం' },
    ],
  },
  PHARMACY: {
    moduleName: 'Pharmacy & Dispensing',
    questions: [
      { key: 'availability', label: 'Prescribed medicine availability', labelHi: 'दवाओं की उपलब्धता', labelTe: 'మందుల లభ్యత' },
      { key: 'dispensingExperience', label: 'Pharmacist guidance on dosage', labelHi: 'फार्मासिस्ट मार्गदर्शन', labelTe: 'మందుల మోతాదు సూచనలు' },
      { key: 'waitTime', label: 'Counter waiting time', labelHi: 'काउंटर प्रतीक्षा समय', labelTe: 'కౌంటర్ వేచి సమయం' },
    ],
  },
  LABORATORY: {
    moduleName: 'Diagnostic Laboratory',
    questions: [
      { key: 'sampleCollection', label: 'Sample collection hygiene & comfort', labelHi: 'सैंपल संग्रह स्वच्छता', labelTe: 'నమూనా సేకరణ శుభ్రత' },
      { key: 'turnaround', label: 'Report turnaround speed', labelHi: 'रिपोर्ट समयबद्धता', labelTe: 'రిపోర్ట్ వేగం' },
    ],
  },
  AMBULANCE: {
    moduleName: 'Ambulance & Emergency SOS',
    questions: [
      { key: 'responseExperience', label: 'Ambulance arrival speed', labelHi: 'एम्बुलेंस पहुंचने का समय', labelTe: 'అంబులెన్స్ చేరుకునే వేగం' },
      { key: 'coordination', label: 'Hospital emergency handoff', labelHi: 'अस्पताल समन्वय', labelTe: 'ఆసుపత్రి సమన్వయం' },
    ],
  },
  AI_ASSISTANT: {
    moduleName: 'Multilingual AI Health Copilot',
    questions: [
      { key: 'helpfulness', label: 'Guidance helpfulness & accuracy', labelHi: 'मार्गदर्शन की उपयोगिता', labelTe: 'సమాచారం ఉపయోగకరం' },
      { key: 'languageQuality', label: 'Hindi / Telugu / English clarity', labelHi: 'भाषा की स्पष्टता', labelTe: 'తెలుగు/భాషా స్పష్టత' },
      { key: 'safetyFlag', label: 'Free from unsafe or confusing claims', labelHi: 'सुरक्षित और सटीक जानकारी', labelTe: 'సురక్షితమైన సూచనలు' },
    ],
  },
};

export function getFeedbackTemplateForModule(moduleId: string) {
  const key = String(moduleId || 'HOSPITAL').toUpperCase();
  const matched = DEFAULT_MODULE_TEMPLATES[key];
  if (matched) return { moduleId: key, ...matched };
  return {
    moduleId: key,
    moduleName: key.replace(/_/g, ' '),
    questions: [
      { key: 'serviceExperience', label: 'Overall operational experience', labelHi: 'समग्र अनुभव', labelTe: 'మొత్తం సేవా అనుభవం' },
      { key: 'timeliness', label: 'Response timeliness', labelHi: 'समयबद्धता', labelTe: 'సమయపాలన' },
      { key: 'communication', label: 'Communication & clarity', labelHi: 'संवाद की स्पष्टता', labelTe: 'సంభాషణ స్పష్టత' },
    ],
  };
}

export interface FeedbackAnalysisResult {
  detectedLanguage: 'en' | 'hi' | 'te' | 'te-en' | 'hi-en';
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'URGENT';
  sentimentScore: number; // -1.0 to +1.0
  category: string;
  urgencyLevel: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
  topics: string[];
  recommendedDepartment: string;
  suggestedAction: string;
  summary: string;
}

/**
 * Deterministic multilingual NLP classifier for English, Hindi, Telugu & code-mixed Telugu-English feedback.
 * Evaluates text cleanly without transmitting PII or auto-penalizing individual healthcare workers.
 */
export function analyzeMultilingualFeedback(
  comment: string,
  rating: number,
  moduleId: string
): FeedbackAnalysisResult {
  const text = String(comment || '').trim();
  const lower = text.toLowerCase();

  // 1. Language detection (Unicode ranges + code-mixed transliterated markers)
  const hasTelugu = /[\u0C00-\u0C7F]/.test(text);
  const hasHindi = /[\u0900-\u097F]/.test(text);
  const hasLatin = /[a-zA-Z]{2,}/.test(text);
  const hasCodeMixedTe = /\b(chala|baaga|ledhu|levu|ekkuva|bagundi|samayam|mandulu|nenu|hospital lo|doctor garu|ayindi|raaledu)\b/i.test(lower);
  const hasCodeMixedHi = /\b(bahut|accha|nahi|kharaab|deri|dawai|safai|theek|badiya|madad)\b/i.test(lower);

  let detectedLanguage: FeedbackAnalysisResult['detectedLanguage'] = 'en';
  if (hasTelugu && (hasLatin || hasCodeMixedTe)) detectedLanguage = 'te-en';
  else if (hasTelugu) detectedLanguage = 'te';
  else if (hasCodeMixedTe) detectedLanguage = 'te-en';
  else if (hasHindi && (hasLatin || hasCodeMixedHi)) detectedLanguage = 'hi-en';
  else if (hasHindi) detectedLanguage = 'hi';
  else if (hasCodeMixedHi) detectedLanguage = 'hi-en';

  // 2. Complaint category & topic extraction
  const topics: string[] = [];
  let category = 'GENERAL_EXPERIENCE';
  let recommendedDepartment = 'Hospital Quality & Operations';
  let suggestedAction = 'Log insight for periodic departmental review.';

  if (/wait|delay|slow|late|queue|deri|ekkuva|samayam|आने में देर|ఆలస్యం|వేచి/.test(lower)) {
    topics.push('WAIT_TIME');
    category = 'WAIT_TIME_DELAY';
    recommendedDepartment = 'OPD / Queue Coordination';
    suggestedAction = 'Review OPD slot pacing and queue token bottleneck at peak hours.';
  }
  if (/medicine|stock|out of stock|tablets|mandulu|levu|dawai|nahi|दवा|మందులు లేవు/.test(lower)) {
    topics.push('MEDICINE_AVAILABILITY');
    category = 'MEDICINE_SHORTAGE';
    recommendedDepartment = 'Pharmacy & Essential Drug Store';
    suggestedAction = 'Audit essential medicine buffer levels and trigger replenishment check.';
  }
  if (/clean|dirty|hygiene|washroom|toilet|sanit|safai|గలీజు|శుభ్రత|गंदगी/.test(lower)) {
    topics.push('FACILITY_HYGIENE');
    category = 'CLEANLINESS_INFRASTRUCTURE';
    recommendedDepartment = 'Housekeeping & Maintenance';
    suggestedAction = 'Schedule facility sanitation audit with housekeeping supervisor.';
  }
  if (/rude|ignored|behavior|behaviour|absent|no doctor|doctor ledhu|कोई डॉक्टर नहीं|వైద్యులు లేరు/.test(lower)) {
    topics.push('STAFF_AVAILABILITY_OR_CONDUCT');
    category = 'STAFF_AVAILABILITY';
    recommendedDepartment = 'District Medical & Health Officer / HR';
    suggestedAction = 'Verify duty roster coverage (human review required before any administrative action).';
  }
  if (/unsafe|wrong dose|harm|critical|emergency|dangerous|गलत|ప్రమాద/.test(lower)) {
    topics.push('CLINICAL_OR_AI_SAFETY');
    category = 'SAFETY_ESCALATION';
    recommendedDepartment = 'Clinical Safety & Medical Superintendent';
    suggestedAction = 'Flag for urgent clinician safety verification and audit trail review.';
  }

  // 3. Sentiment & Urgency
  const positiveHits = (lower.match(/\b(good|great|helpful|fast|clean|kind|polite|excellent|baaga|bagundi|accha|badiya|సంతృప్తి|బాగుంది|अच्छा|धन्यवाद)\b/g) || []).length;
  const negativeHits = (lower.match(/\b(bad|poor|worst|slow|late|delay|rude|missing|none|no medicine|levu|ledhu|ekkuva|kharaab|nahi|బాగాలేదు|సమస్య|खराब)\b/g) || []).length;
  const urgentHits = (lower.match(/\b(unsafe|emergency|died|critical|severe|bleeding|never arrived|collapsed|ప్రమాద|असुरक्षित)\b/g) || []).length;

  let sentiment: FeedbackAnalysisResult['sentiment'] = 'NEUTRAL';
  let urgencyLevel: FeedbackAnalysisResult['urgencyLevel'] = 'LOW';

  if (urgentHits > 0 || (rating <= 1 && negativeHits > 0)) {
    sentiment = urgentHits > 0 ? 'URGENT' : 'NEGATIVE';
    urgencyLevel = urgentHits > 0 ? 'URGENT' : 'HIGH';
  } else if (rating <= 2 || negativeHits > positiveHits) {
    sentiment = 'NEGATIVE';
    urgencyLevel = 'MEDIUM';
  } else if (rating >= 4 || positiveHits > negativeHits) {
    sentiment = 'POSITIVE';
    urgencyLevel = 'LOW';
  }

  const rawScore = Math.max(-1, Math.min(1, ((rating - 3) / 2) * 0.65 + (positiveHits - negativeHits) * 0.15));
  const sentimentScore = Math.round(rawScore * 100) / 100;

  return {
    detectedLanguage,
    sentiment,
    sentimentScore,
    category,
    urgencyLevel,
    topics: topics.length ? topics : [moduleId.toUpperCase()],
    recommendedDepartment,
    suggestedAction,
    summary: `Classified as ${sentiment} (${detectedLanguage}) under ${category}. AI suggestion pending human officer review.`,
  };
}

export async function recordAndAnalyzeFeedback(params: {
  moduleId: string;
  interactionRef?: string | null;
  facilityId?: string | null;
  stateCode?: string;
  districtId?: string;
  rating: number;
  answersJson?: string;
  comment: string;
  language?: string;
  isAnonymous?: boolean;
  submittedByUserId?: string | null;
  submittedByRole?: string | null;
  attachmentUrl?: string | null;
}) {
  const num = `BHC-FBK-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const feedback = await db.serviceFeedback.create({
    data: {
      feedbackNumber: num,
      moduleId: String(params.moduleId || 'HOSPITAL').toUpperCase(),
      interactionRef: params.interactionRef || null,
      facilityId: params.facilityId || null,
      stateCode: params.stateCode || 'AP',
      districtId: params.districtId || 'dist-ap-guntur',
      rating: Math.max(1, Math.min(5, Math.round(Number(params.rating || 5)))),
      answersJson: params.answersJson || '{}',
      comment: params.comment.slice(0, 800),
      language: params.language || 'en',
      isAnonymous: Boolean(params.isAnonymous),
      submittedByUserId: params.isAnonymous ? null : params.submittedByUserId || null,
      submittedByRole: params.submittedByRole || 'PATIENT',
      attachmentUrl: params.attachmentUrl || null,
      isSyntheticDemo: true,
    },
  });

  const nlp = analyzeMultilingualFeedback(params.comment, feedback.rating, feedback.moduleId);
  const analysis = await db.feedbackAnalysis.create({
    data: {
      feedbackId: feedback.id,
      moduleId: feedback.moduleId,
      detectedLanguage: nlp.detectedLanguage,
      sentiment: nlp.sentiment,
      sentimentScore: nlp.sentimentScore,
      category: nlp.category,
      urgencyLevel: nlp.urgencyLevel,
      topicsJson: JSON.stringify(nlp.topics),
      recommendedDepartment: nlp.recommendedDepartment,
      suggestedAction: nlp.suggestedAction,
      summary: nlp.summary,
      humanReviewed: false,
      isSyntheticDemo: true,
    },
  });

  await emitOperationalEvent({
    sourceModule: feedback.moduleId,
    eventType: 'SERVICE_FEEDBACK_RECORDED',
    severity: nlp.urgencyLevel === 'URGENT' ? 'HIGH' : 'INFO',
    facilityId: feedback.facilityId,
    stateCode: feedback.stateCode,
    districtId: feedback.districtId,
    entityType: 'ServiceFeedback',
    entityId: feedback.id,
    idempotencyKey: `fbk:${feedback.id}`,
    payload: { rating: feedback.rating, sentiment: nlp.sentiment, category: nlp.category },
  });

  void refreshFacilityAndJurisdictionMetrics(feedback.facilityId);
  return { feedback, analysis };
}
