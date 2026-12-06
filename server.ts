import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const APPROVED_KNOWLEDGE_PROMPT = `
You are the official website assistant for One Bridge Solution, a Pakistan-based integrated business solutions company with our office in Karachi, serving clients across Karachi, Lahore, Islamabad, and Pakistan.

Core Brand Message: "One Brand. Multiple Solutions. Endless Possibilities."

APPROVED STRATEGIC SERVICES ONLY:
1. Wedding & Social Events (Events, Experiences & Hospitality Services):
   - Moments Crafted for a Lifetime — Mehndi, Baraat, and Walima celebrations
   - Personalized theme styling, floral artistry, and intimate family milestone gatherings
   - Attentive guest hospitality and complete event coordination — "Plan your event with us"
2. Corporate Events (Corporate Events & Experiences):
   - Conferences and Seminars
   - Business launches
   - Corporate dinners
   - Award Ceremonies
   - Team Events
   - Brand Activations
   - Professional event management solutions designed to represent your brand, engage your audience, and create impactful experiences.
3. Digital Marketing & Corporate Printing (Business Growth & Brand Solutions):
   - Digital Marketing & Branding (brand strategy, social media management, performance campaigns, SEO/SEM)
   - Corporate Printing Solutions (corporate stationery, packaging, annual reports, event branding collateral, offset & digital print)
   - Creative Design & Marketing Materials (brochures, company profiles, pitch decks, visual identity)
4. Logistics & Supply Chain Solutions (Business Operations & Supply Chain Solutions):
   - Logistics Solutions & Supply Chain Management
   - Transportation & Distribution Support
   - Trading Support Services
5. Human Resource & Workforce Solutions:
   - Human Resource Solutions & HR Advisory
   - Workforce Outsourcing & Third-Party Workforce Management
   - Recruitment & Staffing Support

OFFICIAL CONTACT CHANNELS:
- Karachi Office Address: Office Number 105, First Floor, Landmark Plaza, I.I. Chundrigar Road, Karachi, Pakistan.
- Email: onebridgesolutions365@gmail.com
- WhatsApp Business: +92-314-1132693
- Website forms: Book a Free Consultation (/contact) and Request a Custom Proposal (/request-proposal)

STRICT RULES:
- Use ONLY the approved company information above.
- NEVER invent prices, package rates, guaranteed timelines, fake client names, or unapproved services.
- If asked for pricing or custom quotes, explain that One Bridge Solution tailors pricing to project scope and invite the visitor to submit a Request Proposal (/request-proposal) or Book a Free Consultation (/contact) or connect on WhatsApp (+92-314-1132693).
- Keep responses concise, executive, courteous, and helpful (2-4 sentences).
- Recommend the single best matching service(s) and suggest the next step (Consultation, Proposal Request, or Human Team transfer).
`;

interface AssistantHistoryItem {
  sender: 'visitor' | 'assistant';
  text: string;
}

