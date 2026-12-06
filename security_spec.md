# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **No Public PII Access**: Visitor enquiries (`leads`), proposal submissions (`proposals`), client accounts (`clients`), internal staff profiles (`users`), and AI conversation logs (`ai_conversations`) contain PII and MUST NEVER be readable by unauthenticated visitors or non-authorized users.
2. **RBAC Enforcement**: Only verified internal team members present in `/users/{uid}` (with `status == 'Active'`) or the bootstrapped Super Admin (`hafeezsaima99@gmail.com` with `email_verified == true`) can access CRM and CMS management operations, scoped strictly to their assigned role (`Super Admin`, `Admin`, `Sales Manager`, `Content Manager`).
3. **Self-Assigned Role Prevention**: Authenticated users cannot self-assign or elevate their `role` or `permissions` in `/users/{uid}`. Only `Super Admin` / `Admin` can create or modify team roles (except the bootstrapped Super Admin initializing their own `Super Admin` profile).
4. **Public Intake Integrity**: Public visitors may submit `leads`, `proposals`, and `ai_conversations` without logging in, but `create` rules strictly enforce:
   - Exact schema key allowlists (`hasAll` + `hasOnly`)
   - Initial workflow state locked (`status == 'New'` for leads, `status == 'Submitted'` for proposals, `leadStatus in ['Browsing', 'Qualified', 'Escalated to Team', 'Booked Consultation']` for AI sessions)
   - Server-verified timestamps (`createdAt == request.time`, `updatedAt == request.time`)
   - Strict string length bounds and regex ID validation (`^[a-zA-Z0-9_-]+$`)
5. **Master Gate Subcollection Protection**: `/ai_conversations/{conversationId}/messages/{messageId}` verifies the parent conversation exists via `exists()` on create and restricts reads to authorized staff.
6. **Immutability**: `createdAt`, `id`, and `uid` fields are immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Role Escalation (`/users/attacker1`)**: `{ "uid": "attacker1", "name": "Mallory", "email": "m@evil.com", "role": "Super Admin", "permissions": ["*"], "status": "Active" }` -> `PERMISSION_DENIED` (non-admin cannot write `/users`).
2. **Unverified Admin Email Spoof (`/leads` list)**: Token with `email: "hafeezsaima99@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Public Lead Scraping (`getDocs(/leads)`)**: Unauthenticated or non-staff user attempting `list` on `/leads` -> `PERMISSION_DENIED`.
4. **Lead State Shortcutting (`/leads/lead1` create)**: Public visitor creating a lead with `"status": "Won"` instead of `"New"` -> `PERMISSION_DENIED`.
5. **Shadow Ghost Field Injection (`/leads/lead2` create)**: Valid lead payload plus `"isApproved": true` -> `PERMISSION_DENIED` (`hasOnly` check).
6. **ID Poisoning (`/leads/` + 500-char ID)**: Document ID exceeding 128 chars or containing invalid symbols `../admin` -> `PERMISSION_DENIED` (`isValidId`).
7. **Timestamp Forgery (`/proposals/prop1` create)**: Client sending `"createdAt": "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> `PERMISSION_DENIED` (`request.time` check).
8. **Payload Exhaustion / Denial of Wallet (`/leads/lead3` create)**: `requirements` field with 10,000 characters -> `PERMISSION_DENIED` (`size() <= 2000`).
9. **Sales Manager Cross-Permission Abuse (`/users/staff2` update)**: `Sales Manager` trying to change another user's `role` -> `PERMISSION_DENIED` (only `Admin` / `Super Admin` can mutate `/users`).
10. **Content Manager PII Access (`/leads/lead1` get)**: `Content Manager` trying to read customer leads -> `PERMISSION_DENIED` (only `Super Admin`, `Admin`, `Sales Manager` can read leads).
11. **Orphaned AI Message (`/ai_conversations/nonexistent/messages/m1` create)**: Creating a message without an existing parent conversation -> `PERMISSION_DENIED` (`exists()` parent gate).
12. **Draft Blog Exposure (`/blogs/draft1` get)**: Unauthenticated visitor reading a blog with `status: "Draft"` -> `PERMISSION_DENIED`.
