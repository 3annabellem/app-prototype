import React, { useState, useEffect } from 'react';
import { SymptomLogEntry, DEFAULT_QUESTIONS, UserSetup, CustomQuestion } from '../types';
import { Calendar as CalendarIcon, Check, Edit2, PlusCircle, Trash2, ChevronLeft, ChevronRight, Activity, CloudSun, Smartphone, Utensils, Info } from 'lucide-react';

interface LogProps {
  setup: UserSetup;
  entries: SymptomLogEntry[];
  onAddEntry: (entry: SymptomLogEntry) => void;
  onEditEntry: (entry: SymptomLogEntry) => void;
  onDeleteEntry: (id: string) => void;
}

export default function Log({ setup, entries, onAddEntry, onEditEntry, onDeleteEntry }: LogProps) {
  const [activeTab, setActiveTab] = useState<'new' | 'edit'>('new');
  
  // New logging flow states
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [ratings, setRatings] = useState<Record<string, any>>({});
  const [notes, setNotes] = useState('');
  const [foodDiary, setFoodDiary] = useState('');
  const [trackFoodToday, setTrackFoodToday] = useState(false);
  
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [logError, setLogError] = useState('');

  // Editing calendar flow states
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedCalendarDateStr, setSelectedCalendarDateStr] = useState(new Date().toISOString().split('T')[0]);
  const [editingEntry, setEditingEntry] = useState<SymptomLogEntry | null>(null);

  // Filter only setup questions
  const activeQuestions = DEFAULT_QUESTIONS.filter(q => setup.selectedQuestionIds.includes(q.id));
  const customQuestions = setup.customQuestions || [];

  // Pre-fill default ratings
  useEffect(() => {
    const initial: Record<string, any> = {};
    activeQuestions.forEach(q => {
      if (q.type === 'scale10') initial[q.id] = 5;
      else if (q.type === 'scale5') initial[q.id] = 3;
      else if (q.type === 'boolean') initial[q.id] = false;
      else if (q.type === 'checkboxes') initial[q.id] = [];
      else if (q.type === 'text') initial[q.id] = '';
    });
    // Add custom questions defaults
    customQuestions.forEach(q => {
      initial[q.id] = false; // default boolean
    });

    setRatings(initial);
  }, [setup.selectedQuestionIds, setup.customQuestions]);

  // Handle new entry submit
  const handleNewLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLogError('');

    // Check if entry already exists on this date
    const exists = entries.some(entry => entry.date === logDate);
    if (exists) {
      setLogError(`An entry already exists for ${logDate}. If you want to update it, click "Review & Edit Past Logs" above.`);
      return;
    }

    // Capture passive metrics if enabled
    const weatherSynced = setup.passiveLogWeather ? {
      temp: "68°F",
      pressure: "1012 hPa",
      condition: "Stable Barometric"
    } : undefined;

    const appleHealthSynced = setup.appleHealthConnected ? {
      sleepHours: 7.5,
      activityMinutes: 20
    } : undefined;

    const newEntry: SymptomLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: logDate,
      ratings: { ...ratings },
      notes: notes.trim(),
      foodDiary: (setup.foodTrackerEnabled && trackFoodToday) ? foodDiary.trim() : undefined,
      weatherSynced,
      appleHealthSynced,
      createdAt: new Date().toISOString()
    };

    onAddEntry(newEntry);
    setSubmissionSuccess(true);
    setNotes('');
    setFoodDiary('');
    setTrackFoodToday(false);
    
    setTimeout(() => {
      setSubmissionSuccess(false);
    }, 4000);
  };

  // Month navigation triggers
  const adjustCalendarMonth = (offset: number) => {
    const nextDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + offset, 1);
    setCalendarDate(nextDate);
  };

  // Month days builder
  const getDaysInMonthArray = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const days = [];
    
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(year, month, d));
    }
    return days;
  };

  const calendarDays = getDaysInMonthArray();
  const logsMap = new Map(entries.map(e => [e.date, e]));
  const selectedDayLog = logsMap.get(selectedCalendarDateStr);

  const startEditing = (entry: SymptomLogEntry) => {
    setEditingEntry(entry);
    setRatings({ ...entry.ratings });
    setNotes(entry.notes);
    setFoodDiary(entry.foodDiary || '');
    setTrackFoodToday(!!entry.foodDiary);
  };

  const handleSaveEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;

    const updated: SymptomLogEntry = {
      ...editingEntry,
      ratings: { ...ratings },
      notes: notes.trim(),
      foodDiary: trackFoodToday ? foodDiary.trim() : undefined,
    };

    onEditEntry(updated);
    setEditingEntry(null);
    setNotes('');
    setFoodDiary('');
    setTrackFoodToday(false);
  };

  const handleRatingChange = (qId: string, val: any) => {
    setRatings(prev => ({ ...prev, [qId]: val }));
  };

  const handleCheckboxToggle = (qId: string, option: string) => {
    const current = ratings[qId] || [];
    let updated;
    if (current.includes(option)) {
      updated = current.filter((o: string) => o !== option);
    } else {
      updated = [...current, option];
    }
    handleRatingChange(qId, updated);
  };

  return (
    <div className="space-y-8 animate-fadeIn text-charcoal-deep">
      
      {/* Title section - Elements live directly on page */}
      <div>
        <h1 className="text-2xl font-bold font-sans">Symptom Journal</h1>
        <p className="text-xs text-slate-muted mt-0.5">Register symptoms, log food triggers, and track customized health questions daily.</p>
      </div>

      {/* Clean Tabs - Non-boxing */}
      <div className="flex space-x-6 border-b border-cotton-rose/20 pb-1 max-w-md">
        <button
          id="tab_new_entry"
          onClick={() => {
            setActiveTab('new');
            setEditingEntry(null);
          }}
          className={`pb-2.5 text-xs font-bold tracking-wider uppercase transition-all border-b-2 ${
            activeTab === 'new' 
              ? 'border-charcoal-deep text-charcoal-deep' 
              : 'border-transparent text-slate-muted hover:text-charcoal-deep'
          }`}
        >
          New Daily Check-In
        </button>
        <button
          id="tab_edit_history"
          onClick={() => setActiveTab('edit')}
          className={`pb-2.5 text-xs font-bold tracking-wider uppercase transition-all border-b-2 ${
            activeTab === 'edit'
              ? 'border-charcoal-deep text-charcoal-deep' 
              : 'border-transparent text-slate-muted hover:text-charcoal-deep'
          }`}
        >
          Symptom Calendar & History
        </button>
      </div>

      {activeTab === 'new' ? (
        /* =================== NEW CHECK-IN JOURNAL =================== */
        <div className="max-w-3xl space-y-8">
          
          {submissionSuccess && (
            <div className="p-4 bg-vanilla-custard border border-cotton-rose/30 text-charcoal-deep rounded-2xl flex items-center space-x-2">
              <Check className="w-4 h-4 text-slate-muted" />
              <span className="text-xs font-semibold">Symptom entry has been filed successfully in your database.</span>
            </div>
          )}

          {logError && (
            <div className="p-4 bg-[#F4CBC6]/30 border border-cotton-rose/40 text-charcoal-deep rounded-2xl">
              <span className="text-xs font-semibold">{logError}</span>
            </div>
          )}

          <form onSubmit={handleNewLogSubmit} className="space-y-8">
            
            {/* Log Date Selector */}
            <div className="space-y-2.5">
              <label className="block text-2xs font-mono uppercase tracking-wider text-slate-muted font-bold">
                Check-In Log Date
              </label>
              <input
                id="log_date_input"
                type="date"
                required
                value={logDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setLogDate(e.target.value)}
                className="px-4 py-2 bg-white border border-cotton-rose/40 rounded-xl text-xs text-charcoal-deep focus:outline-none focus:border-cotton-rose"
              />
            </div>

            {/* Passive integration indicators (weather and health) */}
            {(setup.passiveLogWeather || setup.appleHealthConnected) && (
              <div className="space-y-2 py-3 border-t border-b border-cotton-rose/10 bg-white/30 rounded-2xl p-4">
                <h4 className="text-2xs font-mono uppercase tracking-wider text-slate-muted font-bold flex items-center space-x-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Ambient Passive Logs (Autofilling on Publish)</span>
                </h4>
                <div className="grid gap-3 sm:grid-cols-2 pt-1.5">
                  {setup.passiveLogWeather && (
                    <div className="flex items-center space-x-2 text-xs">
                      <CloudSun className="w-4 h-4 text-slate-muted shrink-0" />
                      <span className="text-slate-muted">Barometric: <strong>1012 hPa</strong> (Stable), Temp: <strong>68°F</strong></span>
                    </div>
                  )}
                  {setup.appleHealthConnected && (
                    <div className="flex items-center space-x-2 text-xs">
                      <Smartphone className="w-4 h-4 text-slate-muted shrink-0" />
                      <span className="text-slate-muted">Apple Health: Sleep: <strong>7.5h</strong>, Rest Movement: <strong>20m</strong></span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Clinical Symptom trackers */}
            <div className="space-y-6">
              {activeQuestions.map((q) => {
                const currentVal = ratings[q.id];
                const baseline = setup.baselines?.[q.id];

                return (
                  <div key={q.id} className="space-y-3 pt-4 border-t border-cotton-rose/10">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1.5">
                      <div>
                        <h4 className="text-sm font-bold text-charcoal-deep">{q.label}</h4>
                        <p className="text-2xs text-slate-muted">{q.subtitle}</p>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        {baseline !== undefined && (
                          <span className="text-[10px] bg-white border border-cotton-rose/30 px-2 py-0.5 rounded text-slate-muted font-mono">
                            Normal: {baseline}
                          </span>
                        )}
                        {q.type.includes('scale') && (
                          <span className="text-xs font-mono font-bold px-2 py-0.5 bg-cotton-rose rounded text-charcoal-deep">
                            Value: {currentVal ?? 5}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Scale 10 range bar */}
                    {q.type === 'scale10' && (
                      <div className="pt-1.5">
                        <input
                          id={`scale_input_${q.id}`}
                          type="range"
                          min="0"
                          max="10"
                          step="1"
                          value={currentVal ?? 5}
                          onChange={(e) => handleRatingChange(q.id, Number(e.target.value))}
                          className="w-full h-1.5 bg-cotton-rose/30 rounded-lg appearance-none cursor-pointer accent-powder-blush"
                        />
                        <div className="flex justify-between text-[9px] font-mono text-slate-muted mt-1">
                          <span>0 (No Sym)</span>
                          <span>5 (Moderate)</span>
                          <span>10 (Extreme Flare)</span>
                        </div>
                      </div>
                    )}

                    {/* Scale 5 blocks */}
                    {q.type === 'scale5' && (
                      <div className="flex space-x-2 pt-1">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            id={`scale5_btn_${q.id}_${num}`}
                            key={num}
                            type="button"
                            onClick={() => handleRatingChange(q.id, num)}
                            className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                              currentVal === num
                                ? 'bg-charcoal-deep text-white border-charcoal-deep'
                                : 'bg-white text-charcoal-deep border-cotton-rose/30 hover:border-cotton-rose'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Multi Checkboxes checkboxes */}
                    {q.type === 'checkboxes' && q.options && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {q.options.map((opt) => {
                          const isChecked = (currentVal || []).includes(opt);
                          return (
                            <button
                              id={`checkbox_btn_${q.id}_${opt.replace(/\s+/g, '_')}`}
                              key={opt}
                              type="button"
                              onClick={() => handleCheckboxToggle(q.id, opt)}
                              className={`py-2 px-3 text-left text-xs rounded-xl border flex items-center space-x-2 transition-all ${
                                isChecked
                                  ? 'bg-cotton-rose border-cotton-rose text-charcoal-deep font-bold'
                                  : 'bg-white border-cotton-rose/10 text-slate-muted hover:border-cotton-rose'
                              }`}
                            >
                              <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                isChecked ? 'bg-charcoal-deep border-charcoal-deep text-white' : 'border-cotton-rose/30 bg-white'
                              }`}>
                                {isChecked && <Check className="w-2.5 h-2.5 stroke-[4px]" />}
                              </div>
                              <span className="truncate text-2xs">{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Boolean buttons */}
                    {q.type === 'boolean' && (
                      <div className="flex space-x-3 pt-1">
                        <button
                          id={`boolean_yes_btn_${q.id}`}
                          type="button"
                          onClick={() => handleRatingChange(q.id, true)}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                            currentVal === true
                              ? 'bg-cotton-rose border-cotton-rose text-charcoal-deep'
                              : 'bg-white text-slate-muted border-cotton-rose/20 hover:border-cotton-rose'
                          }`}
                        >
                          Yes / Administered
                        </button>
                        <button
                          id={`boolean_no_btn_${q.id}`}
                          type="button"
                          onClick={() => handleRatingChange(q.id, false)}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-xl border transition-all ${
                            currentVal === false
                              ? 'bg-slate-200 border-slate-200 text-slate-muted'
                              : 'bg-white text-slate-muted border-cotton-rose/20 hover:border-cotton-rose'
                          }`}
                        >
                          No / Idle
                        </button>
                      </div>
                    )}

                    {/* Text field input */}
                    {q.type === 'text' && (
                      <input
                        id={`text_input_${q.id}`}
                        type="text"
                        value={currentVal || ''}
                        onChange={(e) => handleRatingChange(q.id, e.target.value)}
                        placeholder={q.placeholder || 'Specify notes...'}
                        className="w-full px-4 py-2.5 bg-white border border-cotton-rose/30 rounded-xl focus:outline-none focus:border-cotton-rose text-xs"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Custom Interactive Questions */}
            {customQuestions.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-cotton-rose/15">
                <div>
                  <h4 className="text-sm font-bold text-charcoal-deep">Your Custom Daily Tracks</h4>
                  <p className="text-2xs text-slate-muted">You defined these self-tracking parameters during setup/profile settings.</p>
                </div>
                
                <div className="grid gap-3 sm:grid-cols-2">
                  {customQuestions.map((q) => {
                    const isTrue = ratings[q.id] === true;
                    return (
                      <div key={q.id} className="flex justify-between items-center p-3.5 bg-white/50 border border-cotton-rose/10 rounded-2xl">
                        <span className="text-xs text-charcoal-deep font-semibold">{q.label}</span>
                        <button
                          type="button"
                          onClick={() => handleRatingChange(q.id, !isTrue)}
                          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                            isTrue 
                              ? 'bg-cotton-rose border-cotton-rose text-charcoal-deep' 
                              : 'bg-white border-cotton-rose/10 text-slate-muted'
                          }`}
                        >
                          {isTrue ? "Done" : "Pending"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Food Diary tracker block */}
            {setup.foodTrackerEnabled && (
              <div className="space-y-3 pt-6 border-t border-cotton-rose/15">
                <div className="flex items-center space-x-2">
                  <input
                    id="track_food_switch"
                    type="checkbox"
                    checked={trackFoodToday}
                    onChange={(e) => setTrackFoodToday(e.target.checked)}
                    className="h-4 w-4 text-charcoal-deep"
                  />
                  <label htmlFor="track_food_switch" className="text-sm font-bold text-charcoal-deep cursor-pointer">
                    Track meals, foods, or digestive ingredients today
                  </label>
                </div>

                {trackFoodToday && (
                  <textarea
                    id="food_diary_textarea"
                    rows={3}
                    value={foodDiary}
                    onChange={(e) => setFoodDiary(e.target.value)}
                    placeholder="e.g., GF oatmeal for breakfast, light chicken soup for dinner. Felt mild bloating 1h post lunch..."
                    className="w-full px-4 py-3 border border-cotton-rose rounded-xl focus:outline-none text-xs text-charcoal-deep bg-white resize-none"
                  />
                )}
              </div>
            )}

            {/* Core diary notes */}
            <div className="space-y-1.5 pt-6 border-t border-cotton-rose/15">
              <label className="block text-sm font-bold text-charcoal-deep">
                General Check-In Logs & Somatic Remarks
              </label>
              <textarea
                id="log_notes_textarea"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Felt reasonable mental clarity today. Emphasized physical pacing exercises after lunch. Resting early tonight."
                className="w-full px-4 py-3 border border-cotton-rose rounded-xl focus:outline-none text-xs text-charcoal-deep bg-white resize-none"
              />
            </div>

            {/* Submit */}
            <button
              id="submit_log_entry_btn"
              type="submit"
              className="w-full py-4 bg-charcoal-deep hover:bg-charcoal-deep/90 text-white font-bold rounded-2xl shadow transition-all flex items-center justify-center space-x-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Publish Log Entry</span>
            </button>
          </form>
        </div>
      ) : (
        /* =================== CALENDAR REVIEW & PAST HISTORY =================== */
        <div className="grid md:grid-cols-12 gap-8">
          
          {/* 7 Columns Month Grid */}
          <div className="md:col-span-7 space-y-4">
            
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-charcoal-deep">
                {calendarDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex space-x-1">
                <button
                  id="calendar_prev_month"
                  onClick={() => adjustCalendarMonth(-1)}
                  className="p-1 px-2.5 bg-white border border-cotton-rose/30 text-charcoal-deep rounded-lg"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  id="calendar_next_month"
                  onClick={() => adjustCalendarMonth(1)}
                  className="p-1 px-2.5 bg-white border border-cotton-rose/30 text-charcoal-deep rounded-lg"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-mono tracking-widest text-slate-muted uppercase font-bold">
              <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
            </div>

            <div className="grid grid-cols-7 gap-y-2 gap-x-1">
              {calendarDays.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-10" />;

                const dayStr = day.toISOString().split('T')[0];
                const hasLog = logsMap.has(dayStr);
                const isSelected = selectedCalendarDateStr === dayStr;

                return (
                  <button
                    id={`calendar_day_${dayStr}`}
                    key={dayStr}
                    onClick={() => {
                      setSelectedCalendarDateStr(dayStr);
                      setEditingEntry(null);
                    }}
                    className={`h-10 rounded-xl flex flex-col items-center justify-center relative transition-all ${
                      isSelected 
                        ? 'bg-charcoal-deep text-white'
                        : hasLog
                        ? 'bg-cotton-rose/20 text-charcoal-deep border border-cotton-rose/30'
                        : 'text-charcoal-deep/80 hover:bg-white'
                    }`}
                  >
                    <span className="text-xs font-bold">{day.getDate()}</span>
                    {hasLog && (
                      <span className={`w-1 h-1 rounded-full absolute bottom-1 ${isSelected ? 'bg-white' : 'bg-powder-blush'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mini Legend */}
            <div className="flex items-center space-x-4 text-[10px] text-slate-muted pl-0.5 pt-2">
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded bg-cotton-rose/30 border border-cotton-rose/45" />
                <span>Recorded Check-In</span>
              </div>
              <div>
                Selected: <span className="font-bold text-charcoal-deep">{selectedCalendarDateStr}</span>
              </div>
            </div>
          </div>

          {/* 5 columns detailed display / edit panel */}
          <div className="md:col-span-5 bg-white/40 p-5 rounded-2xl border border-cotton-rose/10">
            {editingEntry ? (
              /* ACTIVE EDIT FORM */
              <form onSubmit={handleSaveEdits} className="space-y-4">
                <div className="flex items-center justify-between border-b border-cotton-rose/25 pb-2">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#5C5259] font-bold">
                    Edit Health Items
                  </h4>
                  <button
                    id="cancel_edit_btn"
                    type="button"
                    onClick={() => {
                      setEditingEntry(null);
                    }}
                    className="text-xs text-rose-700 font-semibold"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                  {activeQuestions.map((q) => {
                    const currentVal = ratings[q.id];

                    return (
                      <div key={q.id} className="space-y-1">
                        <label className="text-xs font-bold text-charcoal-deep block">{q.label}</label>
                        
                        {q.type === 'scale10' && (
                          <input
                            id={`edit_scale_${q.id}`}
                            type="range"
                            min="0"
                            max="10"
                            step="1"
                            value={currentVal ?? 5}
                            onChange={(e) => handleRatingChange(q.id, Number(e.target.value))}
                            className="w-full accent-powder-blush"
                          />
                        )}

                        {q.type === 'scale5' && (
                          <div className="flex space-x-1 pt-0.5">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                id={`edit_scale5_${q.id}_${n}`}
                                key={n}
                                type="button"
                                onClick={() => handleRatingChange(q.id, n)}
                                className={`flex-1 py-1 text-2xs font-bold rounded-lg border ${
                                  currentVal === n ? 'bg-charcoal-deep text-white border-charcoal-deep' : 'bg-white text-slate-muted border-cotton-rose/30'
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        )}

                        {q.type === 'boolean' && (
                          <div className="flex space-x-2 pt-0.5">
                            <button
                              id={`edit_yes_${q.id}`}
                              type="button"
                              onClick={() => handleRatingChange(q.id, true)}
                              className={`flex-1 py-1 text-2xs font-bold rounded-lg border ${
                                currentVal === true ? 'bg-cotton-rose border-cotton-rose text-charcoal-deep' : 'bg-white'
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              id={`edit_no_${q.id}`}
                              type="button"
                              onClick={() => handleRatingChange(q.id, false)}
                              className={`flex-1 py-1 text-2xs font-bold rounded-lg border ${
                                currentVal === false ? 'bg-slate-200 border-slate-200 text-slate-muted' : 'bg-white'
                              }`}
                            >
                              No
                            </button>
                          </div>
                        )}

                        {q.type === 'checkboxes' && q.options && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {q.options.map((opt) => {
                              const isChecked = (currentVal || []).includes(opt);
                              return (
                                <button
                                  id={`edit_chk_${q.id}_${opt.replace(/\s+/g, '_')}`}
                                  key={opt}
                                  type="button"
                                  onClick={() => handleCheckboxToggle(q.id, opt)}
                                  className={`py-1 px-2 text-[10px] rounded border ${
                                    isChecked ? 'bg-cotton-rose border-cotton-rose text-charcoal-deep' : 'bg-white text-slate-muted border-cotton-rose/10'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {q.type === 'text' && (
                          <input
                            id={`edit_text_${q.id}`}
                            type="text"
                            value={currentVal || ''}
                            onChange={(e) => handleRatingChange(q.id, e.target.value)}
                            className="w-full px-2 py-1 bg-white border border-cotton-rose/30 rounded text-xs focus:outline-none"
                          />
                        )}
                      </div>
                    );
                  })}

                  {/* Custom Questions edit inside edits */}
                  {customQuestions.map((q) => {
                    const isTrue = ratings[q.id] === true;
                    return (
                      <div key={q.id} className="flex justify-between items-center py-1">
                        <span className="text-xs text-charcoal-deep">{q.label}</span>
                        <button
                          type="button"
                          onClick={() => handleRatingChange(q.id, !isTrue)}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded border ${
                            isTrue ? 'bg-cotton-rose text-charcoal-deep border-cotton-rose' : 'bg-white border-cotton-rose/10'
                          }`}
                        >
                          {isTrue ? "Done" : "Pending"}
                        </button>
                      </div>
                    );
                  })}

                  {setup.foodTrackerEnabled && (
                    <div className="space-y-1 pt-2 border-t">
                      <label className="flex items-center space-x-1.5 cursor-pointer text-xs font-bold text-charcoal-deep">
                        <input
                          type="checkbox"
                          checked={trackFoodToday}
                          onChange={(e) => setTrackFoodToday(e.target.checked)}
                          className="h-3.5 w-3.5"
                        />
                        <span>Edit Food Tracker Details</span>
                      </label>
                      {trackFoodToday && (
                        <textarea
                          value={foodDiary}
                          onChange={(e) => setFoodDiary(e.target.value)}
                          className="w-full text-xs p-2 border rounded-xl"
                          rows={2}
                        />
                      )}
                    </div>
                  )}

                  <div className="space-y-1.5 pt-2 border-t">
                    <label className="text-xs font-bold text-charcoal-deep block">Somatic Notes</label>
                    <textarea
                      id="edit_notes_textarea"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-xs p-2 border rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-cotton-rose/10">
                  <button
                    id="save_log_edits_btn"
                    type="submit"
                    className="w-full py-2.5 bg-cotton-rose text-charcoal-deep text-xs font-bold rounded-xl flex items-center justify-center space-x-1"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Update Changes</span>
                  </button>
                  <button
                    id="delete_log_entry_btn"
                    type="button"
                    onClick={() => {
                      onDeleteEntry(editingEntry.id);
                      setEditingEntry(null);
                    }}
                    className="w-full py-2 bg-white border border-rose-300 text-rose-700 text-xs font-bold rounded-xl"
                  >
                    Delete Entire Entry
                  </button>
                </div>
              </form>
            ) : selectedDayLog ? (
              /* VIEW LOG DISPLAY */
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-cotton-rose/20 pb-2">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest uppercase text-slate-muted font-bold">Checked In</span>
                    <h3 className="text-sm font-bold text-charcoal-deep">
                      {new Date(selectedCalendarDateStr + 'T00:00:00').toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </h3>
                  </div>
                  <button
                    id="trigger_edit_flow_btn"
                    onClick={() => startEditing(selectedDayLog)}
                    className="p-1 px-3 border border-cotton-rose text-charcoal-deep hover:bg-white text-[11px] font-bold rounded-xl transition-all flex items-center space-x-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit Log</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {Object.entries(selectedDayLog.ratings).map(([key, val]) => {
                    const qDefault = DEFAULT_QUESTIONS.find(it => it.id === key);
                    const qCustom = customQuestions.find(it => it.id === key);
                    const label = qDefault ? qDefault.label : (qCustom ? qCustom.label : key);

                    return (
                      <div key={key} className="flex justify-between items-baseline text-xs border-b border-cotton-rose/5 pb-1">
                        <span className="text-slate-muted">{label}</span>
                        <span className="font-mono font-bold text-charcoal-deep text-right ml-4">
                          {Array.isArray(val) ? (
                            val.length > 0 ? val.join(', ') : 'None selected'
                          ) : typeof val === 'boolean' ? (
                            val ? 'Yes' : 'No'
                          ) : (
                            val
                          )}
                        </span>
                      </div>
                    );
                  })}

                  {selectedDayLog.foodDiary && (
                    <div className="space-y-1 p-3 bg-white/70 rounded-xl border border-cotton-rose/10">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-slate-muted font-bold">Food Diary</span>
                      <p className="text-xs text-charcoal-deep italic leading-relaxed">{selectedDayLog.foodDiary}</p>
                    </div>
                  )}

                  <div className="space-y-1 p-3 bg-white/70 rounded-xl border border-cotton-rose/10">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-slate-muted font-bold">Journal Remarks</span>
                    <p className="text-xs text-charcoal-deep italic leading-relaxed">
                      {selectedDayLog.notes ? `"${selectedDayLog.notes}"` : 'No written notes.'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* NO DETAILED LOG EXITS FOR THE DAY */
              <div className="flex flex-col items-center justify-center text-center py-12 space-y-4">
                <CalendarIcon className="w-8 h-8 text-slate-muted" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-charcoal-deep">No Records Recorded</h4>
                  <p className="text-2xs text-slate-muted max-w-[200px] mx-auto leading-relaxed">
                    No symptoms are filed on {selectedCalendarDateStr}.
                  </p>
                </div>
                <button
                  id="switch_tab_to_new_log"
                  onClick={() => {
                    setLogDate(selectedCalendarDateStr);
                    setActiveTab('new');
                  }}
                  className="py-2 px-4 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep text-xs font-bold rounded-xl transition-all"
                >
                  Write Log entry now
                </button>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
