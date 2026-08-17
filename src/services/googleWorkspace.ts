import {
  sanitizeHtml,
  stripHtmlTags,
  isValidEmail,
  isSafeUrl,
  globalRateLimiter,
} from '../utils/security';

export interface ProblemStatement {
  id: string;
  code: string;
  title: string;
  category: 'Hardware' | 'Software';
  subcategory: string;
  year: string;
  ministry: string;
  organization: string;
  background: string;
  deliverables: string[];
  tags: string[];
  prizePool: string;
  complexity: 'High' | 'Medium' | 'Extreme';
  submissions: string;
  deadline: string;
  status: string;
  isWinning?: boolean;
}

export interface WorkspaceTrackerEntry {
  psCode: string;
  title: string;
  category: string;
  ministry: string;
  status: string;
  teamLead: string;
  notes: string;
  timestamp: string;
}

export interface CreatedWorkspaceArtifact {
  id: string;
  type: 'sheet' | 'form' | 'email';
  title: string;
  url: string;
  psCode?: string;
  createdAt: string;
}

export const DEFAULT_OFFICIAL_FORM_URL = 'https://forms.gle/g37bqhU9UHZQpHqe8';

const ARTIFACTS_STORAGE_KEY = 'sih_vault_workspace_artifacts';
const TRACKER_SHEET_ID_KEY = 'sih_vault_tracker_sheet_id';

const INITIAL_DEFAULT_ARTIFACTS: CreatedWorkspaceArtifact[] = [
  {
    id: 'official-sih-form',
    type: 'form',
    title: 'Official SIH Team Intake & Registration Form',
    url: DEFAULT_OFFICIAL_FORM_URL,
    psCode: 'SIH-ALL',
    createdAt: new Date().toISOString(),
  }
];

// Token verification guard
function assertValidToken(token: string | null | undefined): asserts token is string {
  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    throw new Error('Unauthorized: Valid Google OAuth access token is required.');
  }
}

