import { initializeApp } from 'firebase/app'
import { getFirestore, collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore'
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { siteConfig } from '../config/siteConfig'

const app = initializeApp(siteConfig.firebase)
export const db = getFirestore(app)
export const storage = getStorage(app)

export const fallbackProjects = [
  {
    id: '1',
    title_en: 'House Reconstruction — Westmount Surrey Gardens',
    title_fr: 'Reconstruction résidentielle — Westmount Surrey Gardens',
    description_en: 'Full house reconstruction, structural wood framing, and ICF residential extension.',
    description_fr: 'Reconstruction complète, charpente structurale en bois et agrandissement résidentiel en coffrage isolant (ICF).',
    coordinates: { lat: 45.49152, lng: -73.614106 },
    gallery: [
      'https://firebasestorage.googleapis.com/v0/b/monolith-4fa4b.firebasestorage.app/o/projects%2Fwestmount-surrey-1.jpg?alt=media&token=bcb3a4b1-de07-4638-892a-5b976dd6b086',
    ],
  },
]

export async function fetchPortfolioProjects() {
  try {
    const querySnapshot = await getDocs(collection(db, 'projects'))
    const fetched = []
    querySnapshot.forEach((doc) => fetched.push({ id: doc.id, ...doc.data() }))
    return fetched.length > 0 ? fetched : fallbackProjects
  } catch (err) {
    console.warn('Firestore unavailable, using fallback Montreal project data.', err)
    return fallbackProjects
  }
}

/**
 * Uploads an architectural plan (PDF/image) to Firebase Storage (`plan-uploads/`)
 * and records a structured document in Firestore (`plan_requests`) so it can be
 * imported directly into Bathify for CV-assisted takeoff, while also notifying Formspree.
 */
export async function submitPlanOrLead({
  name,
  email,
  phone = '',
  location = '',
  projectType = '',
  message = '',
  estimateSummary = null,
  planFile = null,
  locale = 'fr',
}) {
  let uploadedFileMeta = null

  // 1. Attempt Firebase Storage upload if a plan PDF/image was attached
  if (planFile) {
    try {
      const safeName = planFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `plan-uploads/${Date.now()}_${safeName}`
      const fileRef = storageRef(storage, storagePath)
      const snapshot = await uploadBytes(fileRef, planFile, {
        contentType: planFile.type || 'application/pdf',
      })
      let downloadUrl = null
      try {
        downloadUrl = await getDownloadURL(snapshot.ref)
      } catch {
        // Storage read rules are admin-only by design; Bathify/admin reads via authenticated SDK
        downloadUrl = null
      }
      uploadedFileMeta = {
        fileName: planFile.name,
        fileSize: planFile.size,
        contentType: planFile.type || 'application/pdf',
        storagePath,
        downloadUrl,
      }
    } catch (storageErr) {
      console.warn('Firebase Storage upload skipped/blocked (deploy storage.rules to enable):', storageErr)
    }
  }

  // 2. Attempt Firestore record in `plan_requests` for direct Bathify database import
  let firestoreDocId = null
  try {
    const docRef = await addDoc(collection(db, 'plan_requests'), {
      name,
      email,
      phone,
      location,
      projectType,
      message,
      locale,
      estimateSummary,
      planFile: uploadedFileMeta,
      status: 'pending_review',
      createdAt: serverTimestamp(),
    })
    firestoreDocId = docRef.id
  } catch (dbErr) {
    console.warn('Firestore plan_requests write skipped/blocked (deploy firestore.rules to enable):', dbErr)
  }

  // 3. Always transmit lead notification to Formspree
  const payload = {
    name,
    email,
    phone,
    location,
    type: projectType,
    locale,
    message,
    estimate_summary: estimateSummary
      ? `${estimateSummary.sqft} sqft | ${estimateSummary.floors} floor(s) | Basement: ${estimateSummary.basement} | Ballpark: ${estimateSummary.rangeFormatted}`
      : 'None',
    plan_file: uploadedFileMeta
      ? `${uploadedFileMeta.fileName} (Storage: ${uploadedFileMeta.storagePath}${uploadedFileMeta.downloadUrl ? ' | ' + uploadedFileMeta.downloadUrl : ''})`
      : planFile
        ? `${planFile.name} (${Math.round(planFile.size / 1024)} KB — local attachment pending storage rules)`
        : 'None',
    firestore_request_id: firestoreDocId || 'not-synced',
  }

  const res = await fetch(siteConfig.formspreeEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`Formspree submission failed (${res.status})`)
  }

  return {
    ok: true,
    firestoreDocId,
    uploadedFileMeta,
  }
}
