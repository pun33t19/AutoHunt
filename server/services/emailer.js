import nodemailer from 'nodemailer';
import { getEmailSettings } from './db.js';

export async function sendDigestEmail(jobs, runStats) {
  const settings = getEmailSettings();

  if (!settings.smtp_user || !settings.smtp_pass || !settings.email_to) {
    throw new Error('Email settings not configured. Please set up SMTP in Email Settings.');
  }

  const transporter = nodemailer.createTransport({
    host: settings.smtp_host || 'smtp.gmail.com',
    port: settings.smtp_port || 587,
    secure: false,
    auth: {
      user: settings.smtp_user,
      pass: settings.smtp_pass,
    },
  });

  const html = buildEmailHTML(jobs, runStats);

  await transporter.sendMail({
    from: `"AutoHunt ⚡" <${settings.smtp_user}>`,
    to: settings.email_to,
    subject: `⚡ ${jobs.length} AutoHunt Match${jobs.length !== 1 ? 'es' : ''} Found Today — ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`,
    html,
  });

  return { sent: true, to: settings.email_to, count: jobs.length };
}

export async function sendTestEmail(settings) {
  const transporter = nodemailer.createTransport({
    host: settings.smtp_host || 'smtp.gmail.com',
    port: settings.smtp_port || 587,
    secure: false,
    auth: {
      user: settings.smtp_user,
      pass: settings.smtp_pass,
    },
  });

  await transporter.sendMail({
    from: `"AutoHunt ⚡" <${settings.smtp_user}>`,
    to: settings.email_to,
    subject: '⚡ AutoHunt — Test Email',
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #0f0f1a; color: #e2e8f0; border-radius: 12px;">
        <h1 style="color: #a78bfa; margin-bottom: 8px;">⚡ Test Successful!</h1>
        <p style="color: #94a3b8;">Your AutoHunt email is configured correctly. You'll receive daily job digests at the time you specified.</p>
        <div style="background: #1e1b4b; border-radius: 8px; padding: 20px; margin-top: 24px; border-left: 4px solid #7c3aed;">
          <p style="margin: 0; color: #c4b5fd; font-size: 14px;">Sent by AutoHunt</p>
        </div>
      </div>
    `,
  });
}

function getScoreColor(score) {
  if (score >= 80) return { bg: '#064e3b', text: '#34d399', border: '#059669' };
  if (score >= 60) return { bg: '#1e3a5f', text: '#60a5fa', border: '#2563eb' };
  if (score >= 40) return { bg: '#451a03', text: '#fb923c', border: '#ea580c' };
  return { bg: '#2d1b1b', text: '#f87171', border: '#dc2626' };
}

function buildEmailHTML(jobs, runStats) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  const boardJobs = jobs.filter(j => !isATS(j.source));
  const atsJobs = jobs.filter(j => isATS(j.source));

  const jobCards = jobs.map(job => {
    const colors = getScoreColor(job.match_score);
    return `
      <div style="background: #111827; border-radius: 12px; padding: 20px; margin-bottom: 16px; border: 1px solid #1f2937; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 200px;">
            <h2 style="font-size: 17px; font-weight: 600; color: #f1f5f9; margin: 0 0 4px 0; line-height: 1.3;">${escapeHtml(job.title || 'N/A')}</h2>
            <p style="margin: 0 0 8px 0; color: #94a3b8; font-size: 14px; font-weight: 500;">${escapeHtml(job.company || 'Unknown Company')}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
              ${job.location ? `<span style="background:#1f2937;color:#cbd5e1;padding:3px 10px;border-radius:20px;font-size:12px;">📍 ${escapeHtml(job.location)}</span>` : ''}
              ${job.remote ? `<span style="background:#064e3b;color:#34d399;padding:3px 10px;border-radius:20px;font-size:12px;">🌍 Remote</span>` : ''}
              ${job.salary ? `<span style="background:#1f2937;color:#fbbf24;padding:3px 10px;border-radius:20px;font-size:12px;">💰 ${escapeHtml(job.salary)}</span>` : ''}
              <span style="background:#1f2937;color:#8b5cf6;padding:3px 10px;border-radius:20px;font-size:12px;">via ${escapeHtml(job.source || 'Unknown')}</span>
            </div>
            ${job.description ? `<p style="color:#64748b;font-size:13px;margin:0;line-height:1.5;">${escapeHtml((job.description || '').slice(0, 160))}...</p>` : ''}
          </div>
          <div style="text-align:center;flex-shrink:0;">
            <div style="background:${colors.bg};border:2px solid ${colors.border};border-radius:50%;width:60px;height:60px;display:flex;align-items:center;justify-content:center;margin:0 auto 8px;">
              <span style="color:${colors.text};font-size:16px;font-weight:700;">${job.match_score}%</span>
            </div>
            <p style="color:${colors.text};font-size:11px;margin:0;font-weight:600;">MATCH</p>
          </div>
        </div>
        <a href="${job.url || '#'}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:white;padding:10px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;margin-top:12px;">Apply Now →</a>
      </div>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Your Daily Job Digest</title>
    </head>
    <body style="margin:0;padding:0;background:#0a0a14;font-family:system-ui,-apple-system,sans-serif;">
      <div style="max-width:660px;margin:0 auto;padding:32px 16px;">

        <!-- Header -->
        <div style="text-align:center;margin-bottom:32px;">
          <div style="display:inline-block;background:linear-gradient(135deg,#6366f1,#4f46e5);padding:12px 24px;border-radius:50px;margin-bottom:16px;">
            <span style="color:white;font-size:20px;font-weight:700;">⚡ AutoHunt</span>
          </div>
          <h1 style="color:#f1f5f9;font-size:26px;margin:0 0 8px;font-weight:700;">Your Daily Job Digest</h1>
          <p style="color:#64748b;margin:0;font-size:14px;">${today}</p>
        </div>

        <!-- Stats Bar -->
        <div style="background:#111827;border-radius:12px;padding:20px;margin-bottom:24px;border:1px solid #1f2937;display:flex;justify-content:space-around;text-align:center;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-size:28px;font-weight:700;color:#a78bfa;">${jobs.length}</div>
            <div style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:1px;">Total Matches</div>
          </div>
          <div>
            <div style="font-size:28px;font-weight:700;color:#34d399;">${boardJobs.length}</div>
            <div style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:1px;">From Boards</div>
          </div>
          <div>
            <div style="font-size:28px;font-weight:700;color:#60a5fa;">${atsJobs.length}</div>
            <div style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:1px;">From ATS</div>
          </div>
          <div>
            <div style="font-size:28px;font-weight:700;color:#fb923c;">${jobs.filter(j => j.remote).length}</div>
            <div style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:1px;">Remote</div>
          </div>
        </div>

        <!-- Job Cards -->
        ${jobCards.length > 0 ? jobCards : `
          <div style="text-align:center;padding:40px;color:#4b5563;">
            <div style="font-size:48px;margin-bottom:16px;">🔍</div>
            <p>No jobs matched your criteria today. Try lowering your minimum match score or broadening your preferences.</p>
          </div>
        `}

        <!-- Footer -->
        <div style="text-align:center;margin-top:32px;padding:20px;border-top:1px solid #1f2937;">
          <p style="color:#374151;font-size:12px;margin:0;">Sent by <strong style="color:#6366f1;">AutoHunt</strong> · Manage preferences in your dashboard</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function isATS(source) {
  const atsList = ['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'workday', 'bamboohr', 'jobvite', 'rippling'];
  return atsList.some(ats => (source || '').toLowerCase().includes(ats));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
