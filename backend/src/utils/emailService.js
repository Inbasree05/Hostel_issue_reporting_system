let nodemailer;
try {
  nodemailer = require('nodemailer');
} catch (err) {
  console.warn('⚠️ nodemailer not found. Email notifications will be disabled. Run "npm install nodemailer" once disk space is available.');
}

/**
 * Send an email notification
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML content
 */
const sendEmail = async (to, subject, html) => {
  if (!nodemailer) {
    console.log(`📧 Simulated Email to ${to}: ${subject}`);
    return true; 
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const mailOptions = {
      from: `"HostelHub" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

/**
 * Email template for new issue submission
 */
const sendIssueSubmissionEmail = async (recipientEmail, userName, issueTitle, hostelName) => {
  const subject = `Issue Reported: ${issueTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
      <h2 style="color: #4f46e5;">HostelHub - New Issue Reported</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>A new issue has been successfully reported for <strong>${hostelName}</strong>.</p>
      <div style="background: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Issue:</strong> ${issueTitle}</p>
        <p style="margin: 5px 0 0 0;"><strong>Status:</strong> Pending</p>
      </div>
      <p>The care taker and admin have been notified and will look into this shortly.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6b7280;">This is an automated message from the HostelHub Management System.</p>
    </div>
  `;
  return sendEmail(recipientEmail, subject, html);
};

/**
 * Detailed Email template for Admin when a new issue is submitted
 */
const sendAdminNewIssueEmail = async (adminEmail, issueTitle, issueDesc, studentName, roomNo, hostelName, caretakerName) => {
  const subject = `New Issue Reported: ${issueTitle} (${hostelName})`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
      <h2 style="color: #4f46e5;">HostelHub - New Issue Alert</h2>
      <p>Hello <strong>Admin</strong>,</p>
      <p>A new issue has been logged in the system. Here are the full details:</p>
      
      <div style="background: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #4f46e5;">
        <h3 style="margin-top: 0; color: #111827;">Issue Information</h3>
        <p style="margin: 5px 0;"><strong>Title:</strong> ${issueTitle}</p>
        <p style="margin: 5px 0;"><strong>Description:</strong> ${issueDesc}</p>
      </div>

      <div style="background: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #10b981;">
        <h3 style="margin-top: 0; color: #111827;">Location & Assignment</h3>
        <p style="margin: 5px 0;"><strong>Hostel Name:</strong> ${hostelName}</p>
        <p style="margin: 5px 0;"><strong>Caretaker In-Charge:</strong> ${caretakerName || 'Not Assigned'}</p>
      </div>

      <div style="background: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #f59e0b;">
        <h3 style="margin-top: 0; color: #111827;">Reporter Details</h3>
        <p style="margin: 5px 0;"><strong>Student Name:</strong> ${studentName}</p>
        <p style="margin: 5px 0;"><strong>Room Number:</strong> ${roomNo || 'N/A'}</p>
      </div>

      <p>The caretaker has been automatically notified as well.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6b7280;">This is an automated message from the HostelHub Management System.</p>
    </div>
  `;
  return sendEmail(adminEmail, subject, html);
};

/**
 * Email template for issue resolution
 */
const sendIssueResolvedEmail = async (recipientEmail, userName, issueTitle) => {
  const subject = `Issue Resolved: ${issueTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
      <h2 style="color: #10b981;">HostelHub - Issue Resolved</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>We are pleased to inform you that your reported issue "<strong>${issueTitle}</strong>" has been marked as <strong>Resolved</strong>.</p>
      <div style="background: #ecfdf5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0; color: #065f46;"><strong>Status:</strong> Resolved ✅</p>
      </div>
      <p>If you have any further concerns, please feel free to reach out.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6b7280;">This is an automated message from the HostelHub Management System.</p>
    </div>
  `;
  return sendEmail(recipientEmail, subject, html);
};

/**
 * Email template for status changes
 */
const sendIssueStatusChangeEmail = async (recipientEmail, userName, issueTitle, oldStatus, newStatus) => {
  const subject = `Issue Status Updated: ${issueTitle}`;
  const statusColors = {
    'pending': '#f59e0b',
    'verified': '#3b82f6',
    'assigned': '#8b5cf6',
    'in-progress': '#ec4899',
    'resolved': '#10b981'
  };
  const statusColor = statusColors[newStatus] || '#3b82f6';
  
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
      <h2 style="color: ${statusColor};">HostelHub - Issue Status Update</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>The status of the issue "<strong>${issueTitle}</strong>" has been updated.</p>
      <div style="background: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Previous Status:</strong> <span style="text-transform: capitalize;">${oldStatus}</span></p>
        <p style="margin: 5px 0 0 0;"><strong>New Status:</strong> <span style="color: ${statusColor}; font-weight: bold; text-transform: capitalize;">${newStatus}</span></p>
      </div>
      <p>You will receive further updates as progress is made.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6b7280;">This is an automated message from the HostelHub Management System.</p>
    </div>
  `;
  return sendEmail(recipientEmail, subject, html);
};

module.exports = {
  sendIssueSubmissionEmail,
  sendAdminNewIssueEmail,
  sendIssueResolvedEmail,
  sendIssueStatusChangeEmail
};
