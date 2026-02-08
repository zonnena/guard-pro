function emailLayout(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GuardPro Notification</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1f2937;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f6f9;">
    <tr>
      <td align="center" style="padding: 24px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color: #2563eb; padding: 24px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffffff; letter-spacing: -0.5px;">GuardPro</h1>
                    <p style="margin: 4px 0 0 0; font-size: 13px; color: #bfdbfe;">Security Management Platform</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding: 32px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 32px; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; font-size: 12px; color: #9ca3af; text-align: center;">
                This is an automated message from GuardPro. Please do not reply directly to this email.
              </p>
              <p style="margin: 8px 0 0 0; font-size: 12px; color: #9ca3af; text-align: center;">
                &copy; ${new Date().getFullYear()} GuardPro. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function statCard(label: string, value: string | number, color?: string): string {
  return `<td style="padding: 12px 16px; text-align: center; background-color: #f9fafb; border-radius: 6px;">
    <p style="margin: 0; font-size: 28px; font-weight: 700; color: ${color || "#2563eb"};">${value}</p>
    <p style="margin: 4px 0 0 0; font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">${label}</p>
  </td>`;
}

export interface DarEmailData {
  propertyName: string;
  date: string;
  totalShifts: number;
  totalScans: number;
  totalIncidents: number;
}

export function darEmailTemplate(data: DarEmailData): string {
  const content = `
    <h2 style="margin: 0 0 4px 0; font-size: 20px; font-weight: 600; color: #111827;">Daily Activity Report</h2>
    <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280;">${data.propertyName} &mdash; ${data.date}</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="8" style="margin-bottom: 24px;">
      <tr>
        ${statCard("Shifts", data.totalShifts)}
        ${statCard("Scans", data.totalScans)}
        ${statCard("Incidents", data.totalIncidents, data.totalIncidents > 0 ? "#dc2626" : "#2563eb")}
      </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td style="padding: 16px; background-color: #eff6ff; border-left: 4px solid #2563eb; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-size: 14px; color: #1e40af;">
            <strong>PDF Report Attached</strong> &mdash; The full Daily Activity Report with detailed shift logs, checkpoint scans, and incident narratives is attached to this email as a PDF.
          </p>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td>
          <h3 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #111827;">Summary</h3>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden;">
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600; width: 50%;">Property</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Report Date</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Total Shifts</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.totalShifts}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Total Scans</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.totalScans}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; background-color: #f9fafb; font-weight: 600;">Total Incidents</td>
              <td style="padding: 10px 16px; font-size: 14px; color: ${data.totalIncidents > 0 ? "#dc2626" : "#374151"}; font-weight: ${data.totalIncidents > 0 ? "600" : "400"};">${data.totalIncidents}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;

  return emailLayout(content);
}

export interface CheckpointTimelineEmailData {
  propertyName: string;
  date: string;
  totalExpected: number;
  totalActual: number;
  gapCount: number;
}

export function checkpointTimelineEmailTemplate(data: CheckpointTimelineEmailData): string {
  const completionRate =
    data.totalExpected > 0
      ? Math.round((data.totalActual / data.totalExpected) * 100)
      : 0;

  const completionColor =
    completionRate >= 90 ? "#16a34a" : completionRate >= 70 ? "#ca8a04" : "#dc2626";

  const content = `
    <h2 style="margin: 0 0 4px 0; font-size: 20px; font-weight: 600; color: #111827;">Checkpoint Timeline Report</h2>
    <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280;">${data.propertyName} &mdash; ${data.date}</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="8" style="margin-bottom: 24px;">
      <tr>
        ${statCard("Expected", data.totalExpected)}
        ${statCard("Completed", data.totalActual, completionColor)}
        ${statCard("Gaps", data.gapCount, data.gapCount > 0 ? "#dc2626" : "#16a34a")}
      </tr>
    </table>

    <!-- Completion bar -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td>
          <p style="margin: 0 0 8px 0; font-size: 14px; color: #374151; font-weight: 600;">Completion Rate: <span style="color: ${completionColor};">${completionRate}%</span></p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="background-color: #e5e7eb; border-radius: 4px; height: 12px; padding: 0;">
                <table role="presentation" width="${completionRate}%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="background-color: ${completionColor}; border-radius: 4px; height: 12px;">&nbsp;</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    ${
      data.gapCount > 0
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td style="padding: 16px; background-color: #fef2f2; border-left: 4px solid #dc2626; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-size: 14px; color: #991b1b;">
            <strong>Attention Required</strong> &mdash; ${data.gapCount} checkpoint gap${data.gapCount !== 1 ? "s" : ""} detected. ${data.totalActual} of ${data.totalExpected} expected checkpoints were completed.
          </p>
        </td>
      </tr>
    </table>`
        : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td style="padding: 16px; background-color: #f0fdf4; border-left: 4px solid #16a34a; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-size: 14px; color: #166534;">
            <strong>All Clear</strong> &mdash; All expected checkpoints were completed with no gaps detected.
          </p>
        </td>
      </tr>
    </table>`
    }

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td>
          <h3 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #111827;">Details</h3>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden;">
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600; width: 50%;">Property</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Date</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Expected Checkpoints</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.totalExpected}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Actual Checkpoints</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.totalActual}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; background-color: #f9fafb; font-weight: 600;">Gaps Detected</td>
              <td style="padding: 10px 16px; font-size: 14px; color: ${data.gapCount > 0 ? "#dc2626" : "#374151"}; font-weight: ${data.gapCount > 0 ? "600" : "400"};">${data.gapCount}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;

  return emailLayout(content);
}

