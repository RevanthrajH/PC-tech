const nodemailer = require('nodemailer');

/**
 * Nodemailer SMTP Implementation (JS runtime module)
 */
class SmtpEmailProvider {
  constructor() {
    this.initTransporter();
  }

  initTransporter() {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const user = process.env.SMTP_USER || '';
    const pass = process.env.SMTP_PASS || '';

    if (!user || user === 'your_email@gmail.com' || !pass || pass === 'your_app_password') {
      console.log('⚠️ [EmailService] SMTP credentials not fully configured in .env. Operating in console log fallback mode.');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production'
      }
    });
  }

  async sendEmail(options) {
    const from = process.env.EMAIL_FROM || '"PC Tech Support" <no-reply@pctech.com>';

    if (!this.transporter) {
      console.log('====================================================');
      console.log(`📧 [MOCK EMAIL DISPATCH] To: ${options.to}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`Text Body:\n${options.text}`);
      console.log('====================================================');
      return true;
    }

    try {
      const info = await this.transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html
      });
      console.log(`✅ [EmailService] Verification email sent: ${info.messageId}`);
      return true;
    } catch (error) {
      console.error('❌ [EmailService] Failed to send email via SMTP:', error);
      console.log('====================================================');
      console.log(`📧 [FALLBACK EMAIL DISPATCH] To: ${options.to}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`Text Body:\n${options.text}`);
      console.log('====================================================');
      return false;
    }
  }
}

class EmailService {
  constructor(provider) {
    this.provider = provider || new SmtpEmailProvider();
  }

  setProvider(provider) {
    this.provider = provider;
  }

  async sendVerificationEmail(toEmail, userName, token) {
    const baseUrl = process.env.APP_URL || 'http://localhost:3000';
    const verificationLink = `${baseUrl}/verify-email?token=${token}`;
    const subject = 'Verify Your PC Tech Account';

    const textBody = `Hello ${userName},

Thank you for registering.

Please click the button below to verify your email address.

Verify Email: ${verificationLink}

If the button does not work, use this link:
${verificationLink}

This verification link expires in 15 minutes.

Regards,
PC Tech Team`;

    const htmlBody = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background-color: #0b0f19;
          color: #f1f5f9;
          margin: 0;
          padding: 40px 20px;
        }
        .container {
          max-width: 580px;
          margin: 0 auto;
          background: #111827;
          border: 1px solid #1f2937;
          border-radius: 16px;
          padding: 36px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        }
        .logo {
          font-size: 24px;
          font-weight: 800;
          color: #10b981;
          margin-bottom: 24px;
          display: inline-block;
        }
        h2 {
          color: #ffffff;
          margin-top: 0;
          font-size: 20px;
        }
        p {
          color: #9ca3af;
          font-size: 15px;
          line-height: 1.6;
        }
        .btn-wrapper {
          margin: 30px 0;
          text-align: center;
        }
        .btn {
          display: inline-block;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #ffffff !important;
          text-decoration: none;
          font-weight: 600;
          font-size: 16px;
          padding: 14px 32px;
          border-radius: 10px;
          box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
        }
        .link-box {
          background: #1f2937;
          border-radius: 8px;
          padding: 12px;
          word-break: break-all;
          font-size: 13px;
          color: #34d399;
          margin: 16px 0;
        }
        .footer {
          margin-top: 32px;
          border-top: 1px solid #1f2937;
          padding-top: 20px;
          font-size: 14px;
          color: #6b7280;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="logo">⚡ PC Tech</div>
        <h2>Verify Your PC Tech Account</h2>
        <p>Hello ${userName},</p>
        <p>Thank you for registering.</p>
        <p>Please click the button below to verify your email address.</p>
        
        <div class="btn-wrapper">
          <a href="${verificationLink}" target="_blank" class="btn">Verify Email</a>
        </div>

        <p>If the button does not work, use this link:</p>
        <div class="link-box">
          <a href="${verificationLink}" style="color: #34d399; text-decoration: underline;">${verificationLink}</a>
        </div>

        <p style="color: #f59e0b; font-size: 14px; font-weight: 500;">
          ⏱️ This verification link expires in 15 minutes.
        </p>

        <div class="footer">
          Regards,<br>
          <strong>PC Tech Team</strong>
        </div>
      </div>
    </body>
    </html>
    `;

    return this.provider.sendEmail({
      to: toEmail,
      subject,
      text: textBody,
      html: htmlBody
    });
  }
}

const emailService = new EmailService();

module.exports = {
  emailService,
  EmailService,
  SmtpEmailProvider
};
