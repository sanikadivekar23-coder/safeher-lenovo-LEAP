import React from 'react';
import {
  HeartHandshake,
  ShieldCheck,
  Scale,
  PhoneCall,
  Flame,
  FileText,
  Clock,
  ExternalLink,
  Info
} from 'lucide-react';

export function Resources() {
  const hotlines = [
    {
      name: 'National Sexual Assault Hotline (RAINN)',
      number: '1-800-656-4673',
      note: 'Confidential, supportive, 24/7 free care and guidance.',
      link: 'https://www.rainn.org'
    },
    {
      name: 'EEOC Equal Opportunity Commission',
      number: '1-800-669-4000',
      note: 'Federal agency enforcing civil rights against discrimination.',
      link: 'https://www.eeoc.gov'
    },
    {
      name: 'National Domestic Violence Hotline',
      number: '1-800-799-7233',
      note: 'Supportive help and safe planning for relationships.',
      link: 'https://www.thehotline.org'
    },
    {
      name: '988 Suicide & Crisis Lifeline',
      number: '988',
      note: 'Free emotional mental health support, available via text or voice 24/7.',
      link: 'https://988lifeline.org'
    }
  ];

  const laws = [
    {
      title: 'Title VII of the Civil Rights Act of 1964',
      scope: 'Federal protection',
      desc: 'Prohibits corporate discrimination based on sex, gender, race, or religion. Establishes sexual harassment as a form of illegal discrimination.'
    },
    {
      title: 'The Equal Pay Act of 1963',
      scope: 'Wage Equality',
      desc: 'Mandates that employers pay women and men equally for performing equal work in terms of skill, effort, and core job tasks.'
    },
    {
      title: 'Pregnant Workers Fairness Act (PWFA)',
      scope: 'Parental Support',
      desc: 'Requires employers to provide reasonable adjustments to employees with limitations related to pregnancy, childbirth, or related medical issues.'
    },
    {
      title: 'Anti-Retaliation Protections',
      scope: 'Absolute Right',
      desc: 'Makes it strictly illegal for an employer to fire, demote, harass, or penalize you in any manner because you filed an internal or external harassment report.'
    }
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8" id="page-support-resources">
      
      {/* Header Info */}
      <div className="border-b border-purple-100 pb-6">
        <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight flex items-center space-x-2">
          <HeartHandshake className="h-6 w-6 text-purple-600" />
          <span>Help & Educational Handbook</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Access legal labor protection summaries, emergency national hotlines, and supportive wellness strategies.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* EMERGENCY HOTLINES (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
            <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-2">
              <PhoneCall className="h-5 w-5 text-purple-600" />
              <span>National Support Hotlines</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              If you need immediate confidential support from professional counselors outside your organization, these external services are completely free and safe.
            </p>

            <div className="space-y-4 pt-2">
              {hotlines.map((hl, idx) => (
                <div key={idx} className="p-4 bg-purple-50/20 border border-purple-100/30 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-purple-950">{hl.name}</h4>
                    <a href={hl.link} target="_blank" rel="noreferrer" className="text-purple-600 hover:text-purple-900 shrink-0">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <p className="font-mono text-purple-700 font-bold text-sm bg-purple-100/40 px-2 py-0.5 rounded w-fit">
                    {hl.number}
                  </p>
                  <p className="text-gray-500 text-[11px] leading-relaxed">{hl.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* TRAUMA SUPPORT TIP */}
          <div className="bg-purple-950 text-purple-100 p-6 rounded-2xl space-y-4">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-purple-300">Trauma-Informed Grounding</h4>
            <p className="text-xs leading-relaxed text-purple-200/80">
              When navigating difficult workplace issues, physiological stress can activate fight-or-flight loops. To regain calm:
            </p>
            <ul className="space-y-2 text-[11px] text-purple-200/70 list-decimal list-inside leading-relaxed">
              <li>Practice <span className="font-bold text-white">Box Breathing</span>: Inhale for 4 seconds, hold for 4, exhale for 4, hold for 4. Repeat 4 times.</li>
              <li>Use the <span className="font-bold text-white">5-4-3-2-1 technique</span>: Identify 5 things you can see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.</li>
              <li>Maintain an objective diary in your <span className="font-bold text-purple-300">Secure Locker</span> to separate personal worth from corporate outcomes.</li>
            </ul>
          </div>
        </div>

        {/* LEGAL LAWS HANDBOOK (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
          <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-2">
            <Scale className="h-5 w-5 text-purple-600" />
            <span>Workplace Gender Protection Laws</span>
          </h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            You are protected by strict civil and constitutional labor laws. Your employer cannot treat you unequally or retaliate against you for speaking up.
          </p>

          <div className="divide-y divide-purple-50 space-y-4 pt-2">
            {laws.map((law, idx) => (
              <div key={idx} className="pt-4 first:pt-0 space-y-1.5 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                    {law.scope}
                  </span>
                </div>
                <h4 className="font-bold text-purple-950">{law.title}</h4>
                <p className="text-gray-600 leading-relaxed">{law.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 text-xs text-emerald-950 leading-relaxed flex items-start space-x-2.5 mt-6">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-900">SafeHer Legal Statement</p>
              Under civil rights laws, an employer who attempts to penalize, fire, or demote a worker for raising discrimination complaints commits a secondary, federal violation. Keep strict timestamps of all interactions.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
