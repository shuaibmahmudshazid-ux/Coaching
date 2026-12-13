'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { SiteSettingsRecord } from '@/types';

export default function ContactPage() {
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Course Admission Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => undefined);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSent(false);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not send message.');
      } else {
        setSent(true);
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setErrorMsg('Network error occurred while sending your message.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-electric-600/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
            Academic Support Desk
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Contact Sakib&apos;s Physicsphere
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Reach out for batch schedules, admission guidance, or Student Portal support.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
            <h2 className="font-heading text-lg font-extrabold text-navy-900">
              Campus &amp; Helpline Details
            </h2>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-electric-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Academic Center</p>
                  <p>
                    {settings?.campusAddress ||
                      "Salam Cycle Goli, Opposite Barishal Govt. Girls' High School, Barishal, Bangladesh"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-electric-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Phone Helpline</p>
                  <p>{settings?.helplinePhone || '+880 1700-000000'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-electric-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Official Email</p>
                  <p>{settings?.supportEmail || 'info@physicsphere.edu.bd'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-electric-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Office Hours</p>
                  <p>{settings?.officeHours || 'Saturday – Thursday: 9:00 AM – 8:00 PM'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated">
            <h2 className="font-heading text-xl font-extrabold text-navy-900">
              Send Us a Message
            </h2>
            {errorMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {sent && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>Your inquiry has been saved. Our academic team will contact you soon.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-3 text-sm font-bold text-white hover:bg-electric-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
