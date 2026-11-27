import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import { apiPublicUrl, envOptional, frontendUrl } from '../config/env.js';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter | null = null;

  private getTransporter(): Transporter | null {
    const host = envOptional('SMTP_HOST');
    if (!host) return null;

    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number.parseInt(envOptional('SMTP_PORT', '587'), 10),
        secure: ['1', 'true', 'yes'].includes(
          envOptional('SMTP_SECURE', 'false').toLowerCase(),
        ),
        auth:
          envOptional('SMTP_USER') && envOptional('SMTP_PASS')
            ? {
                user: envOptional('SMTP_USER'),
                pass: envOptional('SMTP_PASS'),
              }
            : undefined,
      });
    }
    return this.transporter;
  }

  async sendDownloadLink(opts: {
    to: string;
    customerName: string;
    orderNumber: string;
    downloadToken: string;
  }): Promise<void> {
    const downloadUrl = `${frontendUrl()}/download/${opts.downloadToken}`;
    const directUrl = `${apiPublicUrl()}/api/v1/download/${opts.downloadToken}/file`;
    const from = envOptional('SMTP_FROM', 'noreply@trustexpertz.com');
    const subject = `Your Pregnancy Nutrition Guide — order ${opts.orderNumber}`;

    const text = `Hi ${opts.customerName},

Thank you for your purchase (${opts.orderNumber}).

Download your PDF (valid for 30 days, up to 5 downloads):
${downloadUrl}

Direct link:
${directUrl}

— TrustExpertz`;

    const html = `<p>Hi ${escapeHtml(opts.customerName)},</p>
<p>Thank you for your purchase (<strong>${escapeHtml(opts.orderNumber)}</strong>).</p>
<p><a href="${downloadUrl}">Download your PDF</a> (30-day access, up to 5 downloads).</p>
<p>Or use this direct link:<br/><a href="${directUrl}">${directUrl}</a></p>
<p>— TrustExpertz</p>`;

    const transport = this.getTransporter();
    if (!transport) {
      this.logger.warn(
        `SMTP not configured — download link for ${opts.orderNumber}: ${downloadUrl}`,
      );
      return;
    }

    await transport.sendMail({
      from,
      to: opts.to,
      subject,
      text,
      html,
    });
  }
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}