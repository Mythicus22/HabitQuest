import React, { useState } from 'react';
import { Camera, ExternalLink, MessageCircle, ScrollText, X } from 'lucide-react';

const terms = [
  'Pixel Quest is a self-improvement RPG. Your quests, rewards, guild messages, and profile details should be used to support healthy personal routines.',
  'You are responsible for the goals, rewards, and content you create. Keep guild spaces respectful, lawful, and free of harmful or abusive material.',
  'Rewards in the Bazaar are motivational tools, not financial assets. Gold, XP, levels, and inventory items have no cash value.',
  'Deployment operators should configure secure environment variables, CORS origins, JWT secrets, and database backups before making the realm public.',
];

const SiteFooter = () => {
  const [showTerms, setShowTerms] = useState(false);

  return (
    <>
      <footer className="bg-inverse-surface text-inverse-on-surface border-t-4 border-primary/70">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h4 className="font-headline font-black text-primary-fixed uppercase text-xl tracking-tight">Pixel Quest</h4>
            <p className="font-pixel text-[8px] mt-2 uppercase tracking-widest">© 2026 Pixel Quest. Built for real-life leveling.</p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              className="footer-social"
              aria-label="Pixel Quest Discord"
            >
              <MessageCircle size={18} />
              <span>Discord</span>
              <ExternalLink size={12} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="footer-social"
              aria-label="Pixel Quest Instagram"
            >
              <Camera size={18} />
              <span>Instagram</span>
              <ExternalLink size={12} />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setShowTerms(true)}
            className="footer-terms-button"
          >
            <ScrollText size={18} />
            <span>Terms & Conditions</span>
          </button>
        </div>
      </footer>

      {showTerms && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="scroll-dialog relative max-w-2xl w-full animate-[scrollUnfurl_0.35s_ease-out]">
            <button
              type="button"
              onClick={() => setShowTerms(false)}
              className="absolute right-6 top-6 w-10 h-10 flex items-center justify-center text-[#4c3519] hover:text-error transition-colors"
              aria-label="Close terms"
            >
              <X size={24} />
            </button>
            <div className="scroll-cap -top-4" />
            <div className="scroll-cap -bottom-4" />
            <div className="relative z-10 max-h-[70vh] overflow-y-auto px-8 py-12 custom-scrollbar">
              <div className="flex items-center gap-3 mb-6 text-[#4c3519]">
                <ScrollText size={28} />
                <h3 className="font-headline font-black text-3xl uppercase tracking-tight">Terms & Conditions</h3>
              </div>
              <div className="space-y-4 text-[#4c3519] font-body leading-7">
                {terms.map((item, index) => (
                  <p key={item}>
                    <span className="font-headline font-black uppercase mr-2">Article {index + 1}.</span>
                    {item}
                  </p>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                className="mt-8 bg-[#6f4a1f] text-white font-headline font-black uppercase px-6 py-3 hover:bg-[#4c3519] transition-colors"
              >
                I Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SiteFooter;