export const getSavedArtifacts = (): CreatedWorkspaceArtifact[] => {
  try {
    const data = localStorage.getItem(ARTIFACTS_STORAGE_KEY);
    if (!data) {
      localStorage.setItem(ARTIFACTS_STORAGE_KEY, JSON.stringify(INITIAL_DEFAULT_ARTIFACTS));
      return INITIAL_DEFAULT_ARTIFACTS;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return INITIAL_DEFAULT_ARTIFACTS;
    
    // Ensure official form is present and URLs are safe
    const sanitized = parsed.filter((item) => item && typeof item.url === 'string' && isSafeUrl(item.url));
    if (!sanitized.some((a: CreatedWorkspaceArtifact) => a.url === DEFAULT_OFFICIAL_FORM_URL)) {
      sanitized.unshift(INITIAL_DEFAULT_ARTIFACTS[0]);
    }
    return sanitized;
  } catch {
    return INITIAL_DEFAULT_ARTIFACTS;
  }
};

export const saveArtifact = (artifact: CreatedWorkspaceArtifact) => {
  try {
    if (!artifact || !isSafeUrl(artifact.url)) {
      console.warn('Security Warning: Blocked saving invalid or unsafe artifact URL');
      return;
    }
    const list = getSavedArtifacts();
    list.unshift({
      ...artifact,
      title: stripHtmlTags(artifact.title),
      psCode: artifact.psCode ? stripHtmlTags(artifact.psCode) : undefined,
    });
    localStorage.setItem(ARTIFACTS_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
  } catch (e) {
    console.error('Error saving artifact to storage', e);
  }
};

export const getStoredSheetId = (): string | null => {
  const id = localStorage.getItem(TRACKER_SHEET_ID_KEY);
  return id && /^[a-zA-Z0-9_-]+$/.test(id) ? id : null;
};

export const setStoredSheetId = (id: string) => {
  if (/^[a-zA-Z0-9_-]+$/.test(id)) {
    localStorage.setItem(TRACKER_SHEET_ID_KEY, id);
  }
};

/* =========================================================
   GOOGLE SHEETS INTEGRATION (Hardened)
   ========================================================= */

export async function createSIHTrackerSpreadsheet(
  accessToken: string,
  title = 'SIH 2024-2025 Innovation & Problem Statement Tracker'
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  assertValidToken(accessToken);

  const rateCheck = globalRateLimiter.checkLimit('sheets-create', 5, 60000);
  if (!rateCheck.allowed) {
    throw new Error(`Rate limit exceeded: Please wait ${rateCheck.retryAfterSec}s before creating another spreadsheet.`);
  }

  const safeTitle = stripHtmlTags(title) || 'SIH Tracker';

  const spreadsheetBody = {
    properties: {
      title: safeTitle,
      defaultFormat: {
        textFormat: {
          fontFamily: 'Roboto',
        },
      },
    },
    sheets: [
      {
        properties: {
          title: 'Selected Problem Statements',
          gridProperties: {
            rowCount: 100,
            columnCount: 10,
            frozenRowCount: 1,
          },
        },
        data: [
          {
            startRow: 0,
            startColumn: 0,
            rowData: [
              {
                values: [
                  { userEnteredValue: { stringValue: 'PS ID' } },
                  { userEnteredValue: { stringValue: 'Title' } },
                  { userEnteredValue: { stringValue: 'Category' } },
                  { userEnteredValue: { stringValue: 'Ministry / Organization' } },
                  { userEnteredValue: { stringValue: 'Complexity' } },
                  { userEnteredValue: { stringValue: 'Prize Pool' } },
                  { userEnteredValue: { stringValue: 'Status' } },
                  { userEnteredValue: { stringValue: 'Team Lead' } },
                  { userEnteredValue: { stringValue: 'Notes / Strategy' } },
                  { userEnteredValue: { stringValue: 'Logged Timestamp' } },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(spreadsheetBody),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(stripHtmlTags(err.error?.message) || `Failed to create spreadsheet (${res.status})`);
  }

  const data = await res.json();
  const spreadsheetId = data.spreadsheetId;
  const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`;

  setStoredSheetId(spreadsheetId);
  saveArtifact({
    id: spreadsheetId,
    type: 'sheet',
    title: safeTitle,
    url: spreadsheetUrl,
    createdAt: new Date().toISOString(),
  });

  return { spreadsheetId, spreadsheetUrl };
}

export async function appendToTrackerSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  entry: {
    psCode: string;
    title: string;
    category: string;
    ministry: string;
    complexity: string;
    prizePool: string;
    status: string;
    teamLead: string;
    notes: string;
  }
): Promise<any> {
  assertValidToken(accessToken);

  if (!/^[a-zA-Z0-9_-]+$/.test(spreadsheetId)) {
    throw new Error('Invalid spreadsheet ID format.');
  }

  // Sanitize all row entries before sending
  const row = [
    stripHtmlTags(entry.psCode),
    stripHtmlTags(entry.title),
    stripHtmlTags(entry.category),
    stripHtmlTags(entry.ministry),
    stripHtmlTags(entry.complexity),
    stripHtmlTags(entry.prizePool),
    stripHtmlTags(entry.status),
    stripHtmlTags(entry.teamLead) || 'Unassigned',
    stripHtmlTags(entry.notes) || 'Selected via SIH Vault',
    new Date().toISOString(),
  ];

  const encodedId = encodeURIComponent(spreadsheetId);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodedId}/values/Selected%20Problem%20Statements!A:J:append?valueInputOption=USER_ENTERED`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      range: 'Selected Problem Statements!A:J',
      majorDimension: 'ROWS',
      values: [row],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(stripHtmlTags(err.error?.message) || `Failed to append row to spreadsheet (${res.status})`);
  }

  return await res.json();
}

/* =========================================================
   GOOGLE FORMS INTEGRATION (Hardened)
   ========================================================= */

export async function createSIHTeamForm(
  accessToken: string,
  ps: ProblemStatement
): Promise<{ formId: string; responderUri: string; editUri: string }> {
  assertValidToken(accessToken);

  const rateCheck = globalRateLimiter.checkLimit('forms-create', 5, 60000);
  if (!rateCheck.allowed) {
    throw new Error(`Rate limit exceeded: Please wait ${rateCheck.retryAfterSec}s before generating another form.`);
  }

  const safeCode = stripHtmlTags(ps.code);
  const safeTitle = stripHtmlTags(ps.title).slice(0, 50);

  const initialBody = {
    info: {
      title: `[SIH Vault] Team Application - ${safeCode}: ${safeTitle}`,
      documentTitle: `SIH Application - ${safeCode}`,
    },
  };

  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(initialBody),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(stripHtmlTags(err.error?.message) || `Failed to create Google Form (${createRes.status})`);
  }

  const createdForm = await createRes.json();
  const formId = createdForm.formId;
  const responderUri = createdForm.responderUri;
  const editUri = `https://docs.google.com/forms/d/${encodeURIComponent(formId)}/edit`;

  const safeBackground = stripHtmlTags(ps.background);
  const safeMinistry = stripHtmlTags(ps.ministry);
  const safeCategory = stripHtmlTags(ps.category);

  const updateBody = {
    requests: [
      {
        updateFormInfo: {
          info: {
            description: `Official Team Intake & Project Proposal for Smart India Hackathon.\nProblem Statement: ${safeCode} - ${safeTitle}\nMinistry: ${safeMinistry}\nCategory: ${safeCategory}\n\nPlease submit your team details, technical architecture, and repository for review.\n\nContext: ${safeBackground.slice(0, 300)}...`,
          },
          updateMask: 'description',
        },
      },
      {
        createItem: {
          item: {
            title: 'Team Name',
            description: 'Enter your official registered Hackathon team name.',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 0 },
        },
      },
      {
        createItem: {
          item: {
            title: 'College / Institute / University Name',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 1 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Team Leader Name & Contact Email',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 2 },
        },
      },
      {
        createItem: {
          item: {
            title: 'GitHub / GitLab Repository URL',
            description: 'Provide the code repository link for your prototype.',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: false },
              },
            },
          },
          location: { index: 3 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Proposed Technical Architecture & Tech Stack',
            questionItem: {
              question: {
                required: true,
                textQuestion: { paragraph: true },
              },
            },
          },
          location: { index: 4 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Current Prototype Readiness Level',
            questionItem: {
              question: {
                required: true,
                choiceQuestion: {
                  type: 'RADIO',
                  options: [
                    { value: 'Conceptual Design & Wireframes (10-25%)' },
                    { value: 'Working Alpha Prototype / Simulated Logic (25-50%)' },
                    { value: 'Functional MVP with Hardware/Backend (50-80%)' },
                    { value: 'Production-Ready Complete Solution (80-100%)' },
                  ],
                },
              },
            },
          },
          location: { index: 5 },
        },
      },
    ],
  };

  await fetch(`https://forms.googleapis.com/v1/forms/${encodeURIComponent(formId)}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateBody),
  }).catch((e) => console.warn('Form batchUpdate notice:', e));

  saveArtifact({
    id: formId,
    type: 'form',
    title: `[SIH] ${safeCode} Application Form`,
    url: responderUri,
    psCode: safeCode,
    createdAt: new Date().toISOString(),
  });

  return { formId, responderUri, editUri };
}

/* =========================================================
   GMAIL INTEGRATION (Anti-XSS & Parameterized MIME)
   ========================================================= */

function createMimeMessage({
  to,
  subject,
  htmlBody,
}: {
  to: string;
  subject: string;
  htmlBody: string;
}): string {
  const boundary = '____boundary_sih_vault_' + Math.random().toString(36).substring(2);
  const messageParts = [
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    ``,
    `Please view this email in an HTML compatible client.`,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    ``,
    htmlBody,
    ``,
    `--${boundary}--`,
  ];

  const fullMessage = messageParts.join('\r\n');
  const utf8Bytes = new TextEncoder().encode(fullMessage);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function sendTeamBriefEmail(
  accessToken: string,
  params: {
    recipientEmail: string;
    teamName: string;
    ps: ProblemStatement;
    notes?: string;
    trackerSheetUrl?: string;
    formUrl?: string;
  }
): Promise<{ messageId: string }> {
  assertValidToken(accessToken);

  const { recipientEmail, teamName, ps, notes, trackerSheetUrl, formUrl } = params;

  // 1. Strict Email Validation
  if (!isValidEmail(recipientEmail)) {
    throw new Error('Validation error: Invalid recipient email address.');
  }

  // 2. Strict Rate Limiting on Email Dispatch (3 emails / min)
  const rateCheck = globalRateLimiter.checkLimit('gmail-send', 3, 60000);
  if (!rateCheck.allowed) {
    throw new Error(`Rate limit reached: Please wait ${rateCheck.retryAfterSec}s before sending another email brief.`);
  }

  // 3. Strict HTML Sanitization to prevent Email HTML Injection & XSS
  const safeRecipient = stripHtmlTags(recipientEmail);
  const safeTeamName = sanitizeHtml(teamName || 'Innovator');
  const safePsCode = sanitizeHtml(ps.code);
  const safePsTitle = sanitizeHtml(ps.title);
  const safeCategory = sanitizeHtml(ps.category);
  const safeSubcategory = sanitizeHtml(ps.subcategory);
  const safeMinistry = sanitizeHtml(ps.ministry);
  const safePrizePool = sanitizeHtml(ps.prizePool);
  const safeDeadline = sanitizeHtml(ps.deadline);
  const safeBackground = sanitizeHtml(ps.background);
  const safeNotes = notes ? sanitizeHtml(notes) : '';

  const subject = `[SIH 2024-25] Project Brief: ${stripHtmlTags(ps.code)} - ${stripHtmlTags(ps.title).slice(0, 45)}`;

  const deliverablesHtml = (ps.deliverables || [])
    .map((d) => `<li style="margin-bottom: 6px; color: #334155;"><strong>•</strong> ${sanitizeHtml(d)}</li>`)
    .join('');

  // Validate URLs before injecting into HTML
  const safeTrackerUrl = trackerSheetUrl && isSafeUrl(trackerSheetUrl) ? trackerSheetUrl : '';
  const safeFormUrl = formUrl && isSafeUrl(formUrl) ? formUrl : '';

  const htmlBody = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; color: #1e293b;">
      <div style="background: linear-gradient(135deg, #494bd6, #03b5d3); padding: 28px 24px; color: #ffffff;">
        <div style="font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.9; margin-bottom: 8px;">SIH Vault • Project Assignment</div>
        <h1 style="font-size: 22px; margin: 0; line-height: 1.3;">${safePsTitle}</h1>
      </div>
      
      <div style="padding: 24px;">
        <p style="font-size: 15px; line-height: 1.6; color: #475569;">
          Hello <strong>${safeTeamName}</strong>,
        </p>
        <p style="font-size: 15px; line-height: 1.6; color: #475569;">
          Your team has locked in the problem statement below on SIH Vault for Smart India Hackathon.
        </p>
        
        <!-- Metadata Box -->
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f8fafc; border-radius: 8px; overflow: hidden;">
          <tr>
            <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">Problem Code:</td>
            <td style="padding: 10px 14px; font-size: 13px; font-weight: bold; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${safePsCode}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">Category:</td>
            <td style="padding: 10px 14px; font-size: 13px; font-weight: bold; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${safeCategory} (${safeSubcategory})</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">Ministry:</td>
            <td style="padding: 10px 14px; font-size: 13px; font-weight: bold; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${safeMinistry}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-size: 13px; color: #64748b; border-bottom: 1px solid #e2e8f0;">Prize Pool:</td>
            <td style="padding: 10px 14px; font-size: 13px; font-weight: bold; color: #16a34a; border-bottom: 1px solid #e2e8f0;">${safePrizePool}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-size: 13px; color: #64748b;">Deadline:</td>
            <td style="padding: 10px 14px; font-size: 13px; font-weight: bold; color: #dc2626;">${safeDeadline}</td>
          </tr>
        </table>

        <!-- Background -->
        <h3 style="font-size: 16px; margin: 20px 0 8px; color: #0f172a;">Background & Problem Statement</h3>
        <p style="font-size: 14px; line-height: 1.6; color: #475569; background-color: #f1f5f9; padding: 14px; border-radius: 6px;">
          ${safeBackground}
        </p>

        <!-- Deliverables -->
        <h3 style="font-size: 16px; margin: 20px 0 8px; color: #0f172a;">Key Deliverables</h3>
        <ul style="padding-left: 18px; margin: 0; font-size: 14px; line-height: 1.6;">
          ${deliverablesHtml}
        </ul>

        ${
          safeNotes
            ? `<h3 style="font-size: 16px; margin: 20px 0 8px; color: #0f172a;">Team Notes & Directives</h3>
               <p style="font-size: 14px; line-height: 1.6; color: #334155; border-left: 3px solid #6366f1; padding-left: 10px;">${safeNotes}</p>`
            : ''
        }

        <!-- Action Links -->
        <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
          ${
            safeTrackerUrl
              ? `<a href="${safeTrackerUrl}" style="display: inline-block; background-color: #107c41; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-size: 13px; font-weight: 600; margin-right: 10px; margin-bottom: 8px;">Open Google Sheets Tracker ↗</a>`
              : ''
          }
          ${
            safeFormUrl
              ? `<a href="${safeFormUrl}" style="display: inline-block; background-color: #673ab7; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-size: 13px; font-weight: 600; margin-bottom: 8px;">Open Team Form ↗</a>`
              : ''
          }
        </div>
      </div>

      <div style="background-color: #f8fafc; padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        Sent securely via <strong>SIH Vault</strong> • Built for Hackathon Innovators
      </div>
    </div>
  `;

  const raw = createMimeMessage({
    to: safeRecipient,
    subject,
    htmlBody,
  });

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(stripHtmlTags(err.error?.message) || `Failed to send email via Gmail API (${res.status})`);
  }

  const result = await res.json();

  saveArtifact({
    id: result.id,
    type: 'email',
    title: `Brief Sent: ${ps.code} to ${safeRecipient}`,
    url: `https://mail.google.com/mail/u/0/#sent`,
    psCode: ps.code,
    createdAt: new Date().toISOString(),
  });

  return { messageId: result.id };
}
