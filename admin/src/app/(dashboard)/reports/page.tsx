'use client';

import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Download, FileText, CheckCircle2, TrendingUp, Boxes, Users, DollarSign } from 'lucide-react';
import { AdminService } from '@/services/api';
import { exportToCSV, exportToExcel } from '@/lib/exportUtils';
import { formatCurrency } from '@/lib/utils';

export default function ReportsPage() {
  const [reports, setReports] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AdminService.getReports()
      .then((res) => {
        if (res.data.reports) setReports(res.data.reports);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleExportSalesReport = () => {
    if (!reports?.salesReport) return;
    exportToCSV('SalesReport_PCTech', [reports.salesReport]);
  };

  const handleExportInventoryReport = () => {
    if (!reports?.inventoryReport) return;
    exportToCSV('InventoryReport_PCTech', [reports.inventoryReport]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-6 glass-panel rounded-3xl border border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-cyan-400" /> Executive Business Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">Generate and export Sales, Inventory, Product, Customer, and Profitability reports in PDF and Excel formats.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sales Report Card */}
        <div className="p-6 glass-panel-glow rounded-3xl border border-cyan-500/30 text-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" /> Sales & Revenue Report
            </h2>
            <button
              onClick={handleExportSalesReport}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/30 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Total Revenue</span>
              <p className="text-lg font-extrabold text-white">{formatCurrency(reports?.salesReport?.totalRevenue ?? 0)}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Total Orders</span>
              <p className="text-lg font-extrabold text-cyan-400">{reports?.salesReport?.totalOrders ?? 0}</p>
            </div>
          </div>
        </div>

        {/* Inventory Report Card */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 text-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Boxes className="w-5 h-5 text-cyan-400" /> Inventory & Valuation Report
            </h2>
            <button
              onClick={handleExportInventoryReport}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/30 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Total SKUs</span>
              <p className="text-lg font-extrabold text-white">{reports?.inventoryReport?.totalSKUs ?? 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Stock Valuation</span>
              <p className="text-lg font-extrabold text-cyan-400">{formatCurrency(reports?.inventoryReport?.totalStockValue ?? 0)}</p>
            </div>
          </div>
        </div>

        {/* Profit Report Card */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 text-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" /> Profitability & Margin Analysis
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Net Profit</span>
              <p className="text-lg font-extrabold text-slate-400">N/A</p>
              <span className="text-[10px] text-slate-500 block mt-1">Cost data unavailable</span>
            </div>
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Gross Margin %</span>
              <p className="text-lg font-extrabold text-slate-400">N/A</p>
              <span className="text-[10px] text-slate-500 block mt-1">Cost data unavailable</span>
            </div>
          </div>
        </div>

        {/* Customer Report Card */}
        <div className="p-6 glass-panel rounded-3xl border border-white/10 text-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" /> Customer Growth Report
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">Total Registered</span>
              <p className="text-lg font-extrabold text-white">{reports?.customerReport?.totalCustomers ?? 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5">
              <span className="text-slate-400">New This Month</span>
              <p className="text-lg font-extrabold text-blue-400">+{reports?.customerReport?.newThisMonth ?? 0}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
