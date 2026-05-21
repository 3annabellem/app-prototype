import React, { useState } from 'react';
import { UserSetup, SymptomLogEntry, DEFAULT_QUESTIONS } from '../types';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Markdown from 'react-markdown';
import { Sparkles, Calendar, Clock, Activity, CloudSun, Utensils, Download, RefreshCw, FileText, CheckCircle, Info } from 'lucide-react';

interface ReportProps {
  setup: UserSetup;
  entries: SymptomLogEntry[];
}

export default function Report({ setup, entries }: ReportProps) {
  const [timeSpan, setTimeSpan] = useState<number>(30); // 7, 14, 30 days
  const [aiReport, setAiReport] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorHeader, setErrorHeader] = useState<string>('');

  // 1. Filter entries within the selected time span
  const getFilteredEntries = () => {
    const now = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - timeSpan);

    return [...entries]
      .filter((entry) => {
        const entryDate = new Date(entry.date + 'T00:00:00');
        return entryDate >= cutoffDate && entryDate <= now;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  };

  const filteredEntries = getFilteredEntries();

  // 2. Average calculations
  const calculateAverage = (key: string) => {
    if (filteredEntries.length === 0) return 0;
    let sum = 0;
    let count = 0;
    filteredEntries.forEach((entry) => {
      const val = entry.ratings[key];
      if (val !== undefined && typeof val === 'number') {
        sum += val;
        count++;
      }
    });
    return count > 0 ? parseFloat((sum / count).toFixed(1)) : 0;
  };

  // Safe question values
  const avgPain = calculateAverage('pain');
  const avgFatigue = calculateAverage('fatigue');
  const avgSleep = calculateAverage('sleepQuality');
  const avgMood = calculateAverage('mood');

  // Format data structure for Recharts
  const chartData = filteredEntries.map((e) => {
    const formattedDate = new Date(e.date + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

    return {
      dateStr: formattedDate,
      pain: e.ratings.pain !== undefined ? Number(e.ratings.pain) : null,
      fatigue: e.ratings.fatigue !== undefined ? Number(e.ratings.fatigue) : null,
      sleep: e.ratings.sleepQuality !== undefined ? Number(e.ratings.sleepQuality) : null,
      mood: e.ratings.mood !== undefined ? Number(e.ratings.mood) : null,
    };
  });

  // Calculate percentage of positive matches for custom questions
  const customQuestionsStats = (setup.customQuestions || []).map(q => {
    let yesCount = 0;
    let totalLogs = 0;
    filteredEntries.forEach(entry => {
      if (entry.ratings[q.id] === true) {
        yesCount++;
      }
      if (entry.ratings[q.id] !== undefined) {
        totalLogs++;
      }
    });
    const percentage = totalLogs > 0 ? Math.round((yesCount / totalLogs) * 100) : 0;
    return {
      id: q.id,
      label: q.label,
      percentage,
      yesCount,
      totalLogs
    };
  });

  // Food log highlights
  const foodLogs = filteredEntries.filter(e => !!e.foodDiary);

  // Print friendly PDF trigger
  const handlePrintPDF = () => {
    window.print();
  };

  // Generate Gemini backend analysis report
  const triggerAiReportGeneration = async () => {
    setLoading(true);
    setErrorHeader('');
    setAiReport('');

    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: setup.name,
          timeSpan: timeSpan,
          logs: filteredEntries,
          questionsConfig: DEFAULT_QUESTIONS.reduce((acc, q) => {
            acc[q.id] = q;
            return acc;
          }, {} as Record<string, any>)
        })
      });

      if (!res.ok) {
        throw new Error('Trouble contacting the Baymini analysis system.');
      }

      const data = await res.json();
      setAiReport(data.report || 'Could not compile. Add more detailed notes to check-ins.');
    } catch (err: any) {
      console.error(err);
      setErrorHeader(err.message || 'An error occurred during synthesis connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-fadeIn text-charcoal-deep printable-report">
      
      {/* Top Controls - Kept screen-only */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cotton-rose/10 pb-6 print:hidden">
        <div>
          <h1 className="text-2xl font-bold font-sans">Symptom Pacing & Trends Report</h1>
          <p className="text-xs text-slate-muted mt-0.5 font-sans">
            Review symptoms tracking data, custom question counts, food trigger tables, and export a clean print list.
          </p>
        </div>

        {/* Filter buttons & Print */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-[#FAF4F5] p-1 rounded-xl">
            {[7, 14, 30].map((days) => (
              <button
                id={`report_span_${days}`}
                key={days}
                onClick={() => {
                  setTimeSpan(days);
                  setAiReport('');
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  timeSpan === days 
                    ? 'bg-white text-charcoal-deep shadow-2xs' 
                    : 'text-slate-muted hover:text-charcoal-deep'
                }`}
              >
                Last {days} Days
              </button>
            ))}
          </div>

          <button
            id="print_pdf_btn"
            onClick={handlePrintPDF}
            className="py-2 px-4 bg-white border border-cotton-rose hover:bg-[#FAF4F5] text-charcoal-deep text-xs font-bold rounded-xl transition-all flex items-center space-x-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Generate PDF / Print</span>
          </button>
        </div>
      </div>

      {/* PDF Header Block - Visible only when printing */}
      <div className="hidden print:block space-y-3 pb-6 border-b-2 border-charcoal-deep">
        <h1 className="text-3xl font-extrabold font-sans uppercase tracking-tight">Baymini Clinical Export</h1>
        <p className="text-sm text-slate-muted">
          Patient: <strong>{setup.name}</strong> &middot; Diagnostic Timespan: <strong>Last {timeSpan} Days</strong> &middot; Compiled Log Count: <strong>{filteredEntries.length} entries</strong>
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="py-12 text-center max-w-md mx-auto space-y-3">
          <Info className="w-8 h-8 text-slate-muted mx-auto" />
          <h3 className="text-sm font-bold text-charcoal-deep">Waiting for Daily Log Data</h3>
          <p className="text-xs text-slate-muted leading-relaxed">
            Please log a new entry in your journal under the daily page tab to trigger graphs, reports, and custom patterns mappings.
          </p>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-muted bg-white/50 border border-cotton-rose/10 rounded-2xl max-w-md mx-auto">
          No records captured for the requested {timeSpan}-day period. Please select "Last 30 Days" or add a new entry to establish a baseline.
        </div>
      ) : (
        /* POPULATED REPORT VIEW */
        <div className="space-y-10">
          
          {/* Average metrics overview row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            
            <div className="space-y-1 border-l-2 border-cotton-rose pl-3">
              <span className="text-[10px] font-mono uppercase text-slate-muted font-bold tracking-wider">Avg Pain Severity</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-black text-rose-700">{avgPain || "N/A"}</span>
                <span className="text-xs text-slate-muted font-bold">/ 10</span>
              </div>
            </div>

            <div className="space-y-1 border-l-2 border-cotton-rose pl-3">
              <span className="text-[10px] font-mono uppercase text-slate-muted font-bold tracking-wider">Avg Fatigue Level</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-black text-amber-700">{avgFatigue || "N/A"}</span>
                <span className="text-xs text-slate-muted font-bold">/ 10</span>
              </div>
            </div>

            <div className="space-y-1 border-l-2 border-cotton-rose pl-3">
              <span className="text-[10px] font-mono uppercase text-slate-muted font-bold tracking-wider">Avg Sleep Quality</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-black text-emerald-800">{avgSleep || "N/A"}</span>
                <span className="text-xs text-slate-muted font-bold font-semibold">/ 5</span>
              </div>
            </div>

            <div className="space-y-1 border-l-2 border-cotton-rose pl-3">
              <span className="text-[10px] font-mono uppercase text-slate-muted font-bold tracking-wider">Reports Logged</span>
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-black text-charcoal-deep">{filteredEntries.length}</span>
                <span className="text-xs text-slate-muted">days</span>
              </div>
            </div>

          </div>

          {/* Recharts chart block without backgrounds/gradients */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
              Pain vs Vital Habits (Time Sequence)
            </h3>
            
            <div className="h-[260px] w-full bg-white/40 p-2 rounded-2xl border border-cotton-rose/10">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5B5BC" strokeOpacity={0.2} />
                  <XAxis dataKey="dateStr" stroke="#5C5259" strokeWidth={1} fontSize={10} tickLine={false} />
                  <YAxis stroke="#5C5259" strokeWidth={1} fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line name="Pain Intensity (0-10)" type="monotone" dataKey="pain" stroke="#be123c" strokeWidth={3} dot={{ r: 2 }} />
                  <Line name="Sleep Rating (0-5)" type="monotone" dataKey="sleep" stroke="#047857" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 2 }} />
                  <Line name="Nervous Mood (0-5)" type="monotone" dataKey="mood" stroke="#4a044e" strokeWidth={1.5} dot={{ r: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Custom and Passive logging metrics summary column */}
          <div className="grid sm:grid-cols-3 gap-8 pt-4">
            
            {/* Custom parameters completed frequency */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
                Custom Personal Trackers
              </h3>
              
              {customQuestionsStats.length > 0 ? (
                <div className="space-y-2.5">
                  {customQuestionsStats.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <span className="text-slate-muted font-medium pr-2 truncate max-w-[160px]">{item.label}</span>
                      <div className="text-right font-mono shrink-0">
                        <span className="font-bold text-charcoal-deep">{item.percentage}%</span>
                        <span className="text-[10px] text-slate-muted pl-1">({item.yesCount}/{item.totalLogs}d)</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-2xs text-slate-muted italic">Configure custom yes/no questions inside your profile tab to track personal habits.</p>
              )}
            </div>

            {/* Simulated environmental/device values */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
                Ambient Environmental Values
              </h3>
              <div className="space-y-2 text-xs text-slate-muted pl-0.5">
                <div className="flex justify-between">
                  <span>Barometric Pressure Range:</span>
                  <strong className="font-semibold text-charcoal-deep">1011 - 1014 hPa</strong>
                </div>
                <div className="flex justify-between">
                  <span>Simulated Average Sleep:</span>
                  <strong className="font-semibold text-charcoal-deep">7.6 Hours</strong>
                </div>
                <div className="flex justify-between">
                  <span>Active Pacing Time:</span>
                  <strong className="font-semibold text-charcoal-deep">18 Minutes</strong>
                </div>
                {setup.passiveLogWeather || setup.appleHealthConnected ? (
                  <p className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 rounded px-2 py-0.5 w-fit mt-1">
                    Passive Link active
                  </p>
                ) : (
                  <p className="text-[9px] text-slate-muted italic">Enable health or climate links under Profile settings to auto-register background stats.</p>
                )}
              </div>
            </div>

            {/* Food correlation diaries mapping */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
                Food Diary Integrations
              </h3>
              
              {setup.foodTrackerEnabled ? (
                foodLogs.length > 0 ? (
                  <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1">
                    {foodLogs.slice(0, 4).map((entry) => (
                      <div key={entry.id} className="text-2xs bg-white p-2 border border-cotton-rose/10 rounded-xl">
                        <span className="font-mono font-bold text-slate-muted text-[9px] block">
                          {new Date(entry.date + 'T00:00:00').toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                        <p className="text-charcoal-deep italic leading-relaxed mt-0.5">"{entry.foodDiary}"</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-2xs text-slate-muted italic">No food/meals logged. Check the track food option during symptom diaries check-ins.</p>
                )
              ) : (
                <p className="text-2xs text-slate-muted italic">Food Logging module is disabled. Go to your Profile settings tab to enable.</p>
              )}
            </div>

          </div>

          {/* Gemini diagnostics trigger - Kept screen-only */}
          <div className="pt-6 border-t border-cotton-rose/10 space-y-6 print:hidden">
            
            <div className="max-w-2xl space-y-3">
              <h3 className="text-md font-bold text-charcoal-deep">Generative Log Pacing Synthesis</h3>
              <p className="text-xs text-slate-muted leading-relaxed">
                Compile your selected tracking range logs through our processing helper. Baymini will analyze baseline deviations, sleep quality correlation ratios, and outline supportive pacing recommendations.
              </p>
              
              {!aiReport ? (
                <button
                  id="generate_ai_report_btn"
                  onClick={triggerAiReportGeneration}
                  disabled={loading}
                  className="py-3 px-5 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep font-bold rounded-2xl transition-all flex items-center space-x-1.5 shadow-2xs"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Synthesizing journal...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      <span>Generate Personal Trend Summary</span>
                    </>
                  )}
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center space-x-1 text-xs text-emerald-800 font-bold bg-vanilla-custard border border-cotton-rose/30 p-2.5 rounded-xl w-fit">
                    <CheckCircle className="w-4 h-4" />
                    <span>Diagnostics Synthesis Compiled successfully!</span>
                  </div>

                  {/* Reading Frame */}
                  <div className="p-6 bg-white border border-cotton-rose/30 rounded-3xl space-y-3">
                    <div className="flex justify-between items-center border-b border-cotton-rose/10 pb-2 mb-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-slate-muted font-bold">Baymini Synthesized Insights</span>
                      <button
                        onClick={triggerAiReportGeneration}
                        disabled={loading}
                        className="text-xs text-slate-muted hover:text-charcoal-deep flex items-center space-x-1"
                      >
                        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                        <span>Re-evaluate</span>
                      </button>
                    </div>

                    <div className="markdown-body text-xs sm:text-sm text-charcoal-deep leading-relaxed max-h-[380px] overflow-y-auto pr-1 space-y-3">
                      <Markdown>{aiReport}</Markdown>
                    </div>
                  </div>
                </div>
              )}

              {errorHeader && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl">
                  {errorHeader}
                </div>
              )}

            </div>
          </div>

          {/* Printable AI text representation - Printed automatically in print view if loaded */}
          {aiReport && (
            <div className="hidden print:block space-y-2 pt-6 border-t-2 border-charcoal-deep">
              <h2 className="text-md font-bold uppercase tracking-wider">Synthesized Clinical Recommendations</h2>
              <div className="text-xs leading-normal font-serif">
                <Markdown>{aiReport}</Markdown>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