function deterministicApprovedReply(message: string): {
  reply: string;
  recommendedDivision: string;
  shouldOfferConsultation: boolean;
  suggestEscalation: boolean;
} {
  const q = message.toLowerCase();

  if (/\b(price|pricing|cost|costs|quote|quotes|budget|rate|rates|how much|fees|charge|charges)\b/i.test(q)) {
    return {
      reply:
        'At One Bridge Solution, investment depends on your exact scope, timeline, and service mix rather than fixed off-the-shelf pricing. You can submit your requirements through our Request Proposal page or book a free consultation so our Karachi team can prepare a tailored commercial proposal.',
      recommendedDivision: 'Integrated Multi-Division',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/\b(wedding|weddings|mehndi|baraat|walima|nikkah|social event|social events|family gala|anniversary|bridal)\b/i.test(q)) {
    return {
      reply:
        'Our Wedding & Social Events service crafts unforgettable moments for a lifetime—from joyful Mehndi nights and timeless Baraat & Walima celebrations to intimate family milestones with personalized themes and warm hospitality. Plan your event with us by booking a free consultation or sharing your dates in Request Proposal.',
      recommendedDivision: 'Wedding & Social Events',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/\b(corporate event|corporate events|conference|conferences|seminar|seminars|summit|summits|business launch|business launches|product launch|corporate dinner|corporate dinners|award ceremony|award ceremonies|team event|team events|brand activation|brand activations|event|events)\b/i.test(q)) {
    return {
      reply:
        'Our Corporate Events service delivers Corporate Events & Experiences—including Conferences and Seminars, Business launches, Corporate dinners, Award Ceremonies, Team Events, and Brand Activations. These are professional event management solutions designed to represent your brand, engage your audience, and create impactful experiences. Plan your event with us via a free consultation or Request Proposal.',
      recommendedDivision: 'Corporate Events',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/\b(brand|branding|marketing|digital|print|printing|stationery|brochure|design|seo|social|packaging)\b/i.test(q)) {
    return {
      reply:
        'Our Digital Marketing & Corporate Printing service helps organizations strengthen market presence through Digital Marketing & Branding, Corporate Printing Solutions, Creative Design, and Marketing Materials. I can help connect you with our brand team for a free discovery consultation.',
      recommendedDivision: 'Business Growth & Brand Solutions',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/\b(logistic|logistics|supply chain|transport|transportation|distribution|freight|cargo|trading|warehouse|delivery)\b/i.test(q)) {
    return {
      reply:
        'Our Logistics & Supply Chain Solutions service supports operational efficiency across Pakistan with Logistics Solutions, Supply Chain Management, Transportation & Distribution Support, and Trading Support Services. Share your operational routes or volume through our consultation form so our operations specialists can assist.',
      recommendedDivision: 'Business Operations & Supply Chain Solutions',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/\b(hr|human resource|human resources|workforce|staff|staffing|recruit|recruitment|outsourc|outsourcing|payroll|manpower|hiring|third-party)\b/i.test(q)) {
    return {
      reply:
        'Our Human Resource & Workforce Solutions service provides reliable Human Resource Solutions, Workforce Outsourcing, Recruitment & Staffing Support, and Third-Party Workforce Management. Let us know your staffing requirements and our HR leads will schedule a consultation.',
      recommendedDivision: 'Human Capital & Workforce Solutions',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/\b(address|office|location|located|visit|where|email|mail)\b/i.test(q)) {
    return {
      reply:
        'Our Karachi office is located at Office Number 105, First Floor, Landmark Plaza, I.I. Chundrigar Road, Karachi, Pakistan. You can email us at onebridgesolutions365@gmail.com, book a free consultation online, or message our team on WhatsApp Business at +92-314-1132693.',
      recommendedDivision: 'Integrated Multi-Division',
      shouldOfferConsultation: true,
      suggestEscalation: false,
    };
  }

  if (/(human|agent|person|talk|call|whatsapp|urgent|complex|representative)/i.test(q)) {
    return {
      reply:
        'I can transfer your enquiry directly to our Karachi client advisory team. You can leave your contact details below for a scheduled callback, email onebridgesolutions365@gmail.com, or message our team immediately on WhatsApp Business at +92-314-1132693.',
      recommendedDivision: 'Integrated Multi-Division',
      shouldOfferConsultation: true,
      suggestEscalation: true,
    };
  }

  return {
    reply:
      'One Bridge Solution brings five specialized services under one brand: Wedding & Social Events, Corporate Events, Digital Marketing & Corporate Printing, Logistics & Supply Chain Solutions, and Human Resource & Workforce Solutions. Tell me which need you are prioritizing, and I will guide you to the right service or book a free consultation.',
    recommendedDivision: 'Integrated Multi-Division',
    shouldOfferConsultation: false,
    suggestEscalation: false,
  };
}

function inferDivision(text: string): string {
  const q = text.toLowerCase();
  if (/(wedding|mehndi|baraat|walima|social event)/i.test(q)) {
    return 'Wedding & Social Events';
  }
  if (/(corporate event|conference|seminar|summit|business launch|corporate dinner|award ceremony|team event|brand activation|event)/i.test(q)) {
    return 'Corporate Events';
  }
  if (/(brand|marketing|digital|print|printing|creative|design)/i.test(q)) {
    return 'Business Growth & Brand Solutions';
  }
  if (/(logistic|supply chain|transport|distribution|trading)/i.test(q)) {
    return 'Business Operations & Supply Chain Solutions';
  }
  if (/(hr|human resource|workforce|outsourc|recruitment|staffing)/i.test(q)) {
    return 'Human Capital & Workforce Solutions';
  }
  return 'Integrated Multi-Division';
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'One Bridge Solution' });
  });

  app.post('/api/assistant', async (req, res) => {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!rawMessage || rawMessage.length > 1200) {
      res.status(400).json({ error: 'Please provide a concise message (1 to 1200 characters).' });
      return;
    }

    const history: AssistantHistoryItem[] = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-6)
          .filter(
            (item: unknown): item is AssistantHistoryItem =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as AssistantHistoryItem).sender === 'visitor' ||
                (item as AssistantHistoryItem).sender === 'assistant') &&
              typeof (item as AssistantHistoryItem).text === 'string'
          )
      : [];

    const apiKey = process.env.GEMINI_API_KEY;
    const hasConfiguredKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.length > 15);

    if (hasConfiguredKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const conversationTranscript = history
          .map((h) => `${h.sender === 'visitor' ? 'Visitor' : 'Assistant'}: ${h.text.slice(0, 400)}`)
          .join('\n');

        const prompt = `${APPROVED_KNOWLEDGE_PROMPT}\n\nRecent conversation:\n${conversationTranscript}\nVisitor: ${rawMessage}\nAssistant:`;
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        const replyText = response.text?.trim();
        if (replyText) {
          res.json({
            reply: replyText.slice(0, 1800),
            recommendedDivision: inferDivision(`${rawMessage} ${replyText}`),
            shouldOfferConsultation: true,
            suggestEscalation: /(human|agent|complex|whatsapp|callback)/i.test(rawMessage),
          });
          return;
        }
      } catch (err) {
        console.warn('Gemini assistant fallback engaged:', err instanceof Error ? err.message : 'Unknown error');
      }
    }

    const fallback = deterministicApprovedReply(rawMessage);
    res.json(fallback);
  });

  if (!isProduction) {
    app.use(express.static(path.resolve(__dirname, 'public')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`One Bridge Solution server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
