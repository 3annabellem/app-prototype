import React, { useState } from 'react';
import { UserSetup, DEFAULT_QUESTIONS, CustomQuestion } from '../types';
import { User, ClipboardList, Check, Trash2, Smartphone, CloudSun, Utensils, Download, Save, Plus } from 'lucide-react';

interface ProfileProps {
  setup: UserSetup;
  onUpdateSetup: (updated: UserSetup) => void;
  onWipeData: () => void;
  entriesCount: number;
  onExportData: (format: 'json' | 'csv') => void;
}

export default function Profile({ setup, onUpdateSetup, onWipeData, entriesCount, onExportData }: ProfileProps) {
  const [name, setName] = useState(setup.name);
  const [selectedIds, setSelectedIds] = useState<string[]>(setup.selectedQuestionIds);
  
  // Custom tracking questions state
  const [customQuestions, setCustomQuestions] = useState<CustomQuestion[]>(setup.customQuestions || []);
  const [newQuestionText, setNewQuestionText] = useState('');

  // Sourcing & Toggles
  const [appleHealth, setAppleHealth] = useState(setup.appleHealthConnected || false);
  const [weatherLog, setWeatherLog] = useState(setup.passiveLogWeather || false);
  const [foodLog, setFoodLog] = useState(setup.foodTrackerEnabled || false);

  // Baselines state
  const [baselines, setBaselines] = useState<Record<string, number>>(setup.baselines || {
    pain: 4,
    fatigue: 5,
    brainFog: 3,
    activityLevel: 3,
    sleepQuality: 3,
    orthostaticLog: 2,
    mood: 3,
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [confirmWipe, setConfirmWipe] = useState(false);

  const toggleQuestion = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 1) {
        return; // maintain at least one
      }
      setSelectedIds(selectedIds.filter(qId => qId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleAddCustomQuestion = () => {
    if (!newQuestionText.trim()) return;
    const newQ: CustomQuestion = {
      id: 'custom_' + Date.now().toString(36),
      label: newQuestionText.trim(),
      type: 'boolean',
      category: 'Custom Tracker',
    };
    setCustomQuestions([...customQuestions, newQ]);
    setNewQuestionText('');
  };

  const handleRemoveCustomQuestion = (id: string) => {
    setCustomQuestions(customQuestions.filter(q => q.id !== id));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const updated: UserSetup = {
      ...setup,
      name: name.trim(),
      selectedQuestionIds: selectedIds,
      baselines,
      appleHealthConnected: appleHealth,
      passiveLogWeather: weatherLog,
      foodTrackerEnabled: foodLog,
      customQuestions,
    };

    onUpdateSetup(updated);
    setSuccessMsg('Profile configuration updated successfully!');
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 animate-fadeIn text-charcoal-deep">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold font-sans">Profile & Preferences</h1>
        <p className="text-xs text-slate-muted mt-0.5">Customize tracking parameters, manage custom daily questions, toggle integrations, and download data exports.</p>
      </div>

      {successMsg && (
        <div className="p-4 bg-vanilla-custard border border-cotton-rose/30 text-charcoal-deep rounded-2xl flex items-center space-x-2">
          <Check className="w-4 h-4 text-slate-muted" />
          <span className="text-xs font-semibold">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-10">
        
        {/* User Identity */}
        <div className="space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
            Account Identity
          </h2>
          <div className="max-w-md space-y-1.5">
            <label className="block text-2xs font-mono uppercase tracking-wider text-slate-muted font-bold">
              Your Friendly Name or Nickname
            </label>
            <input
              id="profile_name_input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-cotton-rose/30 rounded-xl focus:outline-none focus:border-cotton-rose text-xs"
            />
          </div>
        </div>

        {/* Custom Questions Section - "shower trackers" */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
              Your Custom Daily Trackers
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed max-w-xl">
              Track custom yes/no questions alongside your main metrics. E.g. "Took a shower", "Took vitamins", "Completed pacing rest".
            </p>
          </div>

          <div className="max-w-lg space-y-3">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newQuestionText}
                onChange={(e) => setNewQuestionText(e.target.value)}
                placeholder="e.g. Took warm morning shower"
                className="flex-1 px-3 py-2 bg-white border border-cotton-rose/30 rounded-xl text-xs text-charcoal-deep focus:outline-none focus:border-cotton-rose"
              />
              <button
                type="button"
                onClick={handleAddCustomQuestion}
                className="py-2.5 px-3.5 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep text-xs font-bold rounded-xl transition-all flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Question</span>
              </button>
            </div>

            {customQuestions.length > 0 ? (
              <div className="space-y-2 pt-1">
                {customQuestions.map(q => (
                  <div key={q.id} className="flex justify-between items-center bg-white/40 px-3.5 py-2.5 rounded-xl border border-cotton-rose/10">
                    <span className="text-xs text-charcoal-deep font-semibold">{q.label}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomQuestion(q.id)}
                      className="p-1 text-slate-muted hover:text-rose-700 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-2xs text-slate-muted italic">No custom trackers added yet.</p>
            )}
          </div>
        </div>

        {/* Extra Optional Modules & Integrations */}
        <div className="space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
            Modules & Integrations
          </h2>
          
          <div className="max-w-xl space-y-3 pl-1">
            
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={foodLog}
                onChange={(e) => setFoodLog(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-md border-cotton-rose text-charcoal-deep"
              />
              <div>
                <span className="text-xs font-bold text-charcoal-deep block">Enable Food Diary Logs</span>
                <span className="text-[10px] text-slate-muted block">Enables an optional meals input on daily check-ins to correlate digestion and food triggers with flares.</span>
              </div>
            </label>

            <label className="flex items-start space-x-3 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={appleHealth}
                onChange={(e) => setAppleHealth(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-md border-cotton-rose text-charcoal-deep"
              />
              <div>
                <span className="text-xs font-bold text-charcoal-deep block">Active Apple Health / Google Fit Integration</span>
                <span className="text-[10px] text-slate-muted block">Simulates pulling active heart rates, sleep duration, and exercise pacings silently to reduce checking barriers.</span>
              </div>
            </label>

            <label className="flex items-start space-x-3 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={weatherLog}
                onChange={(e) => setWeatherLog(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded-md border-cotton-rose text-charcoal-deep"
              />
              <div>
                <span className="text-xs font-bold text-charcoal-deep block">Passive Atmospheric Sourcing</span>
                <span className="text-[10px] text-slate-muted block">Autofills barometric air pressures and local temperature stats to chart climate-triggered autonomic changes.</span>
              </div>
            </label>

          </div>
        </div>

        {/* Global Tracking Questionnaire Dimensions & Baselines */}
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
              Standard Dimensions Template
            </h2>
            <p className="text-xs text-slate-muted leading-relaxed max-w-xl">
              Enable the standard clinical variables relevant to your specific chronic patterns, and set your baseline average scores.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {DEFAULT_QUESTIONS.map((q) => {
              const isSelected = selectedIds.includes(q.id);
              const baseline = baselines[q.id];
              const isScale = q.type.includes('scale');
              const maxVal = q.type === 'scale10' ? 10 : 5;

              return (
                <div 
                  key={q.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'bg-white border-cotton-rose'
                      : 'bg-white/40 border-cotton-rose/10 hover:border-cotton-rose/30'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-charcoal-deep">{q.label}</h4>
                      <p className="text-[10px] text-slate-muted tracking-wide mt-0.5 line-clamp-1">{q.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleQuestion(q.id)}
                      className={`px-3 py-1 text-[10px] font-bold rounded-lg ${
                        isSelected ? 'bg-cotton-rose text-charcoal-deep' : 'bg-slate-100 text-slate-muted'
                      }`}
                    >
                      {isSelected ? "Active" : "Disabled"}
                    </button>
                  </div>

                  {isSelected && isScale && (
                    <div className="space-y-1 border-t border-cotton-rose/10 pt-2.5">
                      <div className="flex justify-between items-baseline text-[10px]">
                        <span className="text-slate-muted font-medium">Core Baseline:</span>
                        <strong className="font-mono font-bold text-charcoal-deep">{baseline || 3} / {maxVal}</strong>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max={maxVal}
                        value={baseline || 3}
                        onChange={(e) => setBaselines({
                          ...baselines,
                          [q.id]: parseInt(e.target.value)
                        })}
                        className="w-full h-1 bg-cotton-rose/30 rounded-lg appearance-none cursor-pointer accent-powder-blush"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Save Trigger */}
        <button
          id="profile_save_changes_btn"
          type="submit"
          className="w-full py-4 bg-charcoal-deep hover:bg-charcoal-deep/90 text-white font-bold rounded-2xl transition-all flex items-center justify-center space-x-1.5"
        >
          <Save className="w-4 h-4" />
          <span>Save Profile Preferences</span>
        </button>

      </form>

      {/* Data portability & Disaster management */}
      <div className="border-t border-cotton-rose/20 pt-10 space-y-4">
        
        <h2 className="text-xs font-mono uppercase tracking-widest text-[#5C5259] font-bold">
          Emergency Portability & Security Settings
        </h2>

        <div className="grid sm:grid-cols-2 gap-8 text-xs pl-0.5">
          
          <div className="space-y-3">
            <span className="font-bold block">Backup Logs Database</span>
            <p className="text-2xs text-slate-muted leading-relaxed">
              Export and download compiled symptoms history to excel spreadsheets or report structures. Offline copy is fully portable for doctors visits.
            </p>
            <div className="flex space-x-2 pt-1">
              <button
                id="profile_export_json"
                onClick={() => onExportData('json')}
                disabled={entriesCount === 0}
                className="flex-1 py-1.5 px-3 bg-white border border-cotton-rose hover:bg-cotton-rose/10 text-2xs font-semibold text-charcoal-deep rounded-xl transition-all text-center"
              >
                Export JSON
              </button>
              <button
                id="profile_export_csv"
                onClick={() => onExportData('csv')}
                disabled={entriesCount === 0}
                className="flex-1 py-1.5 px-3 bg-white border border-cotton-rose hover:bg-cotton-rose/10 text-2xs font-semibold text-charcoal-deep rounded-xl transition-all text-center"
              >
                Export CSV Spreadsheet
              </button>
            </div>
            <div className="text-[9px] font-mono text-slate-muted">
              Total persistent items: <strong>{entriesCount} check-ins</strong>
            </div>
          </div>

          <div className="space-y-3">
            <span className="font-bold text-rose-800 block">Wipe Local Database</span>
            <p className="text-2xs text-slate-muted leading-relaxed">
              Completely delete your account preferences, baseline details, and symptoms check-ins from this browser cache. This action is **permanent**.
            </p>

            {!confirmWipe ? (
              <button
                id="profile_wipe_data_trigger"
                onClick={() => setConfirmWipe(true)}
                className="py-1.5 px-4 bg-rose-50 border border-rose-200 text-rose-700 text-2xs font-bold rounded-xl transition-all"
              >
                Wipe Browser Database
              </button>
            ) : (
              <div className="space-y-2 p-3 bg-white border border-rose-200 rounded-xl max-w-xs">
                <p className="text-[10px] text-rose-800 font-bold leading-normal">
                  Are you entirely certain? This deletes all history forever.
                </p>
                <div className="flex space-x-2">
                  <button
                    id="profile_wipe_data_confirm"
                    onClick={() => {
                      onWipeData();
                      setConfirmWipe(false);
                    }}
                    className="flex-1 py-1.5 bg-rose-700 hover:bg-rose-800 text-white text-[10px] font-bold rounded-lg"
                  >
                    Confirm Wipe
                  </button>
                  <button
                    id="profile_wipe_data_cancel"
                    onClick={() => setConfirmWipe(false)}
                    className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
