'use client';

import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  UserCheck,
  Phone,
  MessageSquare,
  Sparkles,
  Calendar,
  DollarSign,
  Layers,
  ArrowUpRight,
  Send,
  AlertCircle,
  FileText,
  User,
  ShoppingBag,
  ExternalLink,
  ChevronRight,
  X
} from 'lucide-react';
import { AdminService } from '@/services/api';
import { formatCurrency } from '@/lib/utils';
import { ConsultationRequest, ConsultationStatus } from '@/types/admin';

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [selectedConsultation, setSelectedConsultation] = useState<ConsultationRequest | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);

  // Edit / Action form states
  const [editStatus, setEditStatus] = useState<ConsultationStatus>('NEW');
  const [editInternalNotes, setEditInternalNotes] = useState('');
  const [editSalesNotes, setEditSalesNotes] = useState('');
  const [editRecommendedBuild, setEditRecommendedBuild] = useState('');
  const [editFinalQuote, setEditFinalQuote] = useState<number | ''>('');
  const [editFollowUpDate, setEditFollowUpDate] = useState('');

  const fetchConsultations = async () => {
    setIsLoading(true);
    try {
      const res = await AdminService.getConsultations({
        status: statusFilter,
        search
      });
      if (res.data?.consultations) {
        setConsultations(res.data.consultations);
      }
    } catch (err) {
      console.error('Failed to load consultations', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultations();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchConsultations();
  };

  const handleOpenDetail = (consultation: ConsultationRequest) => {
    setSelectedConsultation(consultation);
    setEditStatus(consultation.status);
    setEditInternalNotes(consultation.internalNotes || '');
    setEditSalesNotes(consultation.salesNotes || '');
    setEditRecommendedBuild(consultation.recommendedBuild || '');
    setEditFinalQuote(consultation.finalQuote || '');
    setEditFollowUpDate(consultation.followUpDate ? consultation.followUpDate.split('T')[0] : '');
    setUpdateMessage(null);
  };

  const handleSaveConsultation = async () => {
    if (!selectedConsultation) return;
    setIsUpdating(true);
    try {
      const res = await AdminService.updateConsultation(selectedConsultation.id, {
        status: editStatus,
        internalNotes: editInternalNotes,
        salesNotes: editSalesNotes,
        recommendedBuild: editRecommendedBuild,
        finalQuote: editFinalQuote ? Number(editFinalQuote) : null,
        followUpDate: editFollowUpDate ? new Date(editFollowUpDate).toISOString() : null
      });

      setUpdateMessage('Consultation notes & status updated successfully!');
      // Update local state
      setConsultations(prev => prev.map(c => c.id === selectedConsultation.id ? res.data.consultation : c));
      setSelectedConsultation(res.data.consultation);
      setTimeout(() => setUpdateMessage(null), 3000);
    } catch (err) {
      alert('Failed to update consultation.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConvertToOrder = async () => {
    if (!selectedConsultation) return;
    if (!confirm(`Convert consultation for ${selectedConsultation.name} into an official paid order?`)) return;

    setIsUpdating(true);
    try {
      const res = await AdminService.convertConsultationToOrder(selectedConsultation.id, {
        totalAmount: editFinalQuote || selectedConsultation.requirement?.budget || 50000,
        notes: `Converted from Sales Consultation #${selectedConsultation.id}`
      });

      alert(`Success! Order #${res.data.orderId} created.`);
      fetchConsultations();
      setSelectedConsultation(null);
    } catch (err: any) {
      alert(`Failed to convert order: ${err.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status: ConsultationStatus) => {
    switch (status) {
      case 'NEW':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 animate-pulse">NEW INQUIRY</span>;
      case 'CONTACTED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-300 border border-blue-500/40">CONTACTED</span>;
      case 'CALL_SCHEDULED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">CALL SCHEDULED</span>;
      case 'CALL_COMPLETED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">CALL COMPLETED</span>;
      case 'FOLLOW_UP_REQUIRED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/40">FOLLOW UP</span>;
      case 'CONVERTED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">CONVERTED</span>;
      case 'NOT_INTERESTED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-500/20 text-slate-300 border border-slate-500/40">NOT INTERESTED</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40">CANCELLED</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-white/10 text-white">{status}</span>;
    }
  };

  // Metrics summary
  const newCount = consultations.filter(c => c.status === 'NEW').length;
  const inProgressCount = consultations.filter(c => ['CONTACTED', 'CALL_SCHEDULED', 'FOLLOW_UP_REQUIRED'].includes(c.status)).length;
  const convertedCount = consultations.filter(c => c.status === 'CONVERTED').length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              SALES DESK
            </span>
            <span className="text-xs text-slate-400">Live Customer Consultation Pipeline</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2 mt-1">
            <PhoneCall className="w-6 h-6 text-cyan-400" /> PC Consultations & Call Requests
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Review detailed customer requirements, schedule consultation calls, provide custom quotes, and convert leads.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchConsultations}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-all flex items-center gap-1.5"
          >
            Refresh Data
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 glass-panel rounded-2xl border border-white/10">
          <span className="text-xs text-slate-400 font-bold block mb-1 uppercase">Total Consultations</span>
          <span className="text-2xl font-extrabold text-white">{consultations.length}</span>
          <span className="text-[10px] text-slate-400 block mt-1">All captured inquiry records</span>
        </div>

        <div className="p-5 glass-panel rounded-2xl border border-cyan-500/30 bg-cyan-950/20">
          <span className="text-xs text-cyan-400 font-bold block mb-1 uppercase">New Inquiries</span>
          <span className="text-2xl font-extrabold text-cyan-300">{newCount}</span>
          <span className="text-[10px] text-cyan-400/80 block mt-1">Awaiting specialist initial call</span>
        </div>

        <div className="p-5 glass-panel rounded-2xl border border-amber-500/30 bg-amber-950/20">
          <span className="text-xs text-amber-400 font-bold block mb-1 uppercase">Calls In-Progress</span>
          <span className="text-2xl font-extrabold text-amber-300">{inProgressCount}</span>
          <span className="text-[10px] text-amber-400/80 block mt-1">Scheduled or awaiting follow-up</span>
        </div>

        <div className="p-5 glass-panel rounded-2xl border border-emerald-500/30 bg-emerald-950/20">
          <span className="text-xs text-emerald-400 font-bold block mb-1 uppercase">Converted Orders</span>
          <span className="text-2xl font-extrabold text-emerald-300">{convertedCount}</span>
          <span className="text-[10px] text-emerald-400/80 block mt-1">
            {consultations.length > 0 ? `${Math.round((convertedCount / consultations.length) * 100)}% conversion rate` : '0%'}
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="p-4 glass-panel rounded-2xl border border-white/10 space-y-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {[
            { id: 'ALL', label: 'All Consultations' },
            { id: 'NEW', label: 'New Inquiries' },
            { id: 'CONTACTED', label: 'Contacted' },
            { id: 'CALL_SCHEDULED', label: 'Scheduled' },
            { id: 'CALL_COMPLETED', label: 'Completed' },
            { id: 'FOLLOW_UP_REQUIRED', label: 'Follow Up' },
            { id: 'CONVERTED', label: 'Converted' },
            { id: 'NOT_INTERESTED', label: 'Not Interested' },
            { id: 'CANCELLED', label: 'Cancelled' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-glow-cyan'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search consultation requests by customer name, phone, or email..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input text-white focus:outline-none"
          />
        </form>
      </div>

      {/* Consultations Table */}
      <div className="glass-panel rounded-3xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-white/5 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-white/10">
              <tr>
                <th className="p-4">Customer Details</th>
                <th className="p-4">PC Purpose</th>
                <th className="p-4">Target Budget</th>
                <th className="p-4">Purchase Urgency</th>
                <th className="p-4">Call Preference</th>
                <th className="p-4">Status</th>
                <th className="p-4">Created Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">Loading consultation pipeline...</td>
                </tr>
              ) : consultations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">No consultation requests found matching criteria.</td>
                </tr>
              ) : (
                consultations.map((item) => {
                  const req = item.requirement;

                  return (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center font-bold text-white shadow-glow">
                            {item.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-white text-xs">{item.name}</p>
                            <p className="text-[11px] text-cyan-400 font-mono">{item.phone}</p>
                            <p className="text-[10px] text-slate-400">{item.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-white">{req?.purpose || 'Custom Consultation'}</span>
                        {req?.workload && (
                          <span className="block text-[10px] text-slate-400 mt-0.5">Workload: {req.workload}</span>
                        )}
                      </td>
                      <td className="p-4 font-mono font-bold text-cyan-300">
                        {req?.budget ? formatCurrency(req.budget) : 'N/A'}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-200">
                          {req?.purchaseTimeframe?.replace('_', ' ') || 'THIS WEEK'}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          {item.callPreference}
                        </span>
                      </td>
                      <td className="p-4">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="p-4 text-[11px] text-slate-400 font-mono">
                        {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleOpenDetail(item)}
                          className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1 ml-auto"
                        >
                          <span>Review</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Requirement & Call Action Detail Drawer Modal (Part 20) */}
      {selectedConsultation && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-fadeIn">
          <div className="w-full max-w-2xl h-full sm:h-[94vh] glass-panel-glow rounded-none sm:rounded-3xl border border-cyan-500/30 bg-[#090d16]/95 flex flex-col overflow-hidden text-white shadow-2xl">
            
            {/* Drawer Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 uppercase">
                  Consultation Dossier #{selectedConsultation.id.slice(0, 8)}
                </span>
                <h2 className="text-lg font-extrabold text-white mt-1 flex items-center gap-2">
                  <User className="w-5 h-5 text-cyan-400" />
                  {selectedConsultation.name}
                </h2>
              </div>
              <button
                onClick={() => setSelectedConsultation(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              
              {/* Quick Communication Actions */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{selectedConsultation.phone}</p>
                    <p className="text-[10px] text-slate-400">{selectedConsultation.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${selectedConsultation.phone}`}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-glow"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Customer
                  </a>
                  <a
                    href={`https://wa.me/${selectedConsultation.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(selectedConsultation.name)},%20this%20is%20PC%20Tech%20Specialist%20following%20up%20on%20your%20PC%20consultation%20request.`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-glow"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>

              {/* Requirement Matrix Breakdown (Part 20) */}
              <div className="p-5 rounded-2xl glass-panel border border-white/10 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" /> Comprehensive Customer Requirements
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Primary Purpose</span>
                    <span className="font-bold text-white">{selectedConsultation.requirement?.purpose || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">PC Budget</span>
                    <span className="font-bold text-cyan-300 font-mono">
                      {selectedConsultation.requirement?.budget ? formatCurrency(selectedConsultation.requirement.budget) : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Resolution</span>
                    <span className="font-bold text-white">{selectedConsultation.requirement?.resolution || '1080p'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Performance Level</span>
                    <span className="font-bold text-white">{selectedConsultation.requirement?.performanceLevel || 'Standard'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Streaming / Rec</span>
                    <span className="font-bold text-white">{selectedConsultation.requirement?.streamingRequirement || 'No'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">RAM Requirement</span>
                    <span className="font-bold text-white">{selectedConsultation.requirement?.ramRequirement || '16GB'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Storage Requirement</span>
                    <span className="font-bold text-white">{selectedConsultation.requirement?.storageRequirement || '1TB SSD'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">CPU / GPU Preference</span>
                    <span className="font-bold text-white">
                      {selectedConsultation.requirement?.cpuPreference || 'No Pref'} / {selectedConsultation.requirement?.gpuPreference || 'No Pref'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Purchase Urgency</span>
                    <span className="font-bold text-amber-300">
                      {selectedConsultation.requirement?.purchaseTimeframe?.replace('_', ' ') || 'THIS WEEK'}
                    </span>
                  </div>
                </div>

                {/* Target Games or Software */}
                {Array.isArray(selectedConsultation.requirement?.targetGames) && selectedConsultation.requirement.targetGames.length > 0 && (
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1.5">Selected Games</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedConsultation.requirement.targetGames.map((game, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold border border-cyan-500/20">
                          🎮 {game}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(selectedConsultation.requirement?.targetSoftware) && selectedConsultation.requirement.targetSoftware.length > 0 && (
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1.5">Selected Software</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedConsultation.requirement.targetSoftware.map((soft, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-300 text-[11px] font-semibold border border-purple-500/20">
                          ⚙️ {soft}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Customer Notes */}
                {selectedConsultation.customerNotes && (
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Customer Remarks:</span>
                    <p className="text-slate-200 italic">"{selectedConsultation.customerNotes}"</p>
                  </div>
                )}
              </div>

              {/* Consultation Lifecycle Status & Sales Management */}
              <div className="p-5 rounded-2xl glass-panel border border-cyan-500/30 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-cyan-400" /> Sales Representative Action Controls
                </h3>

                {updateMessage && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> {updateMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Status Dropdown */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Call / Lead Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ConsultationStatus)}
                      className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
                    >
                      <option value="NEW" className="bg-slate-900">NEW INQUIRY</option>
                      <option value="CONTACTED" className="bg-slate-900">CONTACTED</option>
                      <option value="CALL_SCHEDULED" className="bg-slate-900">CALL SCHEDULED</option>
                      <option value="CALL_COMPLETED" className="bg-slate-900">CALL COMPLETED</option>
                      <option value="FOLLOW_UP_REQUIRED" className="bg-slate-900">FOLLOW UP REQUIRED</option>
                      <option value="CONVERTED" className="bg-slate-900">CONVERTED (WON)</option>
                      <option value="NOT_INTERESTED" className="bg-slate-900">NOT INTERESTED</option>
                      <option value="CANCELLED" className="bg-slate-900">CANCELLED</option>
                    </select>
                  </div>

                  {/* Follow Up Date */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Follow-Up Date</label>
                    <input
                      type="date"
                      value={editFollowUpDate}
                      onChange={(e) => setEditFollowUpDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Final Quote & Recommended Build */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Recommended Build Specification</label>
                    <input
                      type="text"
                      value={editRecommendedBuild}
                      onChange={(e) => setEditRecommendedBuild(e.target.value)}
                      placeholder="e.g. PC Tech Gaming Pro (RTX 4070 Super)"
                      className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Final Agreed Quote (₹)</label>
                    <input
                      type="number"
                      value={editFinalQuote}
                      onChange={(e) => setEditFinalQuote(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 89999"
                      className="w-full px-3 py-2 text-xs rounded-xl glass-input text-white font-mono focus:outline-none"
                    />
                  </div>
                </div>

                {/* Internal Notes */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Internal Sales & Call Notes (Confidential)</label>
                  <textarea
                    rows={3}
                    value={editInternalNotes}
                    onChange={(e) => setEditInternalNotes(e.target.value)}
                    placeholder="Customer prefers black cabinet with RGB lighting. Agreed to 32GB RAM upgrade. Ready for dispatch on Thursday..."
                    className="w-full p-3 text-xs rounded-xl glass-input text-white focus:outline-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={handleSaveConsultation}
                    disabled={isUpdating}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-cyan transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" /> Save Changes
                  </button>

                  <button
                    onClick={handleConvertToOrder}
                    disabled={isUpdating}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-glow hover:shadow-glow-emerald transition-all flex items-center gap-1.5 disabled:opacity-50 ml-auto"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Convert to Official Order
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
