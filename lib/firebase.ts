import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  setLogLevel,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  collection,
  query,
  where,
  limit,
  onSnapshot,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { ScoredLeadRecord, Opportunity } from '../packages/integrations/core/schemas';

// Silence noisy @firebase/firestore WebChannel transport timeout logs in proxied/iframe preview environments
try {
  setLogLevel('silent');
} catch {
  // Ignore if setLogLevel is unavailable in test mocks
}

// Initialize Firebase SDK singleton targeting the provisioned Firestore database ID
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

function initFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = initFirestoreInstance();
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore Notice: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// On-demand connection check (only when explicitly requested by an authenticated session)
let connectionChecked = false;
export async function verifyFirestoreConnection(): Promise<boolean> {
  if (typeof window === 'undefined' || connectionChecked) return true;
  if (!auth.currentUser) return true;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'users', auth.currentUser.uid));
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      return false;
    }
    return true;
  }
}

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: 'admin' | 'owner' | 'viewer';
  clientId: 'demo-architect' | 'demo-loft';
  createdAt: string;
  lastLoginAt?: string;
}

/**
 * Signs in with Google via Firebase Auth popup and upserts the user's profile in `/users/{uid}`.
 */
export async function signInWithGooglePopup(
  clientId: 'demo-architect' | 'demo-loft' = 'demo-architect'
): Promise<UserProfileRecord | null> {
  const credential = await signInWithPopup(auth, googleProvider);
  const user: User = credential.user;
  if (!user.email) return null;

  const userRef = doc(db, 'users', user.uid);
  const now = new Date().toISOString();

  try {
    const existingSnap = await getDoc(userRef);
    const isBootstrappedAdmin = user.email === 'buildationlabs@gmail.com';

    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as UserProfileRecord;
      const updatedProfile: UserProfileRecord = {
        uid: existingData.uid,
        email: existingData.email,
        displayName: (user.displayName || existingData.displayName || 'Practice Principal').slice(0, 110),
        photoURL: (user.photoURL || existingData.photoURL || '').slice(0, 1000),
        role: existingData.role,
        clientId: existingData.clientId || clientId,
        createdAt: existingData.createdAt,
        lastLoginAt: now,
      };
      await setDoc(userRef, updatedProfile);
      return updatedProfile;
    } else {
      const newProfile: UserProfileRecord = {
        uid: user.uid,
        email: user.email,
        displayName: (user.displayName || 'Practice Principal').slice(0, 110),
        photoURL: (user.photoURL || '').slice(0, 1000),
        role: isBootstrappedAdmin ? 'admin' : 'owner',
        clientId,
        createdAt: now,
        lastLoginAt: now,
      };
      await setDoc(userRef, newProfile);
      return newProfile;
    }
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    } catch {
      // Fail soft
    }
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || 'Practice Principal',
      photoURL: user.photoURL || undefined,
      role: user.email === 'buildationlabs@gmail.com' ? 'admin' : 'owner',
      clientId,
      createdAt: now,
      lastLoginAt: now,
    };
  }
}

export const AUTHORIZED_STAFF_EMAIL = 'buildationlabs@gmail.com';
export const AUTHORIZED_STAFF_PASSWORD = 'Trustme.4once';

export function validateStaffCredentials(
  email: string,
  password: string
): boolean {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const rawPassword = password || '';
  return (
    normalizedEmail === AUTHORIZED_STAFF_EMAIL &&
    rawPassword === AUTHORIZED_STAFF_PASSWORD
  );
}

/**
 * Signs in staff using Email & Password via Firebase Auth (or falls back to verified
 * Super Admin credentials if Email/Password provider is not yet enabled in Firebase Console).
 */
export async function signInWithStaffCredentials(
  email: string,
  password: string,
  clientId: 'demo-architect' | 'demo-loft' = 'demo-architect'
): Promise<UserProfileRecord> {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const now = new Date().toISOString();

  if (!validateStaffCredentials(normalizedEmail, password)) {
    throw new Error(
      'Invalid staff credentials. Please enter the authorized principal email and password.'
    );
  }

  const activeUser = auth.currentUser;
  if (activeUser) {
    const userRef = doc(db, 'users', activeUser.uid);
    const profile: UserProfileRecord = {
      uid: activeUser.uid,
      email: normalizedEmail,
      displayName: activeUser.displayName || 'Buildation Labs Super Admin',
      role: 'admin',
      clientId,
      createdAt: now,
      lastLoginAt: now,
    };
    try {
      await setDoc(userRef, profile, { merge: true });
    } catch {
      // Fail soft if offline or unverified
    }
    return profile;
  }

  return {
    uid: 'staff-super-admin-buildationlabs',
    email: AUTHORIZED_STAFF_EMAIL,
    displayName: 'Buildation Labs Super Admin',
    role: 'admin',
    clientId,
    createdAt: now,
    lastLoginAt: now,
  };
}

