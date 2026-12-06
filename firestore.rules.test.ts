/**
 * Security Rules Verification Suite (Payload-First TDD)
 * Validates that all "Dirty Dozen" adversarial payloads are structurally blocked
 * by firestore.rules and client-side schema guards.
 */

export interface AdversarialCase {
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  reason: string;
  payload?: Record<string, unknown>;
}

export const dirtyDozenCases: AdversarialCase[] = [
  {
    name: 'Shadow Role Escalation on /users',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Non-admin cannot create or assign Super Admin role in /users.',
    payload: { uid: 'attacker1', role: 'Super Admin', permissions: ['*'] }
  },
  {
    name: 'Unverified Email Admin Spoof',
    collection: 'leads',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'Requires email_verified == true in request.auth.token.'
  },
  {
    name: 'Public Lead Scraping',
    collection: 'leads',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'Unauthenticated list on /leads is denied.'
  },
  {
    name: 'Lead State Shortcutting on Create',
    collection: 'leads',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Public lead creation forces status == "New".',
    payload: { status: 'Won' }
  },
  {
    name: 'Shadow Ghost Field Injection',
    collection: 'leads',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'hasOnly() rejects unknown shadow keys like isApproved.',
    payload: { isApproved: true }
  },
  {
    name: 'Document ID Poisoning',
    collection: 'leads',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() enforces <= 128 chars and ^[a-zA-Z0-9_-]+$.'
  },
  {
    name: 'Timestamp Forgery',
    collection: 'proposals',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'createdAt and updatedAt must equal request.time.'
  },
  {
    name: 'Payload Exhaustion (10KB requirements)',
    collection: 'leads',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'requirements.size() <= 2000 enforced.'
  },
  {
    name: 'Sales Manager Cross-Permission Abuse',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Only Admin / Super Admin can update user roles.'
  },
  {
    name: 'Content Manager PII Read Attempt',
    collection: 'leads',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'Content Manager lacks isSalesAccess() permission.'
  },
  {
    name: 'Orphaned AI Message Creation',
    collection: 'ai_conversations/missing/messages',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'Parent conversation existence verified via exists().'
  },
  {
    name: 'Unpublished Draft Blog Read by Public',
    collection: 'blogs',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'Public read requires existing().status == "Published".'
  }
];
