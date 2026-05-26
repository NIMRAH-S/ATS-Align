import nodemailer from 'nodemailer';

const createTransport = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || 'no-reply@resumeapp.local';
  const transport = createTransport();

  if (!transport) {
    console.log('Email transport not configured. Email payload:', { to, subject, html });
    return;
  }

  await transport.sendMail({ from, to, subject, html });
};
