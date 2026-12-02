import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM   = "ComplianceSearch <noreply@compliancesearch.in>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://compliancesearch.in";

// ── Team invite (new account created) ────────────────────────────────────────

export async function sendTeamInviteEmail(params: {
  to: string;
  toName: string;
  invitedByName: string;
  teamName: string;
  tempPassword: string;
}) {
  await resend.emails.send({
    from: FROM,
    to:   params.to,
    subject: `You've been added to ${params.teamName} on ComplianceSearch.in`,
    html: inviteHtml(params),
  });
}

// ── Existing user — invite request (must accept) ──────────────────────────────

export async function sendTeamInviteRequestEmail(params: {
  to: string;
  toName: string;
  invitedByName: string;
  teamName: string;
  acceptUrl: string;
  declineUrl: string;
}) {
  await resend.emails.send({
    from: FROM,
    to:   params.to,
    subject: `${params.invitedByName} invited you to join their team on ComplianceSearch.in`,
    html: inviteRequestHtml(params),
  });
}

// ── Existing user added to team (kept for legacy / new-user flow) ─────────────

export async function sendTeamJoinNotificationEmail(params: {
  to: string;
  toName: string;
  invitedByName: string;
  teamName: string;
}) {
  await resend.emails.send({
    from: FROM,
    to:   params.to,
    subject: `You've been added to ${params.teamName} on ComplianceSearch.in`,
    html: joinNotificationHtml(params),
  });
}

// ── Forgot password ───────────────────────────────────────────────────────────

export async function sendForgotPasswordEmail(params: {
  to: string;
  toName: string;
  tempPassword: string;
}) {
  await resend.emails.send({
    from: FROM,
    to:   params.to,
    subject: "Your temporary password — ComplianceSearch.in",
    html: forgotPasswordHtml(params),
  });
}

// ── HTML templates ────────────────────────────────────────────────────────────

function shell(body: string) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
  <div style="background:linear-gradient(135deg,#1e40af,#1d4ed8);padding:28px 40px;text-align:center;">
    <span style="font-size:28px;">⚖️</span>
    <h1 style="color:#fff;margin:8px 0 0;font-size:20px;font-weight:700;">
      ComplianceSearch<span style="color:#fcd34d;">.in</span>
    </h1>
  </div>
  ${body}
  <div style="background:#f8fafc;padding:14px 40px;text-align:center;border-top:1px solid #e2e8f0;">
    <p style="color:#94a3b8;font-size:12px;margin:0;">© ComplianceSearch.in — Professional Compliance Management</p>
  </div>
