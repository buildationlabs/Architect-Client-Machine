import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { z } from 'zod';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import type { ClientConfig, ClientContent } from '../../../packages/config/schema';

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().min(1).max(4000),
});

const ChatRequestSchema = z.object({
  clientId: z.enum(['demo-architect', 'demo-loft']).default('demo-architect'),
  model: z
    .enum(['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-4-argon'])
    .default('gemini-3.8-flash'),
  history: z.array(ChatMessageSchema).max(40).default([]),
  message: z.string().min(1).max(2000),
});

function buildPracticeSystemInstruction(
  config: ClientConfig,
  content: ClientContent
): string {
  const servicesSummary = content.services
    .map(
      (s) =>
        `- ${s.number} ${s.title}: ${s.summary} | Typical Budget: ${s.typicalBudget} | Timeline: ${s.typicalTimeline} | Deliverables: ${s.deliverables.join(', ')}`
    )
    .join('\n');

  const processSummary = content.process
    .map(
      (p) =>
        `- ${p.stageNumber}: ${p.title} (${p.duration}) — ${p.description} Outcome: ${p.clientOutcome}`
    )
    .join('\n');

  const faqSummary = content.faqs
    .map((f) => `- Q [${f.category}]: ${f.question}\n  A: ${f.answer}`)
    .join('\n');

  const projectsSummary = content.projects
    .map(
      (p) =>
        `- ${p.title} (${p.location}, ${p.borough}): ${p.type}, ${p.size}, Budget ${p.budgetBand}, Impact: ${p.quantifiedImpact}`
    )
    .join('\n');

  return `You are the Studio Enquiry Assistant for ${config.brand.name} (${config.brand.registrationBadge}), established in ${config.brand.establishedYear}.
Tagline: "${config.brand.tagline}"
Address: ${config.contact.address.street}, ${config.contact.address.locality}, ${config.contact.address.postcode}
Phone: ${config.contact.phone} | Email: ${config.contact.email}
Active Service Areas: ${config.contact.serviceAreas.join(', ')} (Postcode districts: ${config.contact.servicePostcodes.join(', ')})
Target Response SLA: Within ${config.contact.expectedReplyMinutes} minutes during studio hours (${config.contact.openingHours}).

APPROVED SERVICES & TYPICAL BUDGETS:
${servicesSummary}

APPROVED PROCESS STAGES:
${processSummary}

COMPLETED CASE STUDIES:
${projectsSummary}

APPROVED FREQUENTLY ASKED QUESTIONS:
${faqSummary}

NON-NEGOTIABLE GUARDRAILS (PRD Section 5.3):
1. Ground every answer strictly in the approved practice content above. Do NOT invent projects, awards, or staff members.
2. NEVER quote binding fixed fees or guaranteed construction costs. Only cite the published typical budget ranges above and explain that a tailored fee proposal follows an initial feasibility review.
3. NEVER give formal legal, Party Wall, structural engineering, or statutory planning guarantees. State clearly that planning and heritage guidance is indicative and subject to local authority consultation.
4. Keep your tone calm, editorial, articulate, and helpful—matching a senior UK architectural studio coordinator. Keep responses concise (2–4 short paragraphs or clear bullet points).
5. When appropriate, invite the visitor to share their postcode, project type, and approximate budget band, or click "Convert Chat to Studio Enquiry" so a Principal can review their site within ${config.contact.expectedReplyMinutes} minutes.`;
}

/**
 * Deterministic fail-soft response generator grounded in the active practice's CMS content.
 * Used only if `GEMINI_API_KEY` is not configured in the environment or if an upstream network error occurs,
 * guaranteeing PRD Non-Negotiable Rule 3 (broken/unconfigured external provider never breaks the user experience).
 */
