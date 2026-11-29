import {
  DEFAULT_SITE_CONFIG,
  PROJECTS,
  ProjectItem,
  SKILLS,
  SiteConfigData,
  SkillItem,
  TIMELINE,
  TimelineEntry,
} from '../data/portfolio';

export function downloadDeveloperResume(
  config: SiteConfigData = DEFAULT_SITE_CONFIG,
  projects: ProjectItem[] = PROJECTS,
  skills: SkillItem[] = SKILLS,
  timeline: TimelineEntry[] = TIMELINE,
): void {
  const skillsByCategory = (['Frontend', 'Backend', 'Databases', 'Generative AI'] as const)
    .map((category) => {
      const items = skills
        .filter((s) => s.category === category)
        .map((s) => s.name)
        .join(', ');
      return items ? `${category}: ${items}` : '';
    })
    .filter(Boolean)
    .join('\n');

  const projectLines = projects
    .map(
      (p) =>
        `• ${p.title} (${p.year}) — ${p.stack.join(', ')}\n  ${p.summary}\n  Architecture: ${p.architectureNote}`,
    )
    .join('\n\n');

  const timelineLines = timeline
    .map(
      (t) =>
        `• ${t.title} | ${t.organization} (${t.period})\n  ${t.summary}\n  ${t.highlights.map((h) => `- ${h}`).join('\n  ')}`,
    )
    .join('\n\n');

  const resumeContent = `${config.name.toUpperCase()}
${config.role} · ${config.degree}
Email: ${config.email}
GitHub: ${config.github}
LinkedIn: ${config.linkedin}
Location: ${config.location}

SUMMARY
${config.bio}

TECHNICAL SKILLS
${skillsByCategory}

FEATURED PROJECTS
${projectLines}

EDUCATION & EXPERIENCE
${timelineLines}
`;

  const blob = new Blob([resumeContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${config.name.replace(/\s+/g, '_')}_Resume.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
