# Firestore Security Specification — The Architect Client Machine

## 1. Threat Model & Access Control Summary
- **Default Deny**: All unspecified paths and operations are denied by default (`match /{document=**} { allow read, write: if false; }`).
- **Role-Based Access Control (RBAC)**:
  - Bootstrapped Admin (`buildationlabs@gmail.com` with verified email) or users with a document in `/admins/$(request.auth.uid)` have full administrative access to manage leads, partial leads, and chat transcripts across practice deployments.
  - Authenticated Users (`/users/{userId}`) can read and write their own profile (`isOwner(userId)`), cannot self-escalate `role` to `'admin'` unless already an admin, and cannot modify `uid` or `createdAt` on update.
- **Public Lead & Partial Lead Submission (PRD Section 5.2 & 6.1)**:
  - Public website visitors (anonymous or authenticated) can `create` new validated documents in `/leads/{leadId}` and `/partialLeads/{draftId}` and `/chatSessions/{sessionId}` subject to strict field-whitelist (`hasOnlyAllowedFields`), string length bounds, and schema validation.
  - Public visitors **cannot** `list`, `get`, `update`, or `delete` existing leads in `/leads/{leadId}` (protecting client PII: names, emails, phone numbers, and postcodes). Only authenticated practice owners/admins can read, filter, or update lead pipeline statuses and owner notes.
