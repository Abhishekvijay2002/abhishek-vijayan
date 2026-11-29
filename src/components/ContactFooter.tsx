import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Github,
  Linkedin,
  Lock,
  Mail,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PortfolioSectionData } from '../data/portfolio';

interface FormState {
  name: string;
  email: string;
  message: string;
}

export function ContactFooter({
  section,
  showContactBody = true,
}: {
  section?: PortfolioSectionData;
  showContactBody?: boolean;
}) {
  const { siteConfig, submitContactMessage, setAdminOpen, isAdmin } = usePortfolio();
  const [form, setForm] = useState<FormState>({ name: '', email: '', message: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please complete your name, email address, and message before sending.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      });
      setSubmitted(true);
      setForm({ name: '', email: '', message: '' });
    } catch {
      setError(
        `Could not save message right now. You can email ${siteConfig.email} directly.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      id={section?.slug || 'contact'}
      className="bg-[#09090b] pt-20 pb-12"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {showContactBody && (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Column: Minimalist Intro & Direct Links */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-sm font-medium text-cyan-300">
                  {section?.kicker || 'Get in Touch'}
                </p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  {section?.title || "Let's build something dependable."}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
                  {section?.subtitle ||
                    'Open to Full-Stack Engineering internships, AI Agent development roles, and collaborative open-source software projects.'}
                </p>

                <div className="mt-8 space-y-3 border-t border-zinc-800/80 pt-6">
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="group flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 transition-colors hover:border-cyan-500/40 hover:text-white"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Mail className="h-4 w-4 text-cyan-400" />
                      <span>{siteConfig.email}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-cyan-300" />
                  </a>

                  <div className="grid grid-cols-2 gap-3">
                    <a
                      href={siteConfig.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 transition-colors hover:border-zinc-700 hover:text-white"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Github className="h-4 w-4 text-zinc-300" />
                        <span>GitHub</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-zinc-200" />
                    </a>

                    <a
                      href={siteConfig.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-950 px-4 py-3 text-sm text-zinc-200 transition-colors hover:border-amber-500/40 hover:text-white"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Linkedin className="h-4 w-4 text-amber-400" />
                        <span>LinkedIn</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-amber-300" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Minimalist Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-zinc-800/90 bg-zinc-950 p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setSubmitted(false);
                        setForm((prev) => ({ ...prev, name: e.target.value }));
                      }}
                      placeholder="Alex Rivera"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setSubmitted(false);
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                      }}
                      placeholder="alex@company.com"
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Project or Opportunity Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => {
                      setSubmitted(false);
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                    }}
                    placeholder="Share role details, timeline, or technical scope..."
                    className="mt-2 w-full resize-none rounded-lg border border-zinc-800 bg-[#09090b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="mt-3 text-xs font-medium text-amber-300">
                    {error}
                  </p>
                )}

                {submitted && (
                  <div
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Message sent and saved to the inbox. You can also reach out directly at{' '}
                      <a
                        href={`mailto:${siteConfig.email}`}
                        className="underline underline-offset-2 hover:text-emerald-200"
                      >
                        {siteConfig.email}
                      </a>
                      .
                    </span>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-zinc-500">
                    Typically responds within 24 hours.
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-cyan-300 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Quiet Copyright & Admin Studio Trigger */}
        <div
          className={`${
            showContactBody ? 'mt-16' : 'mt-0'
          } flex flex-col items-start justify-between gap-4 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center`}
        >
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              {siteConfig.degree} · {siteConfig.role}
            </span>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:border-cyan-500/40 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Lock className="h-3 w-3" />
              <span>{isAdmin ? 'Admin Studio' : 'Admin'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
