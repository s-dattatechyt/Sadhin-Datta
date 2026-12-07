import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { sortSections } from '../utils/portfolioLogic';
import {
  AboutSection,
  CertificationsSection,
  ContactSection,
  EducationAndAchievementsSection,
  ExperienceSection,
  FeaturedBlogSection,
  FeaturedProjectsSection,
  HeroSection,
  ResumeBannerSection,
  SkillsSection,
} from '../components/PortfolioSections';

export function HomePage() {
  const { sections } = usePortfolio();
  const ordered = sortSections(sections).filter((s) => s.enabled);

  const eduSec = ordered.find((s) => s.key === 'education');
  const achSec = ordered.find((s) => s.key === 'achievements');
  let renderedEduAchPair = false;

  return (
    <main>
      {ordered.map((sec) => {
        switch (sec.key) {
          case 'hero':
            return <HeroSection key={sec.id} />;
          case 'about':
            return <AboutSection key={sec.id} section={sec} />;
          case 'skills':
            return <SkillsSection key={sec.id} section={sec} />;
          case 'experience':
            return <ExperienceSection key={sec.id} section={sec} />;
          case 'projects':
            return <FeaturedProjectsSection key={sec.id} section={sec} />;
          case 'certifications':
            return <CertificationsSection key={sec.id} section={sec} />;
          case 'education':
          case 'achievements':
            if (renderedEduAchPair) return null;
            renderedEduAchPair = true;
            return (
              <EducationAndAchievementsSection
                key="edu-ach-pair"
                educationSection={eduSec}
                achievementsSection={achSec}
              />
            );
          case 'blog':
            return <FeaturedBlogSection key={sec.id} section={sec} />;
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