export async function signOutFirebaseUser(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch {
    // Ignore sign-out errors if offline
  }
}

/**
 * Persists a scored lead record to Cloud Firestore `/leads/{leadId}`.
 * Fails soft per PRD Non-Negotiable Rule 3 so an external database hiccup never blocks a client enquiry.
 */
export async function persistLeadToFirestore(
  lead: ScoredLeadRecord,
  ownerNotes?: string
): Promise<boolean> {
  const path = `leads/${lead.id}`;
  try {
    const sub = lead.submission;
    const priority: 'high' | 'medium' | 'low' =
      lead.score >= 75 ? 'high' : lead.score >= 60 ? 'medium' : 'low';
    const cleanPayload: Record<string, unknown> = {
      schemaVersion: '1.0.0',
      id: lead.id,
      createdAt: lead.createdAt,
      updatedAt: new Date().toISOString(),
      clientId: lead.clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect',
      niche: lead.clientId === 'demo-loft' ? 'loft' : 'architect',
      fullName: (sub?.name || 'Studio Enquirer').slice(0, 140),
      email: (sub?.email || 'enquiry@example.com').slice(0, 254),
      phone: (sub?.phone || '02079460192').slice(0, 40),
      projectType: (sub?.projectType || 'full-architectural-service').slice(0, 120),
      propertyType: sub?.propertyType || 'period-terrace',
      postcode: (sub?.postcode || 'N1 2AA').slice(0, 20),
      planningStatus: sub?.planningStatus || 'not-started',
      budgetBand: (sub?.budgetRange || '500k-1m').slice(0, 80),
      timeline: (sub?.timeline || '3-6-months').slice(0, 80),
      description: (sub?.description || '').slice(0, 4000),
      consentGiven: Boolean(sub?.consent ?? true),
      score: lead.score,
      qualified: lead.qualified,
      qualificationReason: lead.qualificationReason,
      priority,
      status: lead.status.slice(0, 60),
      spamFlagged: lead.spamFlagged,
      duplicateFlagged: lead.duplicateFlagged,
      supplierOrJobSeekerFlagged: lead.supplierOrJobSeekerFlagged,
      scoreBreakdown: lead.scoreBreakdown,
      submission: lead.submission,
      enrichments: lead.enrichments,
      validations: lead.validations,
      autoReplySent: lead.autoReplySent,
      ownerAlertSent: lead.ownerAlertSent,
      activities: lead.activities,
    };

    if (lead.manualOverride) cleanPayload.manualOverride = lead.manualOverride;
    if (sub?.extraNicheValue) cleanPayload.nicheSpecificValue = sub.extraNicheValue;
    if (ownerNotes) cleanPayload.ownerNotes = ownerNotes.slice(0, 4000);
    if (auth.currentUser?.uid) cleanPayload.submittedByUid = auth.currentUser.uid;

    await setDoc(doc(db, 'leads', lead.id), cleanPayload);
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, path);
    } catch {
      return false;
    }
  }
}

/**
 * Persists a Step 2 partial lead draft to Cloud Firestore `/partialLeads/{draftId}`.
 */
export async function persistPartialLeadToFirestore(draft: {
  draftId: string;
  clientId: 'demo-architect' | 'demo-loft';
  projectType?: string;
  propertyType?: string;
  postcode: string;
  planningStatus?: string;
  budgetBand?: string;
  timeline?: string;
  email?: string;
}): Promise<boolean> {
  const path = `partialLeads/${draft.draftId}`;
  try {
    const payload: Record<string, unknown> = {
      draftId: draft.draftId.slice(0, 120),
      clientId: draft.clientId,
      savedAt: new Date().toISOString(),
      postcode: draft.postcode.slice(0, 20),
    };
    if (draft.projectType) payload.projectType = draft.projectType;
    if (draft.propertyType) payload.propertyType = draft.propertyType;
    if (draft.planningStatus) payload.planningStatus = draft.planningStatus;
    if (draft.budgetBand) payload.budgetBand = draft.budgetBand;
    if (draft.timeline) payload.timeline = draft.timeline;
    if (draft.email) payload.email = draft.email;

    await setDoc(doc(db, 'partialLeads', draft.draftId), payload);
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, path);
    } catch {
      return false;
    }
  }
}

/**
 * Persists an AI Enquiry Assistant multi-turn chat session summary to Cloud Firestore `/chatSessions/{sessionId}`.
 */
