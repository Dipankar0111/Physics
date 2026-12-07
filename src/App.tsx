import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { APPLIED_PHYSICS_DATA } from './data/physicsData';
import { HeroPhysicsStage } from './components/HeroPhysicsStage';
import { PhysicsWorkspace } from './components/PhysicsWorkspace';

export function App() {
  const [activeSection, setActiveSection] = useState<'chapters' | 'equations' | 'practice'>(
    'chapters'
  );
  const [tutorOpen, setTutorOpen] = useState(true);

  const jumpToSection = (section: 'chapters' | 'equations' | 'practice') => {
    setActiveSection(section);
    const el = document.getElementById('workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#141414]">
      {/* Minimal Editorial Top Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-[#141414]/15 bg-[#F6F2E9]/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <a href="#" className="flex items-baseline gap-2.5 group">
            <span className="font-serif-display text-2xl font-bold tracking-tight text-[#141414]">
              Principia
            </span>
            <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#57524A]">
              Sem I • 16 Units
            </span>
          </a>

          <nav className="flex items-center gap-1 sm:gap-2">
            {(
              [
                { id: 'chapters', label: 'Chapters' },
                { id: 'equations', label: 'Equations' },
                { id: 'practice', label: 'Practice' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] transition-colors ${
                  activeSection === item.id
                    ? 'bg-[#141414] text-[#F6F2E9]'
                    : 'text-[#57524A] hover:text-[#141414] hover:bg-[#EDE6D6]/60'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                if (activeSection !== 'chapters') {
                  jumpToSection('chapters');
                  setTutorOpen(true);
                } else {
                  setTutorOpen((v) => !v);
                }
              }}
              title="Toggle Groq AI Physics Tutor"
              className={`ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.1em] border transition-colors ${
                tutorOpen && activeSection === 'chapters'
                  ? 'border-[#B8332A] bg-[#B8332A] text-[#FBF9F4]'
                  : 'border-[#141414]/20 bg-[#FBF9F4] text-[#141414] hover:border-[#141414]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span className="hidden md:inline">AI Tutor</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Stage: Hand Catching Apple + Floating & Scattering Equations */}
      <HeroPhysicsStage onExploreClick={() => jumpToSection('chapters')} />

      {/* Content & Study Workspace */}
      <PhysicsWorkspace
        dataset={APPLIED_PHYSICS_DATA}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        tutorOpen={tutorOpen}
        onToggleTutor={() => setTutorOpen((v) => !v)}
      />

      {/* Editorial Footer */}
      <footer className="border-t border-[#141414]/15 bg-[#EDE6D6]/40 py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tech text-[#57524A]">
          <span>Principia • Applied Physics Semester 1 Master Guide (16 Units)</span>
          <span>Data source: src/data/physicsData.ts</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
