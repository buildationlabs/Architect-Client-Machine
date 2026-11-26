'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import {
  persistChatSessionToFirestore,
  persistLeadToFirestore,
} from '../../lib/firebase';
import type { ScoredLeadRecord } from '../integrations/core/schemas';

function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.031 2C6.508 2 2.023 6.485 2.023 12.007c0 1.766.461 3.49 1.337 5.01L2 22l5.122-1.343a9.974 9.974 0 0 0 4.906 1.287h.004c5.522 0 10.007-4.485 10.007-10.007C22.039 6.485 17.554 2 12.031 2Zm5.847 14.132c-.246.693-1.434 1.326-1.988 1.409-.508.076-1.151.108-1.858-.117-.429-.136-.979-.318-1.685-.623-2.965-1.28-4.901-4.267-5.049-4.464-.148-.197-1.206-1.605-1.206-3.061 0-1.456.763-2.172 1.034-2.468.271-.296.591-.37.788-.37.197 0 .394.002.566.01.182.009.426-.069.666.508.246.592.837 2.048.911 2.196.074.148.123.321.025.518-.099.197-.148.321-.296.493-.148.173-.311.386-.444.518-.148.148-.302.309-.13.605.173.296.766 1.264 1.645 2.048 1.13 1.008 2.083 1.32 2.379 1.468.296.148.468.123.641-.074.173-.197.739-.863.936-1.159.197-.296.394-.247.665-.148.271.099 1.725.814 2.02.962.296.148.493.222.567.345.074.123.074.715-.172 1.408Z" />
    </svg>
  );
}

export type GeminiModelOption =
  | 'gemini-3.1-flash-lite'
  | 'gemini-3.8-flash'
  | 'gemini-4-argon';

interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  modelLabel?: string;
}

interface AiChatWidgetProps {
  clientId: 'demo-architect' | 'demo-loft';
  brandName: string;
  registrationBadge: string;
  expectedReplyMinutes: number;
  servicePostcodes: string[];
  defaultProjectType: string;
  defaultBudgetBand: string;
}

