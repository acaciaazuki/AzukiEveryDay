// 隱私權政策全文：English（en；韓、法、德介面也顯示英文版）
// 由 policy.ts（同步、測試用）與 policyLoader.ts（畫面用，只下載目前語言）共用
import { UPDATED_DATE, type PrivacyPolicyDocument } from '../policyCore';

const build = (supportEmail: string): PrivacyPolicyDocument => ({
  locale: 'en',
  title: 'Privacy Policy',
  subtitle:
    'ACACIA Everyday focuses on your personal calendar, shared calendar spaces, and personal expense ledger. We operate zero backend servers—your schedule and finances belong strictly to you.',
  updatedLabel: 'Last Updated',
  updatedDate: UPDATED_DATE,
  sections: [
    {
      id: 'overview',
      heading: '1. Core Principles & Serverless Architecture',
      paragraphs: [
        'ACACIA Everyday ("the Service") is built on a purely client-side, serverless architecture. The developer does not operate any backend server or database that receives, stores, or analyzes your personal content.',
        'Whether you use the personal calendar, shared calendar spaces, or personal ledger, all data remains locally on your device or—only after your explicit sign-in authorization—syncs directly between your device and Google Drive over encrypted connections.',
      ],
      bullets: [
        'The developer cannot view, access, intercept, or recover any of your calendar events or ledger entries.',
        'When you are not signed in with Google, the Service makes zero sync requests; the only outside connection is loading interface fonts on the web app (see Section 4).',
        'The Service never requests geolocation, contacts, camera, microphone, or other permissions unrelated to its core features.',
      ],
    },
    {
      id: 'personal-storage-and-ledger',
      heading: '2. Local Storage, Personal Cloud Sync & Ledger Isolation',
      paragraphs: [
        'Unless cloud sync is enabled, your data stays solely on your current device. When you sign in with Google on the web app, the Service requests only the minimal per-file scope (drive.file) to read and write dedicated JSON files created by the Service or explicitly selected by you.',
        'Your Personal Ledger and custom categories are strictly isolated for your eyes only—they are stored exclusively in your personal data file and are never written to or exposed in any shared calendar space.',
      ],
      bullets: [
        'Web App (PWA / Browser): Personal data and local automatic backup snapshots (up to 7 snapshots) are stored in your browser’s IndexedDB.',
        'iOS App: Personal data and snapshots are stored as files inside the app sandbox under Library/acacia/ (hidden from the system Files app, and included in encrypted Apple iCloud device backups if enabled in your iPhone settings).',
        'Personal Cloud Files: When signed in with Google, your personal events, ledger records, and settings sync only to acacia_data_v2.json and acacia_backup_v2.json in your own Google Drive.',
        'Strict Ledger Privacy: Expense/income amounts, notes, custom billing cycle dates (e.g., 10th-to-10th), and custom categories are never transmitted to collaborators in any shared space.',
        'Sign-In Information: Signing in requests only your basic profile (userinfo.profile) and the drive.file scope through Google OAuth—never your email address, contacts, or other Drive files. Your Google account ID and name are saved in your data to identify the signed-in account (so two accounts’ data never mix) and to label who created shared events; your profile picture is only shown on screen. The access token is kept in the browser’s sessionStorage, valid for about one hour at most, deleted when you close the tab or sign out, and revoked with Google on sign-out.',
      ],
    },
    {
      id: 'shared-spaces-and-busy-slots',
      heading: '3. Shared Calendar Spaces & "Busy Slot" Privacy Boundaries',
      paragraphs: [
        'When you create a Shared Space or join one by selecting its file via Google Picker, collaboration happens directly through a single shared JSON file (acacia_space_<id>.json) in Google Drive among authorized members, without passing through any intermediary server.',
        'To balance effortless group scheduling with personal privacy, you control whether your personal availability is projected into each shared space, backed by strict cryptographic and structural safeguards:',
      ],
      bullets: [
        'What Space Collaborators Can See: Members of the same shared space can view Shared Events posted directly to that space (title, date/time, notes, creator and last editor display names) as well as collaborator account info (name and email) managed natively by Google Drive.',
        'Optional Personal Busy-Slot Projection (Off by Default): When enabled for a space, only active personal events within a rolling window (past 7 days to future 90 days) are projected as an irreversible one-way hashed ID plus start/end timestamps labeled "Busy".',
        'Zero Titles or Notes Leaked: Projected busy slots never contain your personal event titles, notes, colors, or original event IDs, and space-specific hashing prevents cross-space correlation (only your own device locally maps your own busy slots back to their titles in memory).',
        'Instant Revocation: Trashing a personal event, turning off busy projection for a space, or leaving a space automatically removes the corresponding busy slots from the shared file upon the next sync.',
      ],
    },
    {
      id: 'data-not-collected',
      heading: '4. "Data Not Collected" Declaration & Third-Party Services',
      paragraphs: [
        'In accordance with Apple App Store privacy nutrition label standards and data minimization principles, ACACIA Everyday declares "Data Not Collected." The codebase contains zero advertising SDKs, behavioral trackers, third-party analytics, or automated crash-reporting libraries.',
        'The Service communicates directly only with essential infrastructure required to deliver the app, without the developer collecting or retaining personally identifiable information:',
      ],
      bullets: [
        'Static Hosting (Cloudflare Pages): Web app static assets are delivered via Cloudflare under standard network security protections; no custom user behavioral logging is enabled.',
        'Google Identity & Google Drive API: Contacted directly only when you initiate Google Sign-In, cloud sync, or Google Picker selection to access authorized files under the drive.file scope.',
        'Apple iOS & iCloud Device Backup: On iOS, local sandbox files may be backed up by Apple if iCloud Backup is enabled on your device, governed by Apple’s Privacy Policy.',
        'Google Fonts (fonts.googleapis.com, fonts.gstatic.com): When the web app loads interface fonts, your browser downloads them directly from Google, so Google receives your IP address and browser information. Other static assets, such as the Taiwan Acacia brand icons, are served by this site without cross-site tracking cookies.',
        'Google API Limited Use Disclosure: ACACIA’s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy (https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements. Data from Google is used only to provide sync, shared spaces, and display of the signed-in account inside the app; it is never used for advertising, transferred to third parties, or read by humans.',
      ],
    },
    {
      id: 'retention-and-deletion',
      heading: '5. Data Retention Periods (30 & 180 Days) & Right to Delete',
      paragraphs: [
        'You retain full control over the lifecycle of your data. To support accidental-deletion recovery and reliable multi-device offline conflict resolution, clear automatic expiration windows apply to local and synced records:',
        'You may export, migrate, or permanently erase all of your data at any time from the Settings page:',
      ],
      bullets: [
        'Recently Deleted Trash (30-Day Retention): Deleted personal or shared events move to Recently Deleted and can be restored within 30 days; items older than 30 days are permanently purged on app launch, after sync merges, or when opening the trash view.',
        'Sync Deletion Tombstones (180-Day Retention): After permanent deletion, content-free deletion timestamps in syncMeta are kept for 180 days so long-offline devices do not resurrect deleted items, then automatically purged.',
        'Data Portability & Export: You can export a full JSON backup for re-import or export standard RFC 5545 (.ics) calendar files compatible with Apple Calendar, Google Calendar, and Outlook.',
        'Delete All Data: Triggering "Delete All Data" in Settings deletes ACACIA files from your personal Google Drive (when signed in), leaves joined spaces, signs out, and wipes all local storage and backup snapshots.',
      ],
    },
    {
      id: 'consent-and-updates',
      heading: '6. Pre-Use Consent Gate & Policy Updates',
      paragraphs: [
        'When you open the Service for the first time—or whenever this Privacy Policy or the third-party license notice version changes—a full-screen consent gate is presented. Google Sign-In, automatic backups, and cloud sync remain strictly inactive until you tap "Agree and Continue."',
        'Your consent record (version numbers and timestamp) is stored solely on your local device (acacia-consent in IndexedDB on web; Preferences on iOS) and is excluded from cloud sync and backups. Clearing browser storage or running "Delete All Data" resets consent.',
      ],
      bullets: [
        'Whenever material updates are made to reflect feature or legal changes, we update the Last Updated date (PRIVACY_VERSION) at the top of this page and prompt for renewed consent.',
        'The public /privacy route remains accessible at all times both before and after consent, maintaining identical section structure and privacy guarantees across Traditional Chinese, Japanese, and English.',
        'Children’s Privacy: The Service is not designed for children under 13, and we do not knowingly collect personal data from children. Minors should get the consent of a parent or legal guardian before using the Service.',
      ],
    },
    {
      id: 'contact',
      heading: '7. Contact Us',
      paragraphs: [
        'If you have any questions regarding this Privacy Policy, Google Drive permission scopes, or open-source licensing, please reach out via email:',
        `Support Email: ${supportEmail}`,
      ],
    },
  ],
});

export default build;
