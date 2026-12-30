import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { getMainPageSections } from '../utils/portfolioLogic';
import {
  AboutSection,
  AchievementsSection,
  CertificationsSection,
  ContactSection,
  CoursesSection,
  EducationSection,
  ExperienceSection,
  HeroSection,
  MySkillsSection,
  ResumeBannerSection,
  TechnicalCapabilitiesSection,
} from '../components/PortfolioSections';

export function HomePage() {
  const { sections } = usePortfolio();
  const ordered = getMainPageSections(sections);

  return (
    <main>
      {ordered.map((sec) => {
        switch (sec.key) {
          case 'hero':
            return <HeroSection key={sec.id} />;
          case 'about':
            return <AboutSection key={sec.id} section={sec} />;
          case 'skills':
            return sec.id === 'sec_my_skills' ? (
              <MySkillsSection key={sec.id} section={sec} />
            ) : (
              <TechnicalCapabilitiesSection key={sec.id} section={sec} />
            );
          case 'experience':
            return <ExperienceSection key={sec.id} section={sec} />;
          case 'certifications':
            return <CertificationsSection key={sec.id} section={sec} />;
          case 'courses':
            return <CoursesSection key={sec.id} section={sec} />;
          case 'education':
            return <EducationSection key={sec.id} section={sec} />;
          case 'achievements':
            return <AchievementsSection key={sec.id} section={sec} />;
          case 'resume':
            return <ResumeBannerSection key={sec.id} section={sec} />;
          case 'contact':
            return <ContactSection key={sec.id} section={sec} />;
          default:
            return null;
        }
      })}
    </main>
  );
}
