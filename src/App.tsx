import React, { useState, useEffect } from 'react';
import { UserSetup, SymptomLogEntry } from './types';
import Setup from './components/setup';
import Home from './components/home';
import Log from './components/log';
import Chat from './components/chat';
import Report from './components/report';
import Profile from './components/profile';
import { Heart, Home as HomeIcon, ClipboardList, MessageCircle, BarChart3, Settings, Flame } from 'lucide-react';

export default function App() {
  const [setup, setSetup] = useState<UserSetup | null>(null);
  const [entries, setEntries] = useState<SymptomLogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    const rawSetup = localStorage.getItem('baymini_setup_info');
    const rawLogs = localStorage.getItem('baymini_symptom_logs');

    if (rawSetup) {
      try {
        setSetup(JSON.parse(rawSetup));
      } catch (e) {
        console.error('Failed to parse setup configuration', e);
      }
    }

    if (rawLogs) {
      try {
        setEntries(JSON.parse(rawLogs));
      } catch (e) {
        console.error('Failed to parse logs records', e);
      }
    }
  }, []);

  // 2. Handle setup completion onboarding
  const handleSetupComplete = (newSetup: UserSetup) => {
    setSetup(newSetup);
    localStorage.setItem('baymini_setup_info', JSON.stringify(newSetup));
  };

  // 3. Handle adding index log
  const handleAddEntry = (entry: SymptomLogEntry) => {
    const nextEntries = [entry, ...entries];
    setEntries(nextEntries);
    localStorage.setItem('baymini_symptom_logs', JSON.stringify(nextEntries));

    // Calculate logging streak consistency
    if (setup) {
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      let nextStreak = setup.streak;

      if (setup.lastLoggedDate === yesterdayStr) {
        // Logged yesterday, increment streak
        nextStreak += 1;
      } else if (setup.lastLoggedDate === todayStr) {
        // Already logged today, streak stays the same
      } else {
        // Missed yesterday, reset streak to 1
        nextStreak = 1;
      }

      const updatedSetup: UserSetup = {
        ...setup,
        streak: nextStreak,
        lastLoggedDate: entry.date,
      };

      setSetup(updatedSetup);
      localStorage.setItem('baymini_setup_info', JSON.stringify(updatedSetup));
    }
  };

  // 4. Handle edit entry
  const handleEditEntry = (updatedEntry: SymptomLogEntry) => {
    const nextEntries = entries.map(item => item.id === updatedEntry.id ? updatedEntry : item);
    setEntries(nextEntries);
    localStorage.setItem('baymini_symptom_logs', JSON.stringify(nextEntries));
  };

  // 5. Handle deleting entry
  const handleDeleteEntry = (entryId: string) => {
    const nextEntries = entries.filter(item => item.id !== entryId);
    setEntries(nextEntries);
    localStorage.setItem('baymini_symptom_logs', JSON.stringify(nextEntries));
  };

  // 6. Profile modifications update
  const handleUpdateSetup = (updatedSetup: UserSetup) => {
    setSetup(updatedSetup);
    localStorage.setItem('baymini_setup_info', JSON.stringify(updatedSetup));
  };

  // 7. Data wipe reset
  const handleWipeData = () => {
    localStorage.removeItem('baymini_setup_info');
    localStorage.removeItem('baymini_symptom_logs');
    localStorage.removeItem('baymini_chat_history');
    setSetup(null);
    setEntries([]);
    setActiveTab('home');
    window.location.reload();
  };

  // 8. Data Export CSV/JSON structures helper
  const handleExportData = (format: 'json' | 'csv') => {
    let fileContent = '';
    let fileName = `baymini_export_${new Date().toISOString().split('T')[0]}`;
    let mimeType = '';

    if (format === 'json') {
      fileContent = JSON.stringify(entries, null, 2);
      fileName += '.json';
      mimeType = 'application/json';
    } else {
      // Export to CSV spreadsheet Format
      // Gather keys dynamically
      const keys = ['Date', 'Notes', 'CreatedAt'];
      // We will include setup question titles
      const ratingKeys = setup?.selectedQuestionIds || [];
      const csvHeader = [...keys, ...ratingKeys].join(',');

      const csvRows = entries.map((e) => {
        const rowData = [
          e.date,
          `"${e.notes.replace(/"/g, '""')}"`,
          e.createdAt
        ];
        
        ratingKeys.forEach((key) => {
          let ratingValue = e.ratings[key];
          if (Array.isArray(ratingValue)) {
            ratingValue = `"${ratingValue.join('; ')}"`;
          } else if (typeof ratingValue === 'boolean') {
            ratingValue = ratingValue ? 'Yes' : 'No';
          } else if (ratingValue === undefined) {
            ratingValue = '';
          }
          rowData.push(String(ratingValue));
        });

        return rowData.join(',');
      });

      fileContent = [csvHeader, ...csvRows].join('\n');
      fileName += '.csv';
      mimeType = 'text/csv';
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Safe Onboarding checking render
  if (!setup || !setup.onboarded) {
    return <Setup onSetupComplete={handleSetupComplete} />;
  }

  // Navigation menu rendering helper
  const navItems = [
    { id: 'home', label: 'Dashboard', icon: HomeIcon },
    { id: 'log', label: 'Symptoms Log', icon: ClipboardList },
    { id: 'chat', label: 'Companion Chat', icon: MessageCircle },
    { id: 'report', label: 'Trend Report', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBFD] flex flex-col md:flex-row font-sans text-charcoal-deep">
      
      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-cotton-rose/20 shrink-0 flex flex-col justify-between">
        <div className="p-5.5 space-y-6">
          {/* Main App branding logo with consistent naming */}
          <div className="flex items-center space-x-2.5">
            <div className="bg-cotton-rose p-2.5 rounded-2xl shadow-xs text-charcoal-deep">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight font-display text-charcoal-deep">Baymini</h2>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-muted font-bold">Pain Companion</span>
            </div>
          </div>

          {/* Nav List */}
          <nav className="space-y-1.5 pt-2">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  id={`nav_btn_${item.id}`}
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full py-3 px-4 rounded-xl flex items-center space-x-3 text-xs sm:text-sm font-semibold transition-all duration-150 ${
                    isActive 
                      ? 'bg-cotton-rose/40 text-charcoal-deep border-l-[3.5px] border-cotton-rose rounded-l-none' 
                      : 'text-slate-muted hover:text-charcoal-deep'
                  }`}
                >
                  <IconComp className={`w-4 h-4 ${isActive ? 'text-charcoal-deep' : 'text-slate-muted'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer details */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-emerald-600/10" />
            <span className="text-xs font-mono font-bold text-slate-500 capitalize">{setup.name}</span>
          </div>
          {setup.streak > 0 && (
            <div className="flex items-center space-x-1.5 px-2 py-1 bg-amber-50 rounded-lg text-amber-700 text-2xs font-mono font-extrabold">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{setup.streak}d Streak</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main viewport area */}
      <main className="flex-1 p-5.5 sm:p-8 lg:p-10 overflow-y-auto max-w-7xl">
        {activeTab === 'home' && <Home setup={setup} entries={entries} onNavigate={setActiveTab} />}
        {activeTab === 'log' && (
          <Log
            setup={setup}
            entries={entries}
            onAddEntry={handleAddEntry}
            onEditEntry={handleEditEntry}
            onDeleteEntry={handleDeleteEntry}
          />
        )}
        {activeTab === 'chat' && <Chat setup={setup} entries={entries} />}
        {activeTab === 'report' && <Report setup={setup} entries={entries} />}
        {activeTab === 'profile' && (
          <Profile
            setup={setup}
            onUpdateSetup={handleUpdateSetup}
            onWipeData={handleWipeData}
            entriesCount={entries.length}
            onExportData={handleExportData}
          />
        )}
      </main>

    </div>
  );
}