</div></body></html>`;
}

function credBox(label: string, value: string, warning?: string) {
  return `<div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:22px;margin:0 0 24px;">
    <p style="color:#64748b;font-size:12px;font-weight:600;margin:0 0 10px;text-transform:uppercase;letter-spacing:0.5px;">${label}</p>
    <span style="color:#1e40af;font-size:30px;font-weight:700;letter-spacing:5px;font-family:'Courier New',monospace;">${value}</span>
    ${warning ? `<p style="color:#ef4444;font-size:12px;font-weight:500;margin:10px 0 0;">⚠️ ${warning}</p>` : ""}
  </div>`;
}

function loginBtn() {
  return `<a href="${APP_URL}/auth/login" style="display:block;background:linear-gradient(135deg,#1e40af,#1d4ed8);color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;margin-bottom:20px;">Login to ComplianceSearch →</a>`;
}

function inviteHtml(p: { to: string; toName: string; invitedByName: string; teamName: string; tempPassword: string }) {
  return shell(`
    <div style="padding:32px 40px;">
      <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">Welcome to the team! 👋</h2>
      <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
        <strong>${p.invitedByName}</strong> has added you to <strong>${p.teamName}</strong> on ComplianceSearch.in.
      </p>
      <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:22px;margin:0 0 24px;">
        <p style="color:#64748b;font-size:12px;font-weight:600;margin:0 0 14px;text-transform:uppercase;letter-spacing:0.5px;">Your Login Credentials</p>
        <div style="margin-bottom:14px;">
          <span style="color:#94a3b8;font-size:12px;">Email Address</span><br>
          <span style="color:#1e293b;font-size:16px;font-weight:600;">${p.to}</span>
        </div>
        <div>
          <span style="color:#94a3b8;font-size:12px;">Temporary Password</span><br>
          <span style="color:#1e40af;font-size:30px;font-weight:700;letter-spacing:5px;font-family:'Courier New',monospace;">${p.tempPassword}</span>
        </div>
        <p style="color:#ef4444;font-size:12px;font-weight:500;margin:12px 0 0;">⚠️ You will be asked to set a new password after your first login.</p>
      </div>
      ${loginBtn()}
      <p style="color:#94a3b8;font-size:13px;text-align:center;margin:0;">For any issues, contact your team administrator.</p>
    </div>`);
}

function inviteRequestHtml(p: { toName: string; invitedByName: string; teamName: string; acceptUrl: string; declineUrl: string }) {
  return shell(`
    <div style="padding:32px 40px;">
      <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">Team Invitation 🤝</h2>
      <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
        Hi <strong>${p.toName || "there"}</strong>,<br><br>
        <strong>${p.invitedByName}</strong> has invited you to join
        <strong>${p.teamName}</strong> on ComplianceSearch.in.
      </p>
      <p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 24px;background:#f8fafc;padding:14px 18px;border-radius:10px;border-left:3px solid #1e40af;">
        If you accept, your companies and documents will be shared with this team.
        You can decline if you do not wish to join.
      </p>
      <a href="${p.acceptUrl}" style="display:block;background:linear-gradient(135deg,#059669,#047857);color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;margin-bottom:12px;">
        ✅ Accept Invitation
      </a>
      <a href="${p.declineUrl}" style="display:block;background:#f1f5f9;color:#64748b;text-align:center;padding:12px;border-radius:12px;font-weight:600;font-size:14px;text-decoration:none;margin-bottom:20px;border:1px solid #e2e8f0;">
        ✗ Decline
      </a>
      <p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">
        This invitation expires in 7 days. If you didn't expect this, you can safely ignore or decline.
      </p>
    </div>`);
}

function joinNotificationHtml(p: { toName: string; invitedByName: string; teamName: string }) {
  return shell(`
    <div style="padding:32px 40px;">
      <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">You've been added to a team 🤝</h2>
      <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
        Hi <strong>${p.toName || "there"}</strong>, <strong>${p.invitedByName}</strong> has added you to
        <strong>${p.teamName}</strong>. Your account data is now shared with this team.
      </p>
      ${loginBtn()}
      <p style="color:#94a3b8;font-size:13px;text-align:center;margin:0;">
        If you didn't expect this, please contact the team administrator.
      </p>
    </div>`);
}

// ── Credit payment request (admin notification) ───────────────────────────────

export async function sendUtrSubmittedEmail(params: {
  userName: string;
  userEmail: string;
  utrNumber: string;
  amount: number;
  credits: number;
}) {
  await resend.emails.send({
    from: FROM,
    to: ["csakassociates@gmail.com", "bkgupta5011@gmail.com"],
    subject: `💰 New Payment Request — ₹${params.amount} from ${params.userName || params.userEmail}`,
    html: shell(`
      <div style="padding:32px 40px;">
        <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">New Payment Request 💰</h2>
        <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
          A user has submitted a UPI payment and is awaiting credit approval.
        </p>
        <div style="background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:22px;margin:0 0 24px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:7px 0;color:#64748b;width:40%;">User Name</td><td style="padding:7px 0;font-weight:600;color:#1e293b;">${params.userName || "—"}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Email</td><td style="padding:7px 0;color:#1e293b;">${params.userEmail}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">UTR Number</td><td style="padding:7px 0;font-family:'Courier New',monospace;font-size:16px;font-weight:700;color:#1e293b;">${params.utrNumber}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Amount Paid</td><td style="padding:7px 0;font-weight:700;color:#059669;font-size:16px;">₹${params.amount}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Credits to Add</td><td style="padding:7px 0;font-weight:700;color:#7c3aed;">${params.credits} credits</td></tr>
          </table>
        </div>
        <a href="https://compliancesearch.in/admin/organisations" style="display:block;background:linear-gradient(135deg,#059669,#047857);color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;margin-bottom:16px;">
          Open Admin Panel →
        </a>
        <p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">Verify the UTR on your UPI app / bank statement before approving.</p>
      </div>`),
  });
}

// ── Credit approved / rejected (user notification) ────────────────────────────

export async function sendCreditApprovedEmail(params: {
  to: string;
  toName: string;
  credits: number;
  amount: number;
  utrNumber: string;
  newBalance: number;
}) {
  await resend.emails.send({
    from: FROM,
    to: params.to,
    subject: `✅ Payment Verified — ${params.credits} Credits Added to Your Account`,
    html: shell(`
      <div style="padding:32px 40px;">
        <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">Payment Verified ✅</h2>
        <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
          Hi <strong>${params.toName || "there"}</strong>, your payment of <strong>₹${params.amount}</strong> has been verified
          and <strong>${params.credits} credits</strong> have been added to your account.
        </p>
        <div style="background:#f0fdf4;border:2px solid #bbf7d0;border-radius:12px;padding:22px;margin:0 0 24px;text-align:center;">
          <p style="color:#64748b;font-size:12px;font-weight:600;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.5px;">Credits Added</p>
          <span style="color:#059669;font-size:40px;font-weight:700;">+${params.credits}</span>
          <p style="color:#64748b;font-size:13px;margin:8px 0 0;">Current Balance: <strong style="color:#1e293b;">${params.newBalance} credits</strong></p>
        </div>
        <div style="background:#f8fafc;border-radius:10px;padding:14px 18px;margin:0 0 24px;">
          <p style="color:#64748b;font-size:13px;margin:0;">UTR: <span style="font-family:'Courier New',monospace;font-weight:600;color:#1e293b;">${params.utrNumber}</span></p>
        </div>
        <a href="${APP_URL}/dashboard" style="display:block;background:linear-gradient(135deg,#1e40af,#1d4ed8);color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;">
          Go to Dashboard →
        </a>
      </div>`),
  });
}

export async function sendCreditRejectedEmail(params: {
  to: string;
  toName: string;
  amount: number;
  utrNumber: string;
  adminNote?: string | null;
}) {
  await resend.emails.send({
    from: FROM,
    to: params.to,
    subject: `❌ Payment Could Not Be Verified — ₹${params.amount}`,
    html: shell(`
      <div style="padding:32px 40px;">
        <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">Payment Not Verified ❌</h2>
        <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
          Hi <strong>${params.toName || "there"}</strong>, unfortunately we could not verify your payment of
          <strong>₹${params.amount}</strong> (UTR: <span style="font-family:'Courier New',monospace;">${params.utrNumber}</span>).
        </p>
        ${params.adminNote ? `
        <div style="background:#fef2f2;border:2px solid #fecaca;border-radius:10px;padding:14px 18px;margin:0 0 24px;">
          <p style="color:#dc2626;font-size:13px;font-weight:600;margin:0 0 4px;">Reason:</p>
          <p style="color:#7f1d1d;font-size:14px;margin:0;">${params.adminNote}</p>
        </div>` : ""}
        <p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 24px;">
          Please contact us at <a href="mailto:csakassociates@gmail.com" style="color:#1e40af;">csakassociates@gmail.com</a>
          with your payment screenshot for further assistance.
        </p>
        <a href="${APP_URL}/dashboard" style="display:block;background:linear-gradient(135deg,#1e40af,#1d4ed8);color:#fff;text-align:center;padding:14px;border-radius:12px;font-weight:700;font-size:15px;text-decoration:none;">
          Go to Dashboard →
        </a>
      </div>`),
  });
}

function forgotPasswordHtml(p: { toName: string; tempPassword: string }) {
  return shell(`
    <div style="padding:32px 40px;">
      <h2 style="color:#1e293b;font-size:19px;margin:0 0 10px;">Password Reset 🔐</h2>
      <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 22px;">
        Hi <strong>${p.toName || "there"}</strong>, here is your temporary password.
        Use it to login and then set a new password immediately.
      </p>
      ${credBox("Temporary Password", p.tempPassword, "This password expires in 24 hours. Set a new password after login.")}
      ${loginBtn()}
      <p style="color:#94a3b8;font-size:13px;text-align:center;margin:0;">
        If you didn't request this, please ignore this email.
      </p>
    </div>`);
}
