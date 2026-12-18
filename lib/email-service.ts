import nodemailer from 'nodemailer'

interface InvitationEmailData {
  to: string
  invitationToken: string
  tempPassword: string
  role: string
  schoolName: string
  invitedByName: string
  firstName?: string
}

interface EmailConfig {
  host: string
  port: number
  secure: boolean
  auth: {
    user: string
    pass: string
  }
}

class EmailService {
  private transporter: nodemailer.Transporter
  private config: EmailConfig

  constructor() {
    this.config = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
      },
    }

    this.transporter = nodemailer.createTransport(this.config)
  }

  async sendInvitationEmail(data: InvitationEmailData): Promise<boolean> {
    try {
      const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite?token=${data.invitationToken}`
      
      const roleDisplayName = this.getRoleDisplayName(data.role)
      
      const htmlContent = this.generateInvitationHTML({
        ...data,
        invitationUrl,
        roleDisplayName,
      })

      const mailOptions = {
        from: `"${process.env.APP_NAME || 'Eliquick'}" <helloeliquick@gmail.com>`,
        to: data.to,
        subject: `Invitation to join ${data.schoolName} as ${roleDisplayName}`,
        html: htmlContent,
      }

      const result = await this.transporter.sendMail(mailOptions)
      console.log('Email sent successfully:', result.messageId)
      return true

    } catch (error) {
      console.error('Error sending invitation email:', error)
      return false
    }
  }

  private getRoleDisplayName(role: string): string {
    const roleNames = {
      branch_admin: 'Branch Administrator',
      teacher: 'Teacher',
      student: 'Student',
      parent: 'Parent',
    }
    return roleNames[role as keyof typeof roleNames] || role
  }

  private generateInvitationHTML(data: InvitationEmailData & { invitationUrl: string; roleDisplayName: string }): string {
    const firstName = data.firstName || 'Team Member'
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invitation to Join ${data.schoolName}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: #ffffff;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #4F46E5;
            margin-bottom: 10px;
          }
          .title {
            font-size: 20px;
            font-weight: 600;
            color: #1F2937;
            margin-bottom: 20px;
          }
          .credentials {
            background-color: #F3F4F6;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #4F46E5;
          }
          .credential-item {
            margin: 10px 0;
            font-size: 16px;
          }
          .credential-label {
            font-weight: 600;
            color: #4B5563;
          }
          .credential-value {
            font-family: 'Courier New', monospace;
            background-color: #E5E7EB;
            padding: 2px 6px;
            border-radius: 4px;
            color: #1F2937;
          }
          .button {
            display: inline-block;
            background-color: #4F46E5;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
            text-align: center;
          }
          .button:hover {
            background-color: #4338CA;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #E5E7EB;
            text-align: center;
            color: #6B7280;
            font-size: 14px;
          }
          .warning {
            background-color: #FEF3C7;
            border: 1px solid #F59E0B;
            color: #92400E;
            padding: 15px;
            border-radius: 6px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">📚 Eliquick</div>
            <h1 class="title">You're Invited to Join ${data.schoolName}!</h1>
          </div>

          <p>Dear ${firstName},</p>
          
          <p>${data.invitedByName} has invited you to join <strong>${data.schoolName}</strong> as a <strong>${data.roleDisplayName}</strong>.</p>

          <div class="credentials">
            <h3>🔐 Your Login Credentials:</h3>
            <div class="credential-item">
              <span class="credential-label">Email:</span> ${data.to}
            </div>
            <div class="credential-item">
              <span class="credential-label">Temporary Password:</span> 
              <span class="credential-value">${data.tempPassword}</span>
            </div>
          </div>

          <div class="warning">
            <strong>⚠️ Important:</strong> This is a temporary password. You'll need to create a new password when you accept the invitation.
          </div>

          <p>To accept your invitation and set up your account, click the button below:</p>

          <div style="text-align: center;">
            <a href="${data.invitationUrl}" class="button">Accept Invitation</a>
          </div>

          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #4F46E5; font-size: 14px;">${data.invitationUrl}</p>

          <p><strong>This invitation will expire in 7 days.</strong></p>

          <div class="footer">
            <p>If you didn't expect this invitation, you can safely ignore this email.</p>
            <p>© 2026 EliQuick. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify()
      console.log('Email service connection verified')
      return true
    } catch (error) {
      console.error('Email service connection failed:', error)
      return false
    }
  }
}

export const emailService = new EmailService()
