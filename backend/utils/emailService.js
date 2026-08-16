const nodemailer = require('nodemailer');

let transporter = null;

const initEmailTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('⚠️  Email service not configured. Emails will be logged only.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  console.log('📧 Email service initialized');
  return transporter;
};

initEmailTransporter();

// Send email function
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    // If no transporter, just log
    if (!transporter) {
      console.log('📧 [EMAIL LOG]:', { to, subject });
      return { success: true, message: 'Email logged (no SMTP configured)' };
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"School ERP" <noreply@schoolerp.com>',
      to,
      subject,
      text,
      html,
    });

    console.log('📧 Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error.message);
    return { success: false, error: error.message };
  }
};

// Email Templates
const templates = {
  welcome: (name, role, email, password) => ({
    subject: `Welcome to School ERP - Your ${role} Account`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); padding: 30px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 28px;">🎓 Welcome to SchoolERP</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #1f2937;">Hello, ${name}!</h2>
          <p>Your <strong>${role}</strong> account has been created successfully.</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
            <h3 style="margin-top: 0; color: #3b82f6;">Your Login Credentials</h3>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p style="color: #ef4444; font-size: 12px;">⚠️ Please change your password after first login</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="http://localhost:5173/login" style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Login Now
            </a>
          </div>

          <p style="color: #6b7280; font-size: 14px;">If you have any questions, contact the admin.</p>
        </div>
        <div style="background: #1f2937; padding: 15px; text-align: center; color: #9ca3af; font-size: 12px;">
          © 2024 SchoolERP. All rights reserved.
        </div>
      </div>
    `,
  }),

  feeReminder: (studentName, feeType, amount, dueDate) => ({
    subject: `Fee Payment Reminder - ${feeType}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 30px; text-align: center; color: white;">
          <h1 style="margin: 0;">💰 Fee Payment Reminder</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Dear Parent,</h2>
          <p>This is a reminder for the upcoming fee payment for <strong>${studentName}</strong>.</p>
          
          <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
            <p><strong>Fee Type:</strong> ${feeType}</p>
            <p><strong>Amount Due:</strong> ₹${amount}</p>
            <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
          </div>

          <p>Please make the payment before the due date to avoid late fees.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://localhost:5173/parent/fees" style="background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px;">
              Pay Now
            </a>
          </div>
        </div>
      </div>
    `,
  }),

  attendanceAlert: (studentName, status, date) => ({
    subject: `Attendance Alert for ${studentName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: ${status === 'absent' ? '#ef4444' : '#eab308'}; padding: 30px; text-align: center; color: white;">
          <h1 style="margin: 0;">📢 Attendance Alert</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Dear Parent,</h2>
          <p>Your child <strong>${studentName}</strong> was marked as <strong style="color: ${status === 'absent' ? '#ef4444' : '#eab308'};">${status.toUpperCase()}</strong> on <strong>${new Date(date).toLocaleDateString()}</strong>.</p>
          
          <p>If this is a mistake or you have any concerns, please contact the class teacher.</p>
        </div>
      </div>
    `,
  }),

  examResult: (studentName, examName, marks, totalMarks, grade) => ({
    subject: `Exam Results - ${examName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #8b5cf6, #7c3aed); padding: 30px; text-align: center; color: white;">
          <h1 style="margin: 0;">📊 Exam Results Published</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2>Dear ${studentName},</h2>
          <p>Your results for <strong>${examName}</strong> are now available.</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
            <h1 style="color: #8b5cf6; margin: 0; font-size: 48px;">${marks}/${totalMarks}</h1>
            <h2 style="color: #6b7280; margin: 10px 0;">Grade: ${grade}</h2>
          </div>

          <div style="text-align: center;">
            <a href="http://localhost:5173/student/marks" style="background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px;">
              View Full Report Card
            </a>
          </div>
        </div>
      </div>
    `,
  }),

  noticeNotification: (title, description, type) => ({
    subject: `📢 New Notice: ${title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #ef4444, #dc2626); padding: 30px; text-align: center; color: white;">
          <h1 style="margin: 0;">📢 New Notice</h1>
        </div>
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #1f2937;">${title}</h2>
          <span style="display: inline-block; background: #fee2e2; color: #991b1b; padding: 4px 10px; border-radius: 4px; font-size: 12px; text-transform: uppercase;">${type}</span>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
            <p style="margin: 0;">${description}</p>
          </div>

          <p style="color: #6b7280; font-size: 14px;">Visit the school portal to view all notices.</p>
        </div>
      </div>
    `,
  }),
};

module.exports = { sendEmail, templates };