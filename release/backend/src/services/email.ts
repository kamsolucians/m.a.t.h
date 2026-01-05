export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export class EmailService {
  private apiKey: string;
  private from: string;

  constructor(apiKey: string, from: string = 'onboarding@resend.dev') {
    this.apiKey = apiKey;
    this.from = from;
  }

  async send(options: EmailOptions): Promise<boolean> {
    if (!this.apiKey) {
      console.warn('EmailService: No API key provided. Email not sent.');
      return false;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          from: this.from,
          to: options.to,
          subject: options.subject,
          html: options.html,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('EmailService Error:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('EmailService Exception:', error);
      return false;
    }
  }
}
