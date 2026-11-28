(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ResumeATS = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const ACTION_VERBS = [
    'built', 'designed', 'developed', 'engineered', 'implemented', 'optimized',
    'architected', 'deployed', 'reduced', 'improved', 'trained', 'evaluated',
    'automated', 'researched', 'published', 'launched', 'led', 'scaled'
  ];

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function evaluateResume(data = {}) {
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const phone = String(data.phone || '').trim();
    const links = String(data.links || '').trim();
    const objective = String(data.objective || '').trim();
    const education = String(data.education || '').trim();
    const skills = String(data.skills || '').trim();
    const experience = String(data.experience || '').trim();

    const breakdown = {
      contact: 0,      // max 20
      objective: 0,    // max 15
      education: 0,    // max 15
      skills: 0,       // max 20
      impact: 0        // max 30
    };
    const suggestions = [];

    if (name.length >= 2) breakdown.contact += 7;
    else suggestions.push('Add your full name.');

    if (EMAIL_RE.test(email)) breakdown.contact += 7;
    else suggestions.push('Add a valid email address.');

    if (phone.replace(/\D/g, '').length >= 7) breakdown.contact += 3;
    else suggestions.push('Include a reachable phone number.');

    if (/github\.com|linkedin\.com|https?:\/\//i.test(links)) breakdown.contact += 3;
    else suggestions.push('Add a GitHub, LinkedIn, or portfolio URL.');

    if (objective.length >= 40) breakdown.objective = 15;
    else if (objective.length > 0) {
      breakdown.objective = 8;
      suggestions.push('Expand your summary/objective to 40+ characters with target role focus.');
    } else {
      suggestions.push('Add a concise career summary or research objective.');
    }

    if (education.length >= 20) breakdown.education = 15;
    else if (education.length > 0) {
      breakdown.education = 8;
      suggestions.push('Include degree, institution, and graduation year in Education.');
    } else {
      suggestions.push('Add your academic background under Education.');
    }

    const skillTokens = skills
      .split(/[,;\n|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillTokens.length >= 6) breakdown.skills = 20;
    else if (skillTokens.length >= 3) {
      breakdown.skills = 12;
      suggestions.push('List at least 6 comma-separated technical skills for stronger ATS matching.');
    } else {
      breakdown.skills = skillTokens.length * 3;
      suggestions.push('Add comma-separated core skills (languages, frameworks, tools).');
    }

    const expLower = experience.toLowerCase();
    const matchedVerbs = ACTION_VERBS.filter((verb) => new RegExp(`\\b${verb}\\b`, 'i').test(expLower));
    const hasMetrics = /\b\d+(?:\.\d+)?\s*(?:%|ms|s|x|k|m|\+|req\/s|users|rows)\b/i.test(experience);

    if (experience.length >= 80) breakdown.impact += 12;
    else if (experience.length > 0) breakdown.impact += 6;
    else suggestions.push('Add project or research experience details.');

    if (matchedVerbs.length >= 3) breakdown.impact += 10;
    else {
      breakdown.impact += matchedVerbs.length * 3;
      suggestions.push('Start bullet points with strong action verbs (built, engineered, evaluated, optimized).');
    }

    if (hasMetrics) breakdown.impact += 8;
    else suggestions.push('Quantify impact with numbers (latency, accuracy, throughput, users).');

    const score = Math.min(
      100,
      breakdown.contact + breakdown.objective + breakdown.education + breakdown.skills + breakdown.impact
    );

    const tier = score >= 80 ? 'ATS Ready' : score >= 55 ? 'Moderate' : 'Needs Improvement';

    return {
      score,
      tier,
      breakdown,
      skillCount: skillTokens.length,
      actionVerbsMatched: matchedVerbs,
      hasQuantifiedMetrics: hasMetrics,
      suggestions
    };
  }

  return {
    ACTION_VERBS,
    evaluateResume
  };
});
