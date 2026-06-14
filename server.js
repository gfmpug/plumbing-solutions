const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, email, service, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'Please fill in all required fields.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
      console.error('Email credentials not configured');
      return res.status(500).json({ success: false, error: 'Email service not configured. Please call us directly.' });
    }

    const serviceLabels = {
      'general-maintenance': 'General Maintenance',
      'blocked-drains': 'Blocked Drains',
      'hot-water-repairs': 'Hot Water Repairs',
      'hot-water-installations': 'Hot Water Installations',
      'gas-fitting': 'Gas Fitting',
      'residential': 'Residential Services',
      'commercial': 'Commercial Services',
      'other': 'Other / Not Sure',
    };

    const serviceLabel = serviceLabels[service] || service || 'Not specified';

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Plumbing Solutions Website" <${process.env.GMAIL_USER}>`,
      to: 'plumbingdemo8321@gmail.com',
      replyTo: email,
      subject: `New Enquiry from ${name} – ${serviceLabel}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
          <div style="background: #0d2137; padding: 24px;">
            <h1 style="color: white; margin: 0; font-size: 22px;">New Website Enquiry</h1>
            <p style="color: #94b4cc; margin: 4px 0 0;">Plumbing Solutions</p>
          </div>
          <div style="padding: 24px; background: #f4f7fb;">
            <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden;">
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 14px 16px; font-weight: bold; color: #4a5568; width: 130px; background: #f8fafc;">Name</td>
                <td style="padding: 14px 16px; color: #1a202c;">${escapeHtml(name)}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 14px 16px; font-weight: bold; color: #4a5568; background: #f8fafc;">Email</td>
                <td style="padding: 14px 16px;"><a href="mailto:${escapeHtml(email)}" style="color: #1565c0;">${escapeHtml(email)}</a></td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 14px 16px; font-weight: bold; color: #4a5568; background: #f8fafc;">Phone</td>
                <td style="padding: 14px 16px; color: #1a202c;">${phone ? escapeHtml(phone) : 'Not provided'}</td>
              </tr>
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 14px 16px; font-weight: bold; color: #4a5568; background: #f8fafc;">Service</td>
                <td style="padding: 14px 16px; color: #1a202c;">${escapeHtml(serviceLabel)}</td>
              </tr>
              <tr>
                <td style="padding: 14px 16px; font-weight: bold; color: #4a5568; vertical-align: top; background: #f8fafc;">Message</td>
                <td style="padding: 14px 16px; color: #1a202c; line-height: 1.6;">${escapeHtml(message).replace(/\n/g, '<br>')}</td>
              </tr>
            </table>
          </div>
          <div style="padding: 16px 24px; background: #f4f7fb; border-top: 1px solid #e2e8f0;">
            <p style="color: #718096; font-size: 12px; margin: 0;">Submitted via plumbingsolutions.com.au contact form.</p>
          </div>
        </div>
      `,
    });

    res.json({ success: true, message: "Thank you! We'll be in touch shortly." });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ success: false, error: 'Something went wrong. Please try again or call us directly.' });
  }
});

app.listen(PORT, () => {
  console.log(`Plumbing Solutions running on port ${PORT}`);
});
