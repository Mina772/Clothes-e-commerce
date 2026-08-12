'use strict';

const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('./logger');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host) {
    logger.warn('SMTP not configured — emails will be logged instead of sent');
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  return transporter;
}

/**
 * Send an email. In environments without SMTP config, the email is logged (dev-friendly).
 * @param {{to:string, subject:string, html:string, text?:string}} options
 */
async function sendEmail({ to, subject, html, text }) {
  const tx = getTransporter();
  if (!tx) {
    logger.info(`[EMAIL:MOCK] to=${to} subject="${subject}"`);
    return { mocked: true };
  }
  const info = await tx.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text: text || subject,
    html,
  });
  logger.info(`Email sent: ${info.messageId}`);
  return info;
}

module.exports = { sendEmail };
