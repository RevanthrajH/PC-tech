import React, { useState } from 'react';
import { PhoneCall, X, Send, CheckCircle2, MessageSquare, Phone, Clock, User, Mail } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function ExpertCallModal({ isOpen, onClose, build, requirements }) {
  const { user } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [preferredContactTime, setPreferredContactTime] = useState('Morning (10 AM – 1 PM)');
  const [callPreference, setCallPreference] = useState('CALL');
  const [customerNotes, setCustomerNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone || !email) {
      setErrorMessage('Please provide your name, phone number, and email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        requirementId: requirements?.id || null,
        selectedBuildId: build?.id || build?.buildName || null,
        name,
        phone,
        email,
        preferredContactTime,
        callPreference,
        customerNotes
      };

      await axios.post('/api/consultation/request-call', payload);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 3000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to submit consultation request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg glass-panel-glow rounded-3xl border border-cyan-500/40 bg-[#090d16]/95 p-6 text-white relative shadow-2xl overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto animate-bounce shadow-glow">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Consultation Scheduled!</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              Our hardware architects have received your requirements and selected build details. We will contact you via <strong className="text-cyan-400">{callPreference}</strong> during <strong className="text-cyan-400">{preferredContactTime}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold uppercase mb-2">
                <PhoneCall className="w-3 h-3 text-cyan-400" />
                <span>Talk to a PC Expert</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">Request Consultation Call</h2>
              <p className="text-xs text-slate-400 mt-1">
                Your questionnaire answers & selected build have been pre-filled automatically.
              </p>
            </div>

            {/* Selected Context Summary */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1">
              <div className="flex justify-between items-center font-bold">
                <span className="text-slate-400">Selected Build:</span>
                <span className="text-cyan-300">{build?.buildName || build?.name || 'Custom Consultation Build'}</span>
              </div>
              <div className="flex justify-between items-center font-bold">
                <span className="text-slate-400">Target Budget:</span>
                <span className="text-white font-mono">{build?.formattedPrice || (requirements?.budget ? `₹${Number(requirements.budget).toLocaleString('en-IN')}` : '₹75,000')}</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">Primary Purpose:</span>
                <span className="text-slate-200">{requirements?.purpose || 'Gaming & Streaming'}</span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold">
                {errorMessage}
              </div>
            )}

            {/* Contact Inputs */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Your Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Revanth"
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Phone Number (required)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="revanth@example.com"
                      className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Call Preference */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Preferred Consultation Channel</label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: 'CALL', label: 'Call Me', icon: Phone },
                    { id: 'WHATSAPP', label: 'WhatsApp Me', icon: MessageSquare },
                    { id: 'PHONE_CONSULTATION', label: 'Detailed Call', icon: PhoneCall }
                  ].map(opt => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setCallPreference(opt.id)}
                      className={`p-2.5 rounded-xl border text-center font-bold flex flex-col items-center gap-1 transition-all ${
                        callPreference === opt.id
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-glow-cyan'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <opt.icon className="w-4 h-4" />
                      <span className="text-[11px]">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Time */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Preferred Contact Time</label>
                <select
                  value={preferredContactTime}
                  onChange={(e) => setPreferredContactTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
                >
                  <option value="Morning (10 AM – 1 PM)" className="bg-slate-900">Morning (10 AM – 1 PM)</option>
                  <option value="Afternoon (1 PM – 5 PM)" className="bg-slate-900">Afternoon (1 PM – 5 PM)</option>
                  <option value="Evening (5 PM – 8 PM)" className="bg-slate-900">Evening (5 PM – 8 PM)</option>
                  <option value="As soon as possible" className="bg-slate-900">As soon as possible</option>
                </select>
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Additional Notes or Custom Requests (Optional)</label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Need special RGB theme, dual monitor mount guidance, or specific brand request..."
                  className="w-full p-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 hover:from-blue-500 hover:to-cyan-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow hover:shadow-glow-cyan transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Scheduling Consultation...' : 'Request Consultation Call'}</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