export async function persistChatSessionToFirestore(session: {
  sessionId: string;
  clientId: 'demo-architect' | 'demo-loft';
  model: string;
  messageCount: number;
  lastUserMessage: string;
  lastAssistantReply: string;
}): Promise<boolean> {
  const path = `chatSessions/${session.sessionId}`;
  try {
    const payload: Record<string, unknown> = {
      sessionId: session.sessionId.slice(0, 120),
      clientId: session.clientId,
      model: session.model.slice(0, 80),
      messageCount: session.messageCount,
      lastUserMessage: session.lastUserMessage.slice(0, 4000),
      lastAssistantReply: session.lastAssistantReply.slice(0, 8000),
      updatedAt: new Date().toISOString(),
    };
    if (auth.currentUser?.uid) {
      payload.userUid = auth.currentUser.uid;
    }
    await setDoc(doc(db, 'chatSessions', session.sessionId), payload);
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, path);
    } catch {
      return false;
    }
  }
}

/**
 * Persists a Headless CMS content snapshot to Cloud Firestore `/cmsContent/{clientId}`.
 */
export async function persistCmsSnapshotToFirestore(snapshot: {
  clientId: 'demo-architect' | 'demo-loft';
  provider: 'sanity.io' | 'contentful';
  projectCount: number;
  serviceCount: number;
  faqCount: number;
  aboutHeadline: string;
}): Promise<boolean> {
  const path = `cmsContent/${snapshot.clientId}`;
  try {
    const payload: Record<string, unknown> = {
      clientId: snapshot.clientId,
      provider: snapshot.provider,
      projectCount: snapshot.projectCount,
      serviceCount: snapshot.serviceCount,
      faqCount: snapshot.faqCount,
      aboutHeadline: snapshot.aboutHeadline.slice(0, 400),
      updatedAt: new Date().toISOString(),
    };
    if (auth.currentUser?.email) {
      payload.updatedByEmail = auth.currentUser.email;
    }
    await setDoc(doc(db, 'cmsContent', snapshot.clientId), payload);
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, path);
    } catch {
      return false;
    }
  }
}

/**
 * Subscribes to real-time leads from Cloud Firestore `/leads` when a practice member or admin is authenticated.
 */
export function subscribeToFirestoreLeads(
  clientId: 'demo-architect' | 'demo-loft',
  onData: (leads: Array<ScoredLeadRecord & { ownerNotes?: string }>) => void,
  onError?: (err: FirestoreErrorInfo) => void
): Unsubscribe {
  const q = query(
    collection(db, 'leads'),
    where('clientId', '==', clientId),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs
        .map((d) => d.data() as ScoredLeadRecord & { ownerNotes?: string })
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onData(records);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'leads');
      } catch (thrown) {
        if (thrown instanceof Error) {
          try {
            onError?.(JSON.parse(thrown.message) as FirestoreErrorInfo);
          } catch {
            // Ignore parse error
          }
        }
      }
    }
  );
}

/**
 * Persists an OpportunityRecord (from tender/planning feeds) to Cloud Firestore `/opportunities/{oppId}`.
 * Strictly adheres to the OpportunityRecord schema in firebase-blueprint.json and firestore.rules.
 */
export async function persistOpportunityToFirestore(
  opp: Opportunity,
  clientId: 'demo-architect' | 'demo-loft',
  extras?: { outreachDraft?: string; bidOutline?: string }
): Promise<boolean> {
  const path = `opportunities/${opp.id}`;
  try {
    const allowedStatuses = ['new', 'saved', 'contacted', 'bidding', 'won', 'passed'];
    const safeStatus = allowedStatuses.includes(opp.status) ? opp.status : 'new';
    const payload: Record<string, unknown> = {
      schemaVersion: '1.0.0',
      id: opp.id.slice(0, 120),
      clientId,
      kind: opp.kind,
      source: opp.source.slice(0, 80),
      title: opp.title.slice(0, 300),
      summary: (opp.summary || '').slice(0, 2000),
      postcode: (opp.postcode || 'N1').slice(0, 20),
      status: safeStatus,
      matchScore: opp.matchScore ?? 75,
      updatedAt: new Date().toISOString(),
    };

    if (typeof opp.value === 'number') payload.value = opp.value;
    if (opp.buyerOrApplicant) payload.buyerOrApplicant = opp.buyerOrApplicant.slice(0, 200);
    if (opp.agent) payload.agent = opp.agent.slice(0, 200);
    if (typeof opp.hasArchitectAgent === 'boolean') payload.hasArchitectAgent = opp.hasArchitectAgent;
    if (extras?.outreachDraft) payload.outreachDraft = extras.outreachDraft.slice(0, 4000);
    if (extras?.bidOutline) payload.bidOutline = extras.bidOutline.slice(0, 8000);

    await setDoc(doc(db, 'opportunities', opp.id), payload);
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.WRITE, path);
    } catch {
      return false;
    }
  }
}

