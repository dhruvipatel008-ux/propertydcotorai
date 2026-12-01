import { useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import seedData from '../data/app-data.json';
import { isSupabaseConfigured } from '../lib/supabase.js';

const USER_KEY = 'propertyDoctor_user';
const PROPERTIES_KEY = 'propertyDoctor_properties';
const PRICING_KEY = 'propertyDoctor_pricing';
const SETTINGS_KEY = 'propertyDoctor_settings';

const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'];

function safeRead(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function id(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getStoredPortfolio() {
  return safeRead(PROPERTIES_KEY, {
    properties: seedData.properties,
    inspections: seedData.inspections,
    selectedInspectionId: seedData.inspections[0]?.id || null,
    appraisalResults: {}
  });
}

function setStoredPortfolio(portfolio) {
  safeWrite(PROPERTIES_KEY, portfolio);
  return portfolio;
}

function conditionLabel(score) {
  if (score >= 86) return 'Healthy';
  if (score >= 75) return 'Monitor';
  if (score >= 62) return 'Repair Priority';
  return 'Critical Review';
}

function scoreFromDefects(defects) {
  const penalty = defects.reduce((total, defect) => {
    const severity = defect.severity;
    if (severity === 'Critical') return total + 18;
    if (severity === 'High') return total + 12;
    if (severity === 'Medium') return total + 7;
    return total + 3;
  }, 0);
  return Math.max(55, Math.min(94, 94 - penalty));
}

function publicFileMeta(file, index) {
  return {
    id: id('file'),
    name: file.name || `upload-${index + 1}`,
    type: file.type,
    size: file.size || 0,
    kind: file.type?.startsWith('video') ? 'video' : 'image',
    url: file.previewUrl || file.url || seedData.images.dubaiApartment,
    oversized: (file.size || 0) > 50 * 1024 * 1024
  };
}

function buildDemoDefects(files) {
  const images = seedData.images;
  const count = Math.min(3, Math.max(2, files.length || 2));
  return seedData.defectTemplates.slice(0, count).map((template, index) => ({
    id: id('def'),
    name: template.name,
    severity: template.severity,
    confidence: Math.max(74, template.confidence - index),
    location: template.location,
    image: images[template.imageKey] || files[index]?.url || images.dubaiApartment,
    possibleCause: template.possibleCause,
    underlyingIssue: template.underlyingIssue,
    recommendedAction: template.recommendedAction,
    repairStatus: 'Unresolved',
    repairNote: '',
    targetDate: '',
    estimate: template.estimate
  }));
}

async function getInitialStateImpl() {
  if (isSupabaseConfigured()) {
    toast('Supabase is configured. Demo local data remains active for this MVP preview.');
  }
  const currentUser = safeRead(USER_KEY, null);
  const settings = safeRead(SETTINGS_KEY, {});
  const pricingPlans = safeRead(PRICING_KEY, seedData.pricingPlans);
  const portfolio = getStoredPortfolio();
  return {
    currentUser: currentUser ? { ...currentUser, ...settings } : null,
    properties: Array.isArray(portfolio.properties) ? portfolio.properties : [],
    inspections: Array.isArray(portfolio.inspections) ? portfolio.inspections : [],
    selectedInspectionId: portfolio.selectedInspectionId || portfolio.inspections?.[0]?.id || null,
    pricingPlans,
    appraisalResults: portfolio.appraisalResults || {},
    adminMetrics: seedData.adminMetrics,
    accountTypes: seedData.accountTypes,
    navigation: seedData.navigation
  };
}

async function signInImpl({ email, password }) {
  const validEmail = /^\S+@\S+\.\S+$/.test(email || '');
  if (!validEmail || !password || password.length < 6) {
    toast.error('Check your email and password.');
    throw new Error('Invalid credentials');
  }
  const users = seedData.demoUsers;
  const found = users.find((user) => user.email === email && user.password === password);
  const user = found || {
    id: id('user'),
    email,
    displayName: email.split('@')[0],
    accountType: 'owner',
    companyName: '',
    subscription: 'basic',
    isAdmin: false
  };
  const session = { ...user, password: undefined };
  safeWrite(USER_KEY, session);
  toast.success('Signed in successfully');
  return session;
}

async function signUpImpl({ email, password, displayName, accountType }) {
  const validEmail = /^\S+@\S+\.\S+$/.test(email || '');
  if (!validEmail || !password || password.length < 6 || !displayName) {
    toast.error('Check your email and password.');
    throw new Error('Invalid signup');
  }
  const user = {
    id: id('user'),
    email,
    displayName,
    accountType,
    companyName: '',
    subscription: accountType === 'admin' ? 'business' : 'basic',
    isAdmin: accountType === 'admin'
  };
  safeWrite(USER_KEY, user);
  safeWrite(SETTINGS_KEY, user);
  toast.success('Demo account created');
  return user;
}

async function signOutImpl() {
  localStorage.removeItem(USER_KEY);
  toast.success('Signed out');
  return null;
}

async function createInspectionImpl(payload) {
  const files = Array.isArray(payload.files) ? payload.files : [];
  const validFiles = files.filter((file) => acceptedTypes.includes(file.type));
  if (!payload.name || !payload.location || !payload.propertyType || Number(payload.sizeSqft) <= 0 || Number(payload.rooms) < 0 || validFiles.length < 1) {
    toast.error('Please complete required property details and upload at least one supported file.');
    throw new Error('Invalid inspection details');
  }
  if (validFiles.some((file) => (file.size || 0) > 50 * 1024 * 1024)) {
    toast('Large demo files are previewed locally only.');
  }

  const portfolio = getStoredPortfolio();
  const fileMeta = validFiles.map(publicFileMeta);
  const defects = buildDemoDefects(fileMeta);
  const conditionScore = scoreFromDefects(defects);
  const propertyId = id('prop');
  const inspectionId = id('insp');
  const property = {
    id: propertyId,
    name: payload.name,
    location: payload.location,
    type: payload.propertyType,
    sizeSqft: Number(payload.sizeSqft),
    rooms: Number(payload.rooms),
    age: Number(payload.age || 0),
    ownerId: payload.userId || 'demo-user',
    image: fileMeta.find((file) => file.kind === 'image')?.url || seedData.images.dubaiApartment,
    latestConditionScore: conditionScore,
    status: conditionLabel(conditionScore),
    inspectionIds: [inspectionId]
  };
  const inspection = {
    id: inspectionId,
    propertyId,
    propertyName: payload.name,
    location: payload.location,
    propertyType: payload.propertyType,
    sizeSqft: Number(payload.sizeSqft),
    rooms: Number(payload.rooms),
    age: Number(payload.age || 0),
    notes: payload.notes || '',
    createdAt: new Date().toISOString(),
    conditionScore,
    status: 'Completed',
    demoMode: true,
    files: fileMeta,
    defects,
    summary: 'Demonstration Mode — simulated AI results for product preview only. Visible issues were generated from template diagnostic patterns and should be verified by a certified inspector.',
    reportId: id('report')
  };
  const next = {
    ...portfolio,
    properties: [property, ...(Array.isArray(portfolio.properties) ? portfolio.properties : [])],
    inspections: [inspection, ...(Array.isArray(portfolio.inspections) ? portfolio.inspections : [])],
    selectedInspectionId: inspectionId
  };
  setStoredPortfolio(next);
  toast.success('Demonstration inspection generated successfully');
  return { property, inspection, portfolio: next };
}

async function updateDefectStatusImpl({ inspectionId, defectId, repairStatus, repairNote, targetDate }) {
  if (!repairStatus) {
    toast.error('Defect status update failed.');
    throw new Error('Repair status required');
  }
  const portfolio = getStoredPortfolio();
  const inspections = (Array.isArray(portfolio.inspections) ? portfolio.inspections : []).map((inspection) => {
    if (inspection.id !== inspectionId) return inspection;
    return {
      ...inspection,
      defects: inspection.defects.map((defect) => defect.id === defectId ? { ...defect, repairStatus, repairNote, targetDate } : defect)
    };
  });
  const next = setStoredPortfolio({ ...portfolio, inspections });
  toast.success('Defect status saved');
  return next;
}

async function selectInspectionImpl(inspectionId) {
  const portfolio = getStoredPortfolio();
  const next = setStoredPortfolio({ ...portfolio, selectedInspectionId: inspectionId });
  return next;
}

async function updatePricingPlanImpl(plan) {
  if (!plan.name || Number(plan.price) < 0 || !Array.isArray(plan.features) || plan.features.length < 1) {
    toast.error('Pricing package could not be saved.');
    throw new Error('Pricing update failed');
  }
  const plans = safeRead(PRICING_KEY, seedData.pricingPlans).map((item) => item.id === plan.id ? { ...item, ...plan, price: Number(plan.price) } : item);
  safeWrite(PRICING_KEY, plans);
  toast.success('Pricing updated successfully');
  return plans;
}

async function selectPlanImpl(planId) {
  const user = safeRead(USER_KEY, null);
  if (!user) {
    toast.error('Unable to update plan.');
    throw new Error('No user');
  }
  const next = { ...user, subscription: planId };
  safeWrite(USER_KEY, next);
  safeWrite(SETTINGS_KEY, { ...safeRead(SETTINGS_KEY, {}), subscription: planId });
  toast.success('Plan selected. Payment integration pending.');
  return next;
}

async function updateUserSettingsImpl(settings) {
  const validEmail = /^\S+@\S+\.\S+$/.test(settings.email || '');
  const members = Array.isArray(settings.teamMembers) ? settings.teamMembers : [];
  const invalidTeam = members.some((member) => member.email && !/^\S+@\S+\.\S+$/.test(member.email));
  if (!settings.displayName || !validEmail || invalidTeam) {
    toast.error('Settings could not be saved. Check required fields.');
    throw new Error('Invalid settings');
  }
  const existing = safeRead(USER_KEY, {});
  const next = { ...existing, ...settings, isAdmin: settings.accountType === 'admin' };
  safeWrite(USER_KEY, next);
  safeWrite(SETTINGS_KEY, next);
  toast.success('Settings saved');
  return next;
}

async function saveAppraisalImpl(input) {
  if (!input.location || !input.propertyType || !input.condition || Number(input.sizeSqft) <= 0 || Number(input.bedrooms) < 0 || Number(input.age) < 0) {
    toast.error('Please complete required appraisal details.');
    throw new Error('Invalid appraisal details');
  }
  const comparable = seedData.appraisalComparables.find((item) =>
    input.location.toLowerCase().includes(item.location.toLowerCase()) || item.type === input.propertyType
  ) || seedData.appraisalComparables[0];
  const conditionMultiplier = input.condition === 'Excellent' ? 1.06 : input.condition === 'Good' ? 1 : input.condition === 'Needs repair' ? 0.9 : 0.84;
  const pricePerSqft = Math.round(comparable.pricePerSqft * conditionMultiplier);
  const mid = pricePerSqft * Number(input.sizeSqft);
  const result = {
    id: id('appraisal'),
    createdAt: new Date().toISOString(),
    input,
    comparable,
    pricePerSqft,
    minValue: Math.round(mid * 0.93),
    maxValue: Math.round(mid * 1.08),
    renovationImpact: input.condition === 'Needs repair' || input.condition === 'Poor' ? 'Targeted renovations may materially improve buyer confidence and negotiability.' : 'Current visible condition supports stronger marketability.',
    disclaimer: 'Indicative AI estimate only. This is not a RERA-certified valuation and should be verified by licensed professionals.'
  };
  const portfolio = getStoredPortfolio();
  const next = setStoredPortfolio({
    ...portfolio,
    appraisalResults: { ...(portfolio.appraisalResults || {}), [result.id]: result }
  });
  toast.success('Appraisal estimate generated');
  return { result, portfolio: next };
}

async function exportEstimateImpl(inspection) {
  if (!inspection) {
    toast.error('Repair estimate export failed.');
    throw new Error('No inspection');
  }
  const rows = inspection.defects.map((defect) => ({
    defect: defect.name,
    priority: defect.estimate.priority,
    labourCost: defect.estimate.labourCost,
    materialCost: defect.estimate.materialCost,
    minTotal: defect.estimate.minTotal,
    maxTotal: defect.estimate.maxTotal,
    materials: defect.estimate.materials
  }));
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${inspection.propertyName.replace(/\s+/g, '-')}-repair-estimate.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  toast.success('Repair estimate exported.');
  return rows;
}

async function shareReportImpl({ email }) {
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    toast.error('Enter a valid email address or choose copy link.');
    throw new Error('Invalid email');
  }
  await navigator.clipboard?.writeText(window.location.href);
  toast.success('Report share link copied');
  return true;
}

export function useSupabase() {
  const getInitialState = useCallback(getInitialStateImpl, []);
  const signIn = useCallback(signInImpl, []);
  const signUp = useCallback(signUpImpl, []);
  const signOut = useCallback(signOutImpl, []);
  const createInspection = useCallback(createInspectionImpl, []);
  const updateDefectStatus = useCallback(updateDefectStatusImpl, []);
  const selectInspection = useCallback(selectInspectionImpl, []);
  const updatePricingPlan = useCallback(updatePricingPlanImpl, []);
  const selectPlan = useCallback(selectPlanImpl, []);
  const updateUserSettings = useCallback(updateUserSettingsImpl, []);
  const saveAppraisal = useCallback(saveAppraisalImpl, []);
  const exportEstimate = useCallback(exportEstimateImpl, []);
  const shareReport = useCallback(shareReportImpl, []);

  return useMemo(() => ({
    getInitialState,
    signIn,
    signUp,
    signOut,
    createInspection,
    updateDefectStatus,
    selectInspection,
    updatePricingPlan,
    selectPlan,
    updateUserSettings,
    saveAppraisal,
    exportEstimate,
    shareReport
  }), [getInitialState, signIn, signUp, signOut, createInspection, updateDefectStatus, selectInspection, updatePricingPlan, selectPlan, updateUserSettings, saveAppraisal, exportEstimate, shareReport]);
}

export { acceptedTypes };
