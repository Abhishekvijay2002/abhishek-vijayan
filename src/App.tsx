/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AdminPanel } from './components/AdminPanel';
import { ContactFooter } from './components/ContactFooter';
import { CustomSectionRenderer } from './components/CustomSectionRenderer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection, TimelineSection } from './components/SkillsTimelineSection';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';

function PortfolioContent() {
  const { sections } = usePortfolio();

  const visibleMainSections = sections.filter(
    (s) => s.visible && s.builtinKey !== 'contact',
  );
  const contactSection = sections.find((s) => s.builtinKey === 'contact');
  const showContactBody = contactSection ? contactSection.visible : true;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <Navbar />
      <main>
        {visibleMainSections.map((sec) => {
          if (sec.kind === 'builtin') {
            if (sec.builtinKey === 'hero') return <HeroSection key={sec.id} />;
            if (sec.builtinKey === 'projects') {
              return <ProjectsSection key={sec.id} section={sec} />;
            }
            if (sec.builtinKey === 'skills') {
              return <SkillsSection key={sec.id} section={sec} />;
            }
            if (sec.builtinKey === 'timeline') {
              return <TimelineSection key={sec.id} section={sec} />;
            }
          }
          return <CustomSectionRenderer key={sec.id} section={sec} />;
        })}
      </main>
      <ContactFooter section={contactSection} showContactBody={showContactBody} />
      <AdminPanel />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <PortfolioContent />
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
