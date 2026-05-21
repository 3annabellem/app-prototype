import React, { useState, useEffect, useRef } from 'react';
import { UserSetup, SymptomLogEntry, DEFAULT_QUESTIONS } from '../types';
import { Calendar, Heart, Play, Square, ChevronRight, Activity, CloudSun, Check, Sparkles, Smartphone } from 'lucide-react';

interface HomeProps {
  setup: UserSetup;
  onNavigate: (page: string) => void;
  entries: SymptomLogEntry[];
}

export default function Home({ setup, entries, onNavigate }: HomeProps) {
  const [hasLoggedToday, setHasLoggedToday] = useState(false);
  
  // Guided breathing widget states
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathState, setBreathState] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Rest');
  const [breathTimer, setBreathTimer] = useState(4);
  const breathIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const loggedToday = entries.some(entry => entry.date === todayStr);
    setHasLoggedToday(loggedToday);
  }, [entries]);

  // Box Breathing pacing loops (Vagus nerve stimulation)
  useEffect(() => {
    if (breathingActive) {
      setBreathState('Inhale');
      setBreathTimer(4);

      breathIntervalRef.current = setInterval(() => {
        setBreathTimer((prev) => {
          if (prev <= 1) {
            setBreathState((currentState) => {
              switch (currentState) {
                case 'Inhale':
                  return 'Hold';
                case 'Hold':
                  return 'Exhale';
                case 'Exhale':
                  return 'Rest';
                case 'Rest':
                  return 'Inhale';
                default:
                  return 'Inhale';
              }
            });
            return 4; // 4 seconds interval
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (breathIntervalRef.current) {
        clearInterval(breathIntervalRef.current);
      }
      setBreathState('Rest');
      setBreathTimer(0);
    }

    return () => {
      if (breathIntervalRef.current) {
        clearInterval(breathIntervalRef.current);
      }
    };
  }, [breathingActive]);

  const recentEntries = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  const getComfortMessage = () => {
    if (entries.length === 0) {
      return "Welcome. Let's record your initial everyday health check-in to start mapping trends.";
    }
    if (hasLoggedToday) {
      return `Welcome, ${setup.name}. Today's health records are registered. Your data points are logged securely.`;
    }
    return `Welcome back, ${setup.name}. Take a comfortable breath and complete your check-in journal whenever you feel ready.`;
  };

  // Safe defaults if fields are missing on setup
  const baselines = setup.baselines || {};
  const appleConnected = setup.appleHealthConnected || false;
  const weatherEnabled = setup.passiveLogWeather || false;
  const foodEnabled = setup.foodTrackerEnabled || false;
  const customCount = setup.customQuestions?.length || 0;

  return (
    <div className="space-y-12 animate-fadeIn text-charcoal-deep">
      
      {/* Human, Minimalist Header & Welcome Message - No Gradients */}
      <div className="space-y-4 max-w-3xl">
        <div className="flex items-center space-x-2 text-[10px] font-mono tracking-widest text-[#5C5259] uppercase font-bold">
          <Activity className="w-3 h-3 text-slate-muted" />
          <span>Active Daily Log Profile</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight font-display text-charcoal-deep">
          Hello, {setup.name}
        </h1>
        <p className="text-sm text-slate-muted leading-relaxed max-w-2xl">
          {getComfortMessage()}
        </p>
        
        <div className="pt-2 flex flex-wrap gap-4">
          {!hasLoggedToday ? (
            <button
              id="home_log_symptoms_action"
              onClick={() => onNavigate('log')}
              className="py-3 px-5 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep font-bold rounded-2xl transition-all flex items-center space-x-1.5 shadow-xs"
            >
              <span>Add Symptom Log Entry</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="py-2.5 px-4 bg-vanilla-custard border border-cotton-rose/30 text-charcoal-deep text-xs font-bold rounded-2xl flex items-center space-x-2">
              <Check className="w-4 h-4 text-slate-muted" />
              <span>Today's Log Complied</span>
            </div>
          )}
          <button
            id="home_chat_action"
            onClick={() => onNavigate('chat')}
            className="py-3 px-5 bg-white border border-cotton-rose text-charcoal-deep font-bold rounded-2xl transition-all"
          >
            Consult AI Companion
          </button>
        </div>
      </div>

      {/* Main Grid - Less dividing boxes, letting objects sit naturally */}
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Established Baselines Column - Pure data on canvas */}
        <div className="space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
            Configured Baselines
          </h3>
          
          <div className="space-y-3.5 pl-1">
            {DEFAULT_QUESTIONS.filter(q => q.id in baselines).map(q => {
              const baseValue = baselines[q.id];
              const maxVal = q.type === 'scale10' ? 10 : 5;
              return (
                <div key={q.id} className="flex justify-between items-center text-xs">
                  <span className="text-slate-muted font-medium">{q.label}</span>
                  <span className="font-mono font-bold text-charcoal-deep">
                    {baseValue} / {maxVal}
                  </span>
                </div>
              );
            })}
            
            {/* Custom track list status */}
            <div className="border-t border-cotton-rose/20 pt-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-muted font-medium">Custom Tracker Count</span>
                <span className="font-mono font-bold">{customCount} active</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-muted font-medium">Food Tracker Module</span>
                <span className="font-mono font-bold">{foodEnabled ? "Enabled" : "Off"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Guided Breathing Pacing sequence - Sits elegantly on the canvas */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
            Somatic Pacing Rest
          </h3>
          
          <div className="flex flex-col sm:flex-row items-center sm:space-x-12 space-y-6 sm:space-y-0 py-2">
            
            {/* Visual pacing guide */}
            <div className="shrink-0">
              <div 
                className={`relative w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all duration-[4000ms] ease-in-out border ${
                  !breathingActive 
                    ? 'border-cotton-rose/40 bg-white/60 scale-95'
                    : breathState === 'Inhale' 
                    ? 'border-powder-blush scale-105 bg-cotton-rose/30 ring-6 ring-cotton-rose/10'
                    : breathState === 'Hold'
                    ? 'border-vanilla-custard scale-105 bg-vanilla-custard/40 ring-6 ring-vanilla-custard/20'
                    : breathState === 'Exhale'
                    ? 'border-cotton-rose scale-95 bg-white/40 ring-3 ring-cotton-rose/20'
                    : 'border-slate-muted/20 scale-90 bg-white'
                }`}
              >
                <span className="text-[9px] text-slate-muted font-mono tracking-wider">
                  {breathingActive ? `Box Cycle` : 'Ready'}
                </span>
                <span className="text-xs font-bold text-charcoal-deep text-center font-mono uppercase tracking-wider mt-0.5">
                  {breathingActive ? breathState : 'Pacing Input'}
                </span>
                {breathingActive && (
                  <span className="text-md font-mono font-black text-charcoal-deep mt-0.5">{breathTimer}s</span>
                )}
              </div>
            </div>

            {/* Explanatory description and active controls */}
            <div className="space-y-4 flex-1">
              <p className="text-xs text-slate-muted leading-relaxed">
                Slow, structured box breathing (4s Inhale, 4s Hold, 4s Exhale, 4s Rest) activates vagal tone, dampening threat cues and decreasing overall autonomic physical sensitivity. This helps with complex central sensitization patterns.
              </p>
              
              <div className="flex space-x-2">
                {!breathingActive ? (
                  <button
                    id="breathing_start_btn"
                    onClick={() => setBreathingActive(true)}
                    className="py-2.5 px-4 bg-cotton-rose hover:bg-powder-blush text-charcoal-deep text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Begin Guided Pacing</span>
                  </button>
                ) : (
                  <button
                    id="breathing_stop_btn"
                    onClick={() => setBreathingActive(false)}
                    className="py-2.5 px-4 bg-charcoal-deep hover:bg-charcoal-deep/90 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>End Practice</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Sync Services Status row - Clean status rows without heavy boxes */}
      <div className="border-t border-cotton-rose/20 pt-8 space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-widest text-slate-muted font-bold">
          Passive Integrations Status
        </h3>
        <div className="grid sm:grid-cols-3 gap-6">
          
          <div className="flex items-start space-x-3 text-xs">
            <Smartphone className="w-4 h-4 text-[#5C5259] mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold block">Apple Health Sync</span>
              <span className="text-[10px] text-slate-muted block">
                {appleConnected ? "Linked (Sourcing Sleep & Heart Rates)" : "Not Connected - Sync on Profile"}
              </span>
            </div>
          </div>

          <div className="flex items-start space-x-3 text-xs">
            <CloudSun className="w-4 h-4 text-[#5C5259] mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold block">Weather Sourcing</span>
              <span className="text-[10px] text-slate-muted block">
                {weatherEnabled ? "Linked (Tracking Barometric Shifts)" : "Not Connected - Toggle in settings"}
              </span>
            </div>
          </div>

          <div className="flex items-start space-x-3 text-xs">
            <Heart className="w-4 h-4 text-[#5C5259] mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold block">Consistency Streak</span>
              <span className="text-[10px] text-slate-muted block">
                {setup.streak > 0 ? `${setup.streak} day recording habit active` : "Zero logs registered"}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Recent Log History Lists */}
      <div className="space-y-6 pt-4 border-t border-cotton-rose/20">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center space-y-2 sm:space-y-0">
          <h2 className="text-lg font-bold text-charcoal-deep">Your Recent Symptom Check-ins</h2>
          <button
            id="home_history_navigation_btn"
            onClick={() => onNavigate('log')}
            className="text-xs text-slate-muted hover:text-charcoal-deep font-bold flex items-center space-x-1"
          >
            <span>Review Full History & Edit Logs</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentEntries.length === 0 ? (
          <div className="py-12 bg-white/30 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
            <Calendar className="w-8 h-8 text-slate-muted mx-auto" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-charcoal-deep">No Tracked History</h3>
              <p className="text-xs text-slate-muted max-w-sm mx-auto leading-relaxed">
                Log symptoms to establish records and visualize trends.
              </p>
            </div>
            <button
              id="home_first_log_btn"
              onClick={() => onNavigate('log')}
              className="px-4 py-2 bg-cotton-rose text-charcoal-deep hover:bg-powder-blush text-xs font-bold rounded-2xl transition-all"
            >
              Add First Health Check-In
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-3">
            {recentEntries.map((entry) => {
              const ratingsList = Object.entries(entry.ratings).filter(([key]) => key !== 'symptomAreas' && key !== 'symptom_areas' && key !== 'painAreas');

              return (
                <div 
                  key={entry.id} 
                  className="bg-white/70 p-5 rounded-2xl border border-cotton-rose/25 hover:border-cotton-rose hover:bg-white transition-all cursor-pointer flex flex-col justify-between space-y-3"
                  onClick={() => onNavigate('log')}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between border-b border-cotton-rose/10 pb-2">
                      <span className="text-xs font-mono font-bold text-slate-muted">
                        {new Date(entry.date + 'T00:00:00').toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          weekday: 'short'
                        })}
                      </span>
                    </div>

                    {ratingsList.length > 0 && (
                      <div className="space-y-1">
                        {ratingsList.slice(0, 4).map(([key, value]) => {
                          const question = DEFAULT_QUESTIONS.find(it => it.id === key);
                          const cleanLabel = question ? question.label : key.replace(/([A-Z])/g, ' $1');
                          return (
                            <div key={key} className="flex justify-between items-center text-[11px]">
                              <span className="text-slate-muted truncate max-w-[130px]">{cleanLabel}</span>
                              <span className="font-mono font-bold text-charcoal-deep">
                                {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                              </span>
                            </div>
                          );
                        })}
                        
                        {entry.foodDiary && (
                          <div className="text-[10px] text-slate-muted truncate pt-1 border-t border-cotton-rose/10">
                            <strong>Meals Logged</strong>: {entry.foodDiary}
                          </div>
                        )}
                      </div>
                    )}

                    {entry.notes && (
                      <p className="text-[11px] text-slate-muted italic line-clamp-1 border-t border-cotton-rose/15 pt-2">
                        "{entry.notes}"
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
