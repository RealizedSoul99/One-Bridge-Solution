import React, { useRef, useState } from 'react';
import { MessageSquare, Send, UserCheck, X } from 'lucide-react';
import {
  appendAIMessage,
  ensureAIConversation,
  submitLeadToFirestore,
  updateAIConversationMeta,
} from '@/src/lib/firestoreService';
import { generateSafeId } from '@/src/lib/firebase';
import { WHATSAPP_DISPLAY, WHATSAPP_LINK } from '@/src/data/approvedCatalog';
import { LeadDivision } from '@/src/types/domain';

interface ChatMessage {
  id: string;
  sender: 'visitor' | 'assistant';
  text: string;
}

const INITIAL_PROMPTS = [
  'Which services do you offer?',
  'Wedding & Social Events',
  'Corporate Events & Activations',
  'Logistics & Supply Chain',
];

interface AIAssistantWidgetProps {
  onNavigate: (path: string) => void;
}

export const AIAssistantWidget: React.FC<AIAssistantWidgetProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Welcome to One Bridge Solution. Ask me about our five services—Wedding & Social Events, Corporate Events, Digital Marketing & Corporate Printing, Logistics & Supply Chain Solutions, or Human Resource & Workforce Solutions—or let me help book a consultation.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendedDivision, setRecommendedDivision] = useState<string>('Integrated Multi-Division');
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadBooked, setLeadBooked] = useState<string | null>(null);
  const [leadErr, setLeadErr] = useState<string | null>(null);

  const conversationIdRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  const ensureSession = async (division: string) => {
    if (!conversationIdRef.current) {
      conversationIdRef.current = generateSafeId('conv');
    }
    if (!initializedRef.current) {
      initializedRef.current = true;
      try {
        await ensureAIConversation(conversationIdRef.current, division);
      } catch {
        initializedRef.current = false;
      }
    }
    return conversationIdRef.current;
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const visitorMsg: ChatMessage = {
      id: generateSafeId('m'),
      sender: 'visitor',
      text: trimmed,
    };

    const updatedHistory = [...messages, visitorMsg];
    setMessages(updatedHistory);
    setInput('');
    setLoading(true);

    try {
      const convId = await ensureSession(recommendedDivision);
      appendAIMessage(convId, 'visitor', trimmed).catch(() => {});

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: updatedHistory.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      const data = await res.json();
      const replyText =
        typeof data.reply === 'string'
          ? data.reply
          : 'Please share your requirements via our Request Proposal page or WhatsApp +92-314-1132693.';
      const divMatch =
        typeof data.recommendedDivision === 'string'
          ? data.recommendedDivision
          : 'Integrated Multi-Division';

      setRecommendedDivision(divMatch);
      if (data.shouldOfferConsultation || data.suggestEscalation) {
        setShowLeadForm(true);
      }

      const assistantMsg: ChatMessage = {
        id: generateSafeId('m'),
        sender: 'assistant',
        text: replyText,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      appendAIMessage(convId, 'assistant', replyText).catch(() => {});
      updateAIConversationMeta(convId, {
        recommendedDivision: divMatch,
        summary: trimmed.slice(0, 400),
        messageCount: updatedHistory.length + 1,
        leadStatus: data.suggestEscalation ? 'Escalated to Team' : 'Browsing',
      }).catch(() => {});
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: generateSafeId('m'),
          sender: 'assistant',
          text: 'Our advisory desk can assist you directly via the Contact page or WhatsApp Business at +92-314-1132693.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQualifyLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadErr(null);
    try {
      const validDivision: LeadDivision =
        recommendedDivision === 'Corporate Events' ||
        recommendedDivision === 'Business Growth & Brand Solutions' ||
        recommendedDivision === 'Business Operations & Supply Chain Solutions' ||
        recommendedDivision === 'Human Capital & Workforce Solutions' ||
        recommendedDivision === 'Wedding & Social Events'
          ? recommendedDivision
          : 'Integrated Multi-Division';

      const transcriptSummary = messages
        .filter((m) => m.sender === 'visitor')
        .map((m) => m.text)
        .join(' | ')
        .slice(0, 1200);

      const leadId = await submitLeadToFirestore({
        fullName: leadName,
        companyName: 'AI Assistant Visitor',
        email: leadEmail,
        phone: leadPhone,
        city: 'Karachi',
        division: validDivision,
        serviceInterest: 'AI Guided Consultation',
        leadSource: 'AI Assistant',
        requirements: transcriptSummary || 'Requested consultation via website assistant.',
      });

      if (conversationIdRef.current) {
        updateAIConversationMeta(conversationIdRef.current, {
          visitorName: leadName.slice(0, 120),
          visitorEmail: leadEmail.slice(0, 160),
          visitorPhone: leadPhone.slice(0, 32),
          leadStatus: 'Booked Consultation',
        }).catch(() => {});
      }

      setLeadBooked(leadId);
      setShowLeadForm(false);
    } catch (err) {
      setLeadErr(err instanceof Error ? err.message : 'Please check your contact fields.');
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open One Bridge Advisory Assistant"
          className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-[14px] bg-[#080e22]/85 backdrop-blur-md text-white border border-white/20 shadow-xl hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(76,194,255,0.35)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f3d37a] focus-visible:outline-offset-3"
        >
          <MessageSquare className="w-4 h-4 text-[#f3d37a]" />
          <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">Advisory Assistant</span>
        </button>
      ) : (
        <div className="w-[340px] sm:w-[390px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
          <div className="bg-[#081123] text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800">
            <div>
              <div className="font-display text-sm font-semibold">One Bridge Advisory Desk</div>
              <div className="text-[11px] text-slate-300">
                Approved corporate guidance · Karachi, PK
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="w-8 h-8 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 overflow-y-auto flex-1 bg-slate-50/70">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'visitor' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'visitor'
                      ? 'bg-[#081123] text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-xs text-slate-500">Reviewing approved service details...</div>
            )}

            {leadBooked && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Consultation booked (Ref: <span className="font-mono-tabular">{leadBooked}</span>). Our team will follow up shortly.
              </div>
            )}

            {showLeadForm && !leadBooked && (
              <form
                onSubmit={handleQualifyLead}
                className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#081123]">
                  <UserCheck className="w-3.5 h-3.5 text-[#B68D1A]" />
                  <span>Book Consultation / Transfer to Team</span>
                </div>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300"
                />
                <input
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="Work Email *"
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300"
                />
                <input
                  type="tel"
                  required
                  minLength={6}
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="Phone / WhatsApp *"
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300"
                />
                {leadErr && <p className="text-[11px] text-red-600">{leadErr}</p>}
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
                  >
                    Connect With Team
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLeadForm(false)}
                    className="px-2.5 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Later
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {INITIAL_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="p-3 bg-white border-t border-slate-200 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services or consultations..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#081123]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-lg bg-[#D4AF37] text-[#081123] hover:bg-[#E2BE5B] disabled:opacity-50 flex items-center justify-center cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('/request-proposal');
                }}
                className="hover:text-[#081123] font-medium cursor-pointer"
              >
                Request Formal Proposal →
              </button>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#081123] font-medium"
              >
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
