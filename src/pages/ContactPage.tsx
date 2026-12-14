import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { SEOHead } from '@/src/components/SEOHead';
import { Breadcrumbs } from '@/src/components/Breadcrumbs';
import { SITE_CONFIG } from '@/src/config/site';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(80),
  email: z.string().trim().email('Please enter a valid email address.'),
  topic: z.enum(['Bug Report', 'Feature Request', 'Privacy Question', 'General Inquiry']),
  message: z
    .string()
    .trim()
    .min(15, 'Please include at least 15 characters describing your message.')
    .max(2000),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactForm, string>>>({});
  const [submitted, setSubmitted] = useState<ContactForm | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ContactForm, string>> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof ContactForm;
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitted(result.data);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12">
      <SEOHead
        title="Contact Us – Support, Bugs & Feedback | ToolDeck"
        description="Contact ToolDeck support for bug reports, feature requests, accessibility feedback, advertising questions, or client-side browser privacy inquiries."
        canonicalPath="/contact"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]}
      />

      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]}
      />

      <header className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Contact Us
        </h1>
        <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
          Spot a browser compatibility issue in any of our 100 tools or want to request an enhancement? Send us a message below or email{' '}
          <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-blue-600 dark:text-blue-400 underline">
            {SITE_CONFIG.supportEmail}
          </a>
          .
        </p>
      </header>

      {submitted ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold">Message Validated &amp; Prepared</h2>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Thank you, <strong>{submitted.name}</strong>. Your inquiry under <strong>{submitted.topic}</strong> is ready. Since ToolDeck operates as a 100% static client-side suite with zero backend database, you can open your validated message directly in your default email app.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={`mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(
                `[ToolDeck ${submitted.topic}] from ${submitted.name}`
              )}&body=${encodeURIComponent(
                `Name: ${submitted.name}\nEmail: ${submitted.email}\n\n${submitted.message}`
              )}`}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Open in Email App
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Send Another Message
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Alex Morgan"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
              />
              {errors.name && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="alex@company.com"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Topic
            </label>
            <select
              id="contact-topic"
              value={form.topic}
              onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value as ContactForm['topic'] }))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            >
              <option value="General Inquiry">General Inquiry</option>
              <option value="Bug Report">Bug Report</option>
              <option value="Feature Request">Feature Request</option>
              <option value="Privacy Question">Privacy Question</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Message
            </label>
            <textarea
              id="contact-msg"
              rows={5}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Tell us which tool you were using, your browser, or how we can help..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
            {errors.message && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.message}</p>}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            Submit Message
          </button>
        </form>
      )}
    </div>
  );
}