export interface DamageReportEmailData {
  propertyName: string;
  title: string;
  reportedBy: string;
  reportedAt: string;
  status: string;
}

export interface InvitationEmailData {
  recipientEmail: string;
  inviterName: string;
  role: string;
  companyName?: string;
  propertyName?: string;
  acceptUrl: string;
  expiresAt: string;
}

export function invitationEmailTemplate(data: InvitationEmailData): string {
  const roleLabel = data.role.replace(/_/g, " ");

  const detailRows = [
    { label: "Role", value: roleLabel },
    ...(data.companyName ? [{ label: "Company", value: data.companyName }] : []),
    ...(data.propertyName ? [{ label: "Property", value: data.propertyName }] : []),
    { label: "Invited By", value: data.inviterName },
    { label: "Expires", value: data.expiresAt },
  ];

  const content = `
    <h2 style="margin: 0 0 4px 0; font-size: 20px; font-weight: 600; color: #111827;">You&rsquo;re Invited to GuardPro</h2>
    <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280;">
      ${data.inviterName} has invited you to join GuardPro as a <strong>${roleLabel}</strong>.
    </p>

    <!-- Invitation Details -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td>
          <h3 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #111827;">Invitation Details</h3>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden;">
            ${detailRows
              .map(
                (row, i) => `<tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; ${i < detailRows.length - 1 ? "border-bottom: 1px solid #e5e7eb; " : ""}background-color: #f9fafb; font-weight: 600; width: 40%;">${row.label}</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; ${i < detailRows.length - 1 ? "border-bottom: 1px solid #e5e7eb;" : ""}">${row.value}</td>
            </tr>`
              )
              .join("\n            ")}
          </table>
        </td>
      </tr>
    </table>

    <!-- Accept Button -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td align="center">
          <a href="${data.acceptUrl}" style="display: inline-block; padding: 14px 32px; background-color: #2563eb; color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 8px;">
            Accept Invitation
          </a>
        </td>
      </tr>
    </table>

    <!-- Expiry Notice -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td style="padding: 16px; background-color: #fffbeb; border-left: 4px solid #ca8a04; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-size: 14px; color: #92400e;">
            <strong>This invitation expires on ${data.expiresAt}.</strong> If you did not expect this invitation, you can safely ignore this email.
          </p>
        </td>
      </tr>
    </table>

    <!-- Fallback URL -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 16px;">
      <tr>
        <td style="padding: 12px 16px; background-color: #f9fafb; border-radius: 6px;">
          <p style="margin: 0; font-size: 12px; color: #6b7280;">
            If the button above doesn&rsquo;t work, copy and paste this link into your browser:<br>
            <a href="${data.acceptUrl}" style="color: #2563eb; word-break: break-all;">${data.acceptUrl}</a>
          </p>
        </td>
      </tr>
    </table>
  `;

  return emailLayout(content);
}

export function damageReportEmailTemplate(data: DamageReportEmailData): string {
  const statusColors: Record<string, { bg: string; text: string; border: string }> = {
    OPEN: { bg: "#fef2f2", text: "#991b1b", border: "#dc2626" },
    IN_PROGRESS: { bg: "#fffbeb", text: "#92400e", border: "#ca8a04" },
    RESOLVED: { bg: "#f0fdf4", text: "#166534", border: "#16a34a" },
    CLOSED: { bg: "#f9fafb", text: "#374151", border: "#6b7280" },
  };

  const statusStyle = statusColors[data.status] || statusColors.OPEN;
  const statusLabel = data.status.replace(/_/g, " ");

  const content = `
    <h2 style="margin: 0 0 4px 0; font-size: 20px; font-weight: 600; color: #111827;">Property Damage Report</h2>
    <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280;">${data.propertyName}</p>

    <!-- Status badge -->
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td style="padding: 6px 16px; background-color: ${statusStyle.bg}; border: 1px solid ${statusStyle.border}; border-radius: 9999px; font-size: 13px; font-weight: 600; color: ${statusStyle.text}; text-transform: uppercase; letter-spacing: 0.5px;">
          ${statusLabel}
        </td>
      </tr>
    </table>

    <!-- Title callout -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
      <tr>
        <td style="padding: 16px; background-color: #eff6ff; border-left: 4px solid #2563eb; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-size: 16px; font-weight: 600; color: #1e40af;">${data.title}</p>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td>
          <h3 style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #111827;">Report Details</h3>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden;">
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600; width: 40%;">Property</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.propertyName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Title</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.title}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Reported By</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.reportedBy}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; font-weight: 600;">Reported At</td>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; border-bottom: 1px solid #e5e7eb;">${data.reportedAt}</td>
            </tr>
            <tr>
              <td style="padding: 10px 16px; font-size: 14px; color: #374151; background-color: #f9fafb; font-weight: 600;">Status</td>
              <td style="padding: 10px 16px; font-size: 14px; color: ${statusStyle.text}; font-weight: 600;">${statusLabel}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 24px;">
      <tr>
        <td style="padding: 12px 16px; background-color: #f9fafb; border-radius: 6px; text-align: center;">
          <p style="margin: 0; font-size: 13px; color: #6b7280;">Log in to GuardPro to view full report details, photos, and updates.</p>
        </td>
      </tr>
    </table>
  `;

  return emailLayout(content);
}
