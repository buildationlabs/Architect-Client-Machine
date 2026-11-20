'use client';

import React, { useState } from 'react';
import type { ClientConfig } from '../config/schema';
import { ArrowUpRight, Phone, Mail, MapPin, Clock, Check } from 'lucide-react';

interface ContactQuoteSplitProps {
  config: ClientConfig;
  className?: string;
}

export function ContactQuoteSplit({ config, className = '' }: ContactQuoteSplitProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate quick API dispatch
      await new Promise((resolve) => setTimeout(resolve, 600));
      setIsSubmitted(true);
    } catch {
      // fallback
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={`w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#57554F]">
              — CONTACT US
            </p>
            <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#141413]">
              Get Your{' '}
              <span className="font-serif italic text-[#E2A03F] font-normal">
                Free Quote Today!
              </span>
            </h2>
            <p className="text-sm text-[#57554F] max-w-xl">
              Tell us about your property and goals. Our principal team will review feasibility,
              planning constraints, and guide budget ranges within 24 hours.
            </p>
          </div>

          {isSubmitted ? (
            <div className="p-8 rounded-3xl bg-[#F4F9F2] border border-[#A6D19E] space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-[#233F38] text-white flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-[#1E3832]">
                Enquiry Received Successfully
              </h3>
              <p className="text-sm text-[#57554F] max-w-md mx-auto">
                Thank you, {formData.name || 'there'}. A senior designer from {config.brand.name} will
                reach out shortly to discuss your project scope.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({ name: '', email: '', subject: '', message: '' });
                }}
                className="text-xs font-semibold text-[#1E3832] underline hover:opacity-80 pt-2"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#141413]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex. John Doe"
                    className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5E3DC] bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#141413]">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="example@gmail.com"
                    className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5E3DC] bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#141413]">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Enter Subject (e.g. Victorian Townhouse Extension)"
                  className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5E3DC] bg-white focus:outline-none focus:border-[#1E3832] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#141413]">
                  Your Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Enter your property address, goals, and ideal timeline..."
                  className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5E3DC] bg-white focus:outline-none focus:border-[#1E3832] transition-colors resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#E2A03F] text-[#141413] text-sm font-bold shadow-sm hover:brightness-105 active:scale-95 transition-all group cursor-pointer"
                >
                  <span>{isSubmitting ? 'Sending Enquiry…' : 'Send Message'}</span>
                  <div className="w-7 h-7 rounded-full bg-[#1E3832] text-white flex items-center justify-center group-hover:rotate-45 transition-transform">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Dark Forest Studio Box (Asymmetric Cut-Corners) */}
        <div className="lg:col-span-5">
          <div className="bg-[#1E3832] text-white p-8 sm:p-10 rounded-tl-[48px] rounded-br-[48px] rounded-tr-2xl rounded-bl-2xl space-y-8 shadow-xl">
            {/* Address */}
            <div className="space-y-2">
              <h3 className="font-sans text-xl font-bold text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#E2A03F]" />
                Address
              </h3>
              <p className="text-sm text-white/80 leading-relaxed pl-7">
                {config.contact.address.street}, {config.contact.address.locality}
                <br />
                {config.contact.address.postcode}, Greater London
              </p>
            </div>

            {/* Contact */}
            <div className="space-y-2 border-t border-white/10 pt-6">
              <h3 className="font-sans text-xl font-bold text-white flex items-center gap-2">
                <Phone className="w-5 h-5 text-[#E2A03F]" />
                Contact
              </h3>
              <div className="text-sm text-white/80 space-y-1 pl-7">
                <p>Phone : {config.contact.phone}</p>
                <p>Email : {config.contact.email}</p>
              </div>
            </div>

            {/* Open Time */}
            <div className="space-y-2 border-t border-white/10 pt-6">
              <h3 className="font-sans text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#E2A03F]" />
                Open Time
              </h3>
              <div className="text-sm text-white/80 space-y-1 pl-7">
                <p>Monday - Friday : 08:30 - 18:30</p>
                <p>Saturday - Sunday : By Appointment</p>
              </div>
            </div>

            {/* Stay Connected */}
            <div className="space-y-3 border-t border-white/10 pt-6">
              <h3 className="font-sans text-xl font-bold text-white">Stay Connected</h3>
              <div className="flex items-center gap-3">
                {['facebook', 'twitter', 'pinterest', 'instagram', 'youtube'].map((platform) => (
                  <div
                    key={platform}
                    className="w-10 h-10 rounded-full bg-[#E2A03F] text-[#1E3832] flex items-center justify-center font-bold text-xs uppercase hover:scale-110 transition-transform cursor-pointer shadow-sm"
                  >
                    {platform[0]}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
