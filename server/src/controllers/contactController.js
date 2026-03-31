import asyncHandler from 'express-async-handler';
import nodemailer from 'nodemailer';

const buildTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

export const sendContactEmail = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    res.status(400);
    throw new Error('Name, email, and message are required');
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    res.status(500);
    throw new Error('Email service is not configured');
  }

  const transporter = buildTransporter();

  await transporter.sendMail({
    from: `"QuizMaster Contact" <${process.env.SMTP_USER}>`,
    to: process.env.CONTACT_RECEIVER_EMAIL || 'vk2103singh@gmail.com',
    replyTo: email,
    subject: `QuizMaster Contact Form - ${name}`,
    text: `Sender Name: ${name}\nSender Email: ${email}\n\nMessage:\n${message}`,
    html: `
      <h2>QuizMaster Contact Message</h2>
      <p><strong>Sender Name:</strong> ${name}</p>
      <p><strong>Sender Email:</strong> ${email}</p>
      <p><strong>Message:</strong></p>
      <p>${message.replace(/\n/g, '<br />')}</p>
    `,
  });

  res.status(201).json({ message: 'Your message has been sent successfully' });
});
