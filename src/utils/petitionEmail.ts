export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INTENDED_SENDER_EMAIL = 'rajeshtopeitteam@gmail.com';

export function isValidEmail(email: string | undefined | null): boolean {
  if (!email || typeof email !== 'string') return false;
  return EMAIL_REGEX.test(email.trim());
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function buildGmailComposeUrl(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const recipient = params.to.trim();
  const replySubject = `Re: ${params.subject}`;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(params.body)}`;
}

export function buildMailtoComposeUrl(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const recipient = params.to.trim();
  const replySubject = `Re: ${params.subject}`;
  return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(params.body)}`;
}
