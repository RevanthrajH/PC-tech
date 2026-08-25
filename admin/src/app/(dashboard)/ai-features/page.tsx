'use client';

import React from 'react';
import Link from 'next/link';
import { Bot, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function AIFeaturesRedirectPage() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 text-center space-y-6">
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-indigo-600 flex items-center justify-center mx-auto text-white shadow-glow">
        <Bot className="w-8 h-8 animate-pulse" />
      </div>

      <div>
        <h1 className="text-2xl font-black text-white">AI Executive Business Advisor</h1>
        <p className="text-xs text-slate-300 mt-2 max-w-md mx-auto">
          Predictive simulation models have been replaced by the database-grounded AI Executive Business Advisor, providing real-time store analytics, inventory intelligence, and strategic advice.
        </p>
      </div>

      <div className="pt-4">
        <Link
          href="/ai-advisor"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all"
        >
          <span>Open AI Executive Business Advisor</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