export function AiChatWidget({
  clientId,
  brandName,
  registrationBadge,
  expectedReplyMinutes,
  servicePostcodes,
  defaultProjectType,
  defaultBudgetBand,
}: AiChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFolded, setIsFolded] = useState(false);
  const monogram = clientId === 'demo-loft' ? 'K' : 'A';
  const [selectedModel, setSelectedModel] =
    useState<GeminiModelOption>('gemini-3.8-flash');
  const [sessionId] = useState(
    () => `chat-${clientId}-${Math.random().toString(36).slice(2, 9)}`
  );
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome-turn',
      role: 'model',
      text: `Welcome to ${brandName} (${registrationBadge}). I am the Studio Enquiry Assistant, grounded in our approved services, RIBA stages, and local London planning experience.\n\nAsk me about typical budgets, conservation area consents, or timelines—or share your postcode (${servicePostcodes
        .slice(0, 3)
        .join(', ')}) to check service coverage.`,
      timestamp: 'Just now',
      modelLabel: 'Studio Knowledge Base',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Inline "Convert Chat to Studio Enquiry" drawer state
  const [showLeadCapture, setShowLeadCapture] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadPostcode, setLeadPostcode] = useState(servicePostcodes[0] ? `${servicePostcodes[0]} 2AA` : 'N1 2AA');
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadCapturedResult, setLeadCapturedResult] = useState<{
    id: string;
    score: number;
    firestoreSaved: boolean;
  } | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const turnCounterRef = useRef<number>(1);

  useEffect(() => {
    if (isOpen && messages.length > 1) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isOpen]);

  const starterPrompts =
    clientId === 'demo-loft'
      ? [
          'What is the typical budget and build time for a dormer or mansard loft?',
          'Do I need full planning permission or Permitted Development?',
          'How do you handle Party Wall agreements and structural steelwork?',
        ]
      : [
          'How do your architectural fees and RIBA stages work?',
          'Can you secure consent for a Grade II listed or Conservation Area home?',
          'What is a realistic budget for a whole-house retrofit and extension?',
        ];

  async function handleSendMessage(promptOverride?: string) {
    const textToSend = (promptOverride ?? input).trim();
    if (!textToSend || isLoading) return;

    const nextSeq = turnCounterRef.current++;
    const userTurn: ChatTurn = {
      id: `turn-u-${nextSeq}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const updatedHistory = [...messages, userTurn];
    setMessages(updatedHistory);
    if (!promptOverride) setInput('');
    setIsLoading(true);

    try {
      const apiHistory = messages
        .filter((m) => m.id !== 'welcome-turn')
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          model: selectedModel,
          history: apiHistory,
          message: textToSend,
        }),
      });

      const data = await res.json();
      const replyText =
        data.ok && data.reply
          ? data.reply
          : `Thank you for your question. Please share your postcode and project scope or use our consultation form so a Principal at ${brandName} can respond within ${expectedReplyMinutes} minutes.`;

      const assistantSeq = turnCounterRef.current++;
      const assistantTurn: ChatTurn = {
        id: `turn-m-${assistantSeq}`,
        role: 'model',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        modelLabel: data.modelUsed || selectedModel,
      };

      const nextMessages = [...updatedHistory, assistantTurn];
      setMessages(nextMessages);

      // Persist multi-turn transcript metadata to Cloud Firestore (fail-soft)
      void persistChatSessionToFirestore({
        sessionId,
        clientId,
        model: selectedModel,
        messageCount: nextMessages.length,
        lastUserMessage: textToSend,
        lastAssistantReply: replyText,
      });
    } catch {
      const errSeq = turnCounterRef.current++;
      setMessages((prev) => [
        ...prev,
        {
          id: `turn-err-${errSeq}`,
          role: 'model',
          text: `Our live assistant encountered a temporary connection issue. You can still convert this conversation directly into a studio enquiry below, and a Principal will reply within ${expectedReplyMinutes} minutes.`,
          timestamp: 'Now',
          modelLabel: 'Fail-Soft Guard',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleConvertChatToLead(e: React.FormEvent) {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim() || !leadPhone.trim() || leadSubmitting) {
      return;
    }
    setLeadSubmitting(true);

    try {
      const transcriptDigest = messages
        .map((m) => `[${m.role.toUpperCase()}]: ${m.text}`)
        .join('\n')
        .slice(0, 1200);

      const res = await fetch(`/api/enquiries?client=${clientId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: '1.0.0',
          clientId,
          projectType: defaultProjectType,
          propertyType: 'victorian-terrace',
          postcode: leadPostcode,
          planningStatus: 'not-started',
          budgetRange: defaultBudgetBand,
          timeline: '3-6-months',
          description: `Submitted via Studio AI Enquiry Assistant (${selectedModel}). Conversation summary: ${transcriptDigest}`,
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          contactPreference: 'email',
          consent: true,
          turnstileToken: 'pass-demo-token',
          honeypot: '',
        }),
      });

      const json = await res.json();
      if (json.ok && json.lead) {
        const scoredLead = json.lead as ScoredLeadRecord;
        const savedToFirestore = await persistLeadToFirestore(scoredLead);
        setLeadCapturedResult({
          id: scoredLead.id,
          score: scoredLead.score,
          firestoreSaved: savedToFirestore,
        });
      }
    } finally {
      setLeadSubmitting(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!isOpen ? (
        isFolded ? (
          <button
            type="button"
            onClick={() => setIsFolded(false)}
            aria-label={`Restore ${brandName} Assistant Icon`}
            title="Open Studio Assistant"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2A03F]/60 bg-[#1E3832]/90 text-xs font-serif font-bold text-white shadow-md backdrop-blur-sm transition-all hover:scale-110 hover:bg-[#1E3832] cursor-pointer"
          >
            {monogram}
          </button>
        ) : (
          <div className="relative inline-flex items-center">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Studio AI Enquiry Assistant"
              title="Ask Studio Assistant"
              className="group flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#E2A03F] bg-[#1E3832] text-white shadow-xl transition-all hover:scale-105 hover:bg-[#142722] cursor-pointer"
            >
              <span className="font-serif text-2xl font-bold leading-none text-white">
                {monogram}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFolded(true);
              }}
              aria-label="Minimize Studio Assistant"
              title="Hide assistant"
              className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-[#141413] text-white shadow-sm transition-transform hover:scale-110 hover:bg-[#9E3B24] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )
      ) : (
        <div
          role="dialog"
          aria-label={`${brandName} AI Enquiry Assistant`}
          className="flex h-[580px] max-h-[85vh] w-[92vw] max-w-[430px] flex-col overflow-hidden rounded-2xl border border-[#161514] bg-[#F7F4EF] text-[#161514] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#161514]/15 bg-[#161514] px-4 py-3.5 text-[#F7F4EF]">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm">
                <WhatsAppIcon className="h-4 w-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C89D7C]">
                    Studio Enquiry Assistant
                  </span>
                </div>
                <p className="mt-0.5 font-serif text-base tracking-tight">
                  {brandName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Studio AI Assistant"
              className="p-1.5 text-[#F7F4EF]/70 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Model Tier Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#161514]/15 bg-[#EFECE6] px-3.5 py-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#65615B]">
              <Cpu className="h-3 w-3 text-[#8C5A3C]" />
              <span>Model:</span>
            </div>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'gemini-3.1-flash-lite', label: 'Fast (3.1 Lite)' },
                  { id: 'gemini-3.8-flash', label: 'General (3.8)' },
                  { id: 'gemini-4-argon', label: 'Complex (4 Argon)' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedModel(m.id)}
                  className={`px-2 py-1 font-mono text-[10px] tracking-tight transition-colors ${
                    selectedModel === m.id
                      ? 'bg-[#161514] text-[#F7F4EF]'
                      : 'bg-white/70 text-[#65615B] hover:text-[#161514]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Conversation Thread */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${
                  turn.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-3 text-xs leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-[#161514] text-[#F7F4EF]'
                      : 'border border-[#161514]/15 bg-white text-[#161514]'
                  }`}
                >
                  <p className="whitespace-pre-line">{turn.text}</p>
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#65615B]">
                  <span>{turn.role === 'user' ? 'You' : brandName}</span>
                  <span>·</span>
                  <span>{turn.timestamp}</span>
                  {turn.modelLabel && (
                    <>
                      <span>·</span>
                      <span className="text-[#8C5A3C]">{turn.modelLabel}</span>
                    </>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 border border-[#161514]/15 bg-white px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#65615B]">
                <span className="h-2 w-2 animate-pulse bg-[#8C5A3C]" />
                <span>Consulting studio specification ({selectedModel})...</span>
              </div>
            )}

            {/* Starter Prompts */}
            {messages.length <= 2 && !isLoading && (
              <div className="space-y-1.5 pt-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#65615B]">
                  Suggested Feasibility Questions
                </p>
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSendMessage(prompt)}
                    className="block w-full border border-[#161514]/15 bg-[#EFECE6]/70 px-3 py-2 text-left text-xs text-[#161514] transition-colors hover:border-[#8C5A3C] hover:bg-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Inline Convert Chat to Lead Panel */}
            {showLeadCapture && (
              <div className="border border-[#8C5A3C] bg-[#EFECE6] p-3.5">
                {leadCapturedResult ? (
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 font-medium text-[#161514]">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span>Chat Transcript Registered in Studio CRM</span>
                    </div>
                    <p className="text-[11px] text-[#65615B]">
                      Reference <span className="font-mono">{leadCapturedResult.id}</span> · Score{' '}
                      <span className="font-mono font-semibold text-[#161514]">
                        {leadCapturedResult.score}/100
                      </span>{' '}
                      · {leadCapturedResult.firestoreSaved ? 'Synced to Cloud Firestore' : 'Saved to Studio Pipeline'}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleConvertChatToLead} className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8C5A3C]">
                        Book Principal Feasibility Review
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowLeadCapture(false)}
                        className="font-mono text-[10px] text-[#65615B] hover:text-[#161514]"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Full name"
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        className="border border-[#161514]/20 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Postcode (e.g. N1 2AA)"
                        value={leadPostcode}
                        onChange={(e) => setLeadPostcode(e.target.value)}
                        className="border border-[#161514]/20 bg-white px-2.5 py-1.5 font-mono text-xs uppercase"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        required
                        placeholder="Email address"
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        className="border border-[#161514]/20 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="UK phone number"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        className="border border-[#161514]/20 bg-white px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={leadSubmitting}
                      className="w-full bg-[#161514] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F7F4EF] hover:bg-[#8C5A3C] disabled:opacity-50"
                    >
                      {leadSubmitting
                        ? 'Scoring & Saving to Firestore...'
                        : 'Send Transcript & Request Consultation'}
                    </button>
                  </form>
                )}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Action Bar: Convert Chat to Lead + Guardrail Notice */}
          <div className="flex items-center justify-between border-t border-[#161514]/10 bg-[#EFECE6] px-3.5 py-2 text-[10px]">
            <div className="flex items-center gap-1.5 text-[#65615B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8C5A3C]" />
              <span>Indicative guidance only · No automated fee quotes</span>
            </div>
            {!showLeadCapture && (
              <button
                type="button"
                onClick={() => setShowLeadCapture(true)}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#8C5A3C] hover:text-[#161514]"
              >
                <span>Convert to Enquiry</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="flex items-center border-t border-[#161514]/15 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, planning, or timelines..."
              className="flex-1 bg-transparent px-3.5 py-3 text-xs text-[#161514] placeholder:text-[#65615B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="px-4 py-3 text-[#161514] transition-colors hover:text-[#8C5A3C] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
