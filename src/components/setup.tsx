import React, { useState } from 'react';
import { DEFAULT_QUESTIONS, UserSetup, CustomQuestion, LogQuestion } from '../types';
import { Heart, Check, User, ChevronRight, Plus, Trash2, Activity, CloudSun, Smartphone, Utensils, Info } from 'lucide-react';

interface SetupProps {
  onSetupComplete: (setup: UserSetup) => void;
}

export default function Setup({ onSetupComplete }: SetupProps) {
  const [userName, setUserName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['pain', 'fatigue', 'brainFog', 'sleepQuality']);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  // Custom Tracking questions state
  const [customQuestions, setCustomQuestions] = useState<CustomQuestion[]>([]);
  const [newQuestionText, setNewQuestionText] = useState('');

  // Baselines for relevant scale symptoms
  const [baselines, setBaselines] = useState<Record<string, number>>({
    pain: 4,
    fatigue: 5,
    brainFog: 3,
    activityLevel: 3,
    sleepQuality: 3,
    orthostaticLog: 2,
    mood: 3,
  });

  // Integrations & Food
  const [appleHealthConnected, setAppleHealthConnected] = useState(false);
  const [passiveLogWeather, setPassiveLogWeather] = useState(false);
  const [foodTrackerEnabled, setFoodTrackerEnabled] = useState(false);

  const toggleQuestion = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 1) {
        setError('Please keep at least one tracking variable selected.');
        return;
      }
      setSelectedIds(selectedIds.filter(qId => qId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
      setError('');
    }
  };

  const handleAddCustomQuestion = () => {
    if (!newQuestionText.trim()) return;
    const newQ: CustomQuestion = {
      id: 'custom_' + Date.now().toString(36),
      label: newQuestionText.trim(),
      type: 'boolean', // default to direct yes/no tracking (e.g., "Took a shower")
      category: 'Custom Tracker',
    };
    setCustomQuestions([...customQuestions, newQ]);
    setNewQuestionText('');
  };

  const handleRemoveCustomQuestion = (id: string) => {
    setCustomQuestions(customQuestions.filter(q => q.id !== id));
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!userName.trim()) {
        setError('Please enter a display name so we can focus your dashboard.');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (selectedIds.length === 0) {
        setError('Please select at least one core variable.');
        return;
      }
      setError('');
      setStep(3); // Go to Baselines Step
    } else if (step === 3) {
      setStep(4); // Go to Integrations & Custom Trackers Step
    }
  };

  const handleFinish = () => {
    const initialSetup: UserSetup = {
      name: userName.trim(),
      selectedQuestionIds: selectedIds,
      streak: 0,
      lastLoggedDate: null,
      onboarded: true,
      remindersEnabled: true,
      reminderTime: '20:00',
      baselines,
      appleHealthConnected,
      passiveLogWeather,
      foodTrackerEnabled,
      customQuestions,
    };

    onSetupComplete(initialSetup);
  };

  return (
    <div className="min-h-screen bg-lavender-blush flex items-center justify-center p-4 selection:bg-cotton-rose selection:text-charcoal-deep">
      <div className="max-w-xl w-full py-8 px-6 sm:px-10 space-y-8 text-charcoal-deep animate-fadeIn">
        
        {/* Progress tracker lines (no borders, simple and living on page) */}
        <div className="flex justify-between items-center text-[10px] font-mono tracking-widest text-[#5C5259] uppercase font-bold">
          <span>Patient Intake</span>
          <span>Step {step} of 4</span>
        </div>
        
        <div className="h-0.5 bg-cotton-rose/20 w-full rounded-full overflow-hidden">
          <div 
            className="h-full bg-powder-blush transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Content Area */}
        {step === 1 && (
          <div className="space-y-8">
            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold font-display tracking-tight text-charcoal-deep">
                Compassionate Health Companion
              </h1>
              <p className="text-sm text-slate-muted leading-relaxed">
                Welcome to Baymini. We facilitate tracking complex symptoms, neurological fatigue, autonomic shifts, and everyday habits for multi-system conditions.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-2xs font-mono uppercase tracking-wider text-charcoal-deep font-bold">
                Your Name list or Friendly Nickname
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-muted">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="setup_name_input"
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => {
                    setUserName(e.target.value);
                    setError('');
                  }}
                  placeholder="Annabelle..."
                  className="w-full pl-11 pr-4 py-3.5 bg-white border border-cotton-rose rounded-2xl focus:outline-none focus:ring-1 focus:ring-powder-blush text-sm text-charcoal-deep placeholder:text-slate-muted/50"
                />
              </div>
              {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
            </div>

            <button
              id="setup_next_btn"
              onClick={handleNextStep}
              className="w-full py-4 px-6 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep font-bold rounded-2xl transition-all flex items-center justify-center space-x-2 shadow-sm"
            >
              <span>Choose health dimensions</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold font-display tracking-tight text-charcoal-deep">
                What would you like to log?
              </h1>
              <p className="text-sm text-slate-muted">
                Select variables that correspond to your chronic pattern. You can change these preferences anytime on your profile.
              </p>
            </div>

            {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2 py-2">
              {Array.from(new Set(DEFAULT_QUESTIONS.map(q => q.category))).map((category) => (
                <div key={category} className="space-y-1.5">
                  <h3 className="text-2xs font-mono uppercase tracking-wide text-powder-blush font-bold pl-1 pt-2">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {DEFAULT_QUESTIONS.filter(q => q.category === category).map((q) => {
                      const isSelected = selectedIds.includes(q.id);
                      return (
                        <button
                          id={`setup_toggle_${q.id}`}
                          key={q.id}
                          onClick={() => toggleQuestion(q.id)}
                          className={`w-full flex items-start text-left p-3.5 rounded-2xl border transition-all ${
                            isSelected
                              ? 'bg-cotton-rose border-cotton-rose text-charcoal-deep font-medium'
                              : 'bg-white/80 border-cotton-rose/20 hover:border-cotton-rose text-slate-muted'
                          }`}
                        >
                          <div className="mr-3 mt-0.5 shrink-0">
                            <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                              isSelected ? 'bg-charcoal-deep border-charcoal-deep text-white' : 'border-cotton-rose/40 bg-white'
                            }`}>
                              {isSelected && <Check className="w-3 h-3 stroke-[3.5px]" />}
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-charcoal-deep">{q.label}</h4>
                            <p className="text-[10px] text-slate-muted/90 mt-0.5 line-clamp-2">{q.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                id="setup_back_to_1"
                onClick={() => setStep(1)}
                className="w-1/3 py-3.5 px-4 bg-white border border-cotton-rose text-charcoal-deep font-semibold rounded-2xl hover:bg-white/50 transition-all text-xs"
              >
                Back
              </button>
              <button
                id="setup_next_to_3"
                onClick={handleNextStep}
                className="w-2/3 py-3.5 px-6 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep font-bold rounded-2xl transition-all flex items-center justify-center space-x-2"
              >
                <span>Define typical baselines</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold font-display tracking-tight text-charcoal-deep">
                Your typical baselines
              </h1>
              <p className="text-sm text-slate-muted">
                Establishing average, customized reference baselines helps us map flares relative to your personal everyday state.
              </p>
            </div>

            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-2 py-1">
              {['pain', 'fatigue', 'brainFog', 'activityLevel', 'sleepQuality', 'orthostaticLog', 'mood']
                .filter(id => selectedIds.includes(id))
                .map((id) => {
                  const q = DEFAULT_QUESTIONS.find(item => item.id === id);
                  if (!q) return null;
                  const isScale10 = q.type === 'scale10';
                  const maxVal = isScale10 ? 10 : 5;
                  const currentValue = baselines[id] || 3;

                  return (
                    <div key={id} className="space-y-2 py-2">
                      <div className="flex justify-between items-baseline">
                        <label className="text-xs font-bold text-charcoal-deep">{q.label}</label>
                        <span className="text-xs font-mono font-bold text-slate-muted">
                          Typical: {currentValue} / {maxVal}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-muted">{q.subtitle}</p>
                      
                      <div className="flex items-center space-x-2.5">
                        <input
                          type="range"
                          min="1"
                          max={maxVal}
                          value={currentValue}
                          onChange={(e) => setBaselines({
                            ...baselines,
                            [id]: parseInt(e.target.value)
                          })}
                          className="w-full h-1.5 bg-cotton-rose/30 rounded-lg appearance-none cursor-pointer accent-powder-blush"
                        />
                      </div>
                    </div>
                  );
                })}
              
              {selectedIds.filter(id => ['pain', 'fatigue', 'brainFog', 'activityLevel', 'sleepQuality', 'orthostaticLog', 'mood'].includes(id)).length === 0 && (
                <div className="text-center py-6 text-xs text-slate-muted">
                  No adjustable scale tracker was selected. You can proceed directly.
                </div>
              )}
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                id="setup_back_to_2"
                onClick={() => setStep(2)}
                className="w-1/3 py-3.5 px-4 bg-white border border-cotton-rose text-charcoal-deep font-semibold rounded-2xl hover:bg-white/50 transition-all text-xs"
              >
                Back
              </button>
              <button
                id="setup_next_to_4"
                onClick={handleNextStep}
                className="w-2/3 py-3.5 px-6 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep font-bold rounded-2xl transition-all flex items-center justify-center space-x-2"
              >
                <span>Integrations & Customizations</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold font-display tracking-tight text-charcoal-deep">
                Integrations & Custom Tracks
              </h1>
              <p className="text-sm text-slate-muted">
                Choose to connect external platforms, trace specific custom activities (like taking a shower), or track food details.
              </p>
            </div>

            <div className="space-y-6 max-h-[380px] overflow-y-auto pr-2 py-1">
              
              {/* Custom Trackers creator */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-powder-blush font-bold pl-0.5">
                  Track dynamic daily events
                </h3>
                <p className="text-[11px] text-slate-muted">
                  Add questions you want to toggle yes/no everyday. Examples: "Took warm morning shower", "Took vitamins", "Did core pacing rests".
                </p>
                
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    placeholder="e.g. Took my afternoon medicine"
                    className="flex-1 px-3 py-2 bg-white border border-cotton-rose/30 rounded-xl text-xs text-charcoal-deep focus:outline-none focus:border-cotton-rose"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomQuestion}
                    className="p-2.5 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep rounded-xl transition-all flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {customQuestions.length > 0 && (
                  <div className="space-y-1.5 pt-1.5">
                    {customQuestions.map(q => (
                      <div key={q.id} className="flex justify-between items-center bg-white/50 px-3 py-2 rounded-xl border border-cotton-rose/10">
                        <span className="text-xs text-charcoal-deep">{q.label}</span>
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
                )}
              </div>

              {/* Food Diary Selector */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-powder-blush font-bold pl-0.5">
                  Food & Trigger Diary
                </h3>
                <label className="flex items-start space-x-3 p-3.5 bg-white/70 hover:bg-white rounded-2xl border border-cotton-rose/20 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={foodTrackerEnabled}
                    onChange={(e) => setFoodTrackerEnabled(e.target.checked)}
                    className="mt-1 h-4 w-4 bg-white border-cotton-rose text-charcoal-deep rounded cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-charcoal-deep block">Active Meal Tracker</span>
                    <span className="text-[10px] text-slate-muted block mt-0.5">Adds a dedicated food log to track breakfast, dinner, or custom diet triggers.</span>
                  </div>
                </label>
              </div>

              {/* Passive Services pairing */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-powder-blush font-bold pl-0.5">
                  Health Services & Passive Tracking
                </h3>
                
                <div className="space-y-2">
                  <label className="flex items-start space-x-3 p-3.5 bg-white/70 hover:bg-white rounded-2xl border border-cotton-rose/20 cursor-pointer transition-all">
                    <input
                      type="checkbox"
                      checked={appleHealthConnected}
                      onChange={(e) => setAppleHealthConnected(e.target.checked)}
                      className="mt-1 h-4 w-4 bg-white border-cotton-rose text-charcoal-deep rounded cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-slate-muted" />
                        <span className="text-xs font-bold text-charcoal-deep block">Pair with Apple Health / Google Fit</span>
                      </div>
                      <span className="text-[10px] text-slate-muted block mt-0.5">Automatically pull sleep metrics (hours) and passive exercise activity (minutes) so you don't have to input them manually.</span>
                    </div>
                  </label>

                  <label className="flex items-start space-x-3 p-3.5 bg-white/70 hover:bg-white rounded-2xl border border-cotton-rose/20 cursor-pointer transition-all">
                    <input
                      type="checkbox"
                      checked={passiveLogWeather}
                      onChange={(e) => setPassiveLogWeather(e.target.checked)}
                      className="mt-1 h-4 w-4 bg-white border-cotton-rose text-charcoal-deep rounded cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-1.5">
                        <CloudSun className="w-3.5 h-3.5 text-slate-muted" />
                        <span className="text-xs font-bold text-charcoal-deep block">Passive Atmospheric Sourcing</span>
                      </div>
                      <span className="text-[10px] text-slate-muted block mt-0.5">Logs the local barometric pressure and temperature in your area to find trends with sudden weather-triggered flares.</span>
                    </div>
                  </label>
                </div>
              </div>

            </div>

            <div className="flex space-x-3 pt-2">
              <button
                id="setup_back_to_3"
                onClick={() => setStep(3)}
                className="w-1/3 py-3.5 px-4 bg-white border border-cotton-rose text-charcoal-deep font-semibold rounded-2xl hover:bg-white/50 transition-all text-xs"
              >
                Back
              </button>
              <button
                id="setup_finish_btn"
                onClick={handleFinish}
                className="w-2/3 py-3.5 px-6 bg-charcoal-deep hover:bg-charcoal-deep/90 text-white font-bold rounded-2xl transition-all flex items-center justify-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Start logging health</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