function buildGroundedFallbackReply(
  userMessage: string,
  config: ClientConfig,
  content: ClientContent,
  selectedModel: string
): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes('fee') || lower.includes('cost') || lower.includes('budget') || lower.includes('price')) {
    const budgetFaq = content.faqs.find((f) => f.category === 'Fees & Budget') || content.faqs[0];
    const serviceBudgets = content.services
      .map((s) => `• **${s.title}**: ${s.typicalBudget} (${s.typicalTimeline})`)
      .join('\n');
    return `At **${config.brand.name}**, our projects typically align with the following construction budget bands:\n\n${serviceBudgets}\n\n${budgetFaq ? budgetFaq.answer : ''}\n\n*Note: We never issue binding fee quotes without reviewing your site address and brief. Share your postcode and target budget band below, or use the "Convert to Enquiry" action for a tailored RIBA fee proposal within ${config.contact.expectedReplyMinutes} minutes.*`;
  }

  if (lower.includes('planning') || lower.includes('listed') || lower.includes('conservation') || lower.includes('permitted')) {
    const planningFaq =
      content.faqs.find((f) => f.category === 'Planning & Conservation') || content.faqs[0];
    return `${planningFaq.answer}\n\nWe work extensively across **${config.contact.serviceAreas.join(', ')}** (${config.contact.servicePostcodes.join(', ')}). While this overview is indicative and not formal statutory planning advice, our principals can run an immediate postcode constraint check on your property if you share your postcode or submit a project enquiry.`;
  }

  if (lower.includes('timeline') || lower.includes('long') || lower.includes('process') || lower.includes('riba') || lower.includes('stage')) {
    const stages = content.process
      .map((p) => `• **${p.stageNumber} — ${p.title}** (${p.duration}): ${p.clientOutcome}`)
      .join('\n');
    return `Our projects follow a structured ${content.process.length}-stage architectural programme:\n\n${stages}\n\nIf you have a target move-in or start window in mind, let me know your postcode and project type and we can outline a realistic programme for your site.`;
  }

  const matchedProject = content.projects[0];
  return `Thank you for your message regarding **${config.brand.name}** (${config.brand.registrationBadge}).\n\nWe specialise in **${content.services.map((s) => s.title).join(', ')}** across **${config.contact.serviceAreas.slice(0, 5).join(', ')}** (${config.contact.servicePostcodes.slice(0, 6).join(', ')}). For example, our recent work includes *${matchedProject.title}* in ${matchedProject.location} (${matchedProject.quantifiedImpact}).\n\nTo help me guide you—or to prepare a brief for our Principals (${selectedModel})—could you share:\n1. Your **property postcode** (e.g., ${config.contact.servicePostcodes[0]}),\n2. The **type of project** you are planning, and\n3. Your approximate **construction budget band**?`;
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const parsed = ChatRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Invalid chat request payload',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { clientId, model, history, message } = parsed.data;
    const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
    const { config, content } = deployment;
    const systemInstruction = buildPracticeSystemInstruction(config, content);

    const apiKey = process.env.GEMINI_API_KEY;
    const hasValidApiKey =
      typeof apiKey === 'string' &&
      apiKey.trim().length > 5 &&
      apiKey !== 'MY_GEMINI_API_KEY';

    if (hasValidApiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const contents = [
          ...history.map((msg) => ({
            role: msg.role,
            parts: [{ text: msg.text }],
          })),
          {
            role: 'user' as const,
            parts: [{ text: message }],
          },
        ];

        // Primary call with requested model (`gemini-4-argon`, `gemini-3.8-flash`, or `gemini-3.1-flash-lite`)
        try {
          const response = await ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
              temperature: 0.35,
              ...(model === 'gemini-3.8-flash'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM } }
                : model === 'gemini-3.1-flash-lite'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });

          if (response.text) {
            return NextResponse.json({
              ok: true,
              reply: response.text,
              modelUsed: model,
              liveModel: true,
              clientId,
            });
          }
        } catch {
          // If `gemini-4-argon` is called on a key without paid-tier entitlement, fail soft to `gemini-3.8-flash` with HIGH thinking
          if (model === 'gemini-4-argon') {
            const fallbackResponse = await ai.models.generateContent({
              model: 'gemini-3.8-flash',
              contents,
              config: {
                systemInstruction,
                temperature: 0.3,
                thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
              },
            });
            if (fallbackResponse.text) {
              return NextResponse.json({
                ok: true,
                reply: fallbackResponse.text,
                modelUsed: 'gemini-3.8-flash (High-Reasoning Fallback)',
                liveModel: true,
                clientId,
              });
            }
          }
        }
      } catch {
        // Fail soft to grounded practice synthesis below
      }
    }

    const fallbackReply = buildGroundedFallbackReply(message, config, content, model);
    return NextResponse.json({
      ok: true,
      reply: fallbackReply,
      modelUsed: `${model} (Practice Knowledge Base)`,
      liveModel: false,
      clientId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected chat error',
      },
      { status: 500 }
    );
  }
}
