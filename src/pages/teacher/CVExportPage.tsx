import React, { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import api from '../../lib/axios';
import { useAuth } from '../../contexts/AuthContext';
import styles from './CVExport.module.css';

type Profile = any;

const TEMPLATES = [
  { value: 'classic', label: 'Classic Academic' },
  { value: 'modern', label: 'Modern Professional' },
  { value: 'executive', label: 'Executive Photo CV' },
  { value: 'compact', label: 'Compact Summary' },
  { value: 'profile', label: 'Profile Highlight' },
];

const SECTIONS = [
  { key: 'bio', label: 'Biography / Headline' },
  { key: 'qualifications', label: 'Qualifications' },
  { key: 'publications', label: 'Publications' },
  { key: 'projects', label: 'Research Projects' },
  { key: 'subjects', label: 'Subjects Taught' },
  { key: 'customDetails', label: 'Custom Sections' },
  { key: 'media', label: 'Media & Attachments' },
];

// ── Shared CV content (rendered in preview + hidden print wrapper) ────────────
function CVContent({
  user, profile, selectedSections, template
}: {
  user: any;
  profile: any;
  selectedSections: Record<string, boolean>;
  template: string;
}) {
  if (template === 'profile') {
    return (
      <>
        {/* Profile Highlight Header */}
        <div style={{ backgroundColor: '#1E293B', color: '#F8FAFC', padding: '2rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.25rem', margin: 0, color: '#FFFFFF', border: 'none' }}>{user?.name}</h1>
          {selectedSections.bio && profile.headline && (
            <div style={{ fontSize: '1.15rem', color: '#94A3B8', marginTop: '0.25rem', fontWeight: 500 }}>{profile.headline}</div>
          )}
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', fontSize: '0.9rem', color: '#CBD5E1', borderTop: '1px solid #334155', paddingTop: '1rem' }}>
            <span>✉️ {user?.email}</span>
            <span>🏛️ {user?.department}</span>
          </div>
        </div>

        {/* Highlighted Biography */}
        {selectedSections.bio && profile.bio && (
            <div className="cv-section" style={{ borderLeft: '4px solid #3B82F6', paddingLeft: '1.25rem', marginBottom: '2.5rem' }}>
               <h2 style={{ fontSize: '0.875rem', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', border: 'none' }}>About Me</h2>
               <p style={{ fontSize: '1.05rem', color: '#334155', lineHeight: 1.7, fontStyle: 'italic' }}>{profile.bio}</p>
            </div>
        )}

        {/* Rest of the content with a slightly different styling for sections */}
        {selectedSections.qualifications && profile.qualifications?.length > 0 && (
          <div className="cv-section" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '6px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>🎓 Qualifications</h2>
            {profile.qualifications.map((q: any, i: number) => (
              <div key={i} className="cv-entry" style={{ marginBottom: '0.75rem', border: 'none', paddingLeft: 0 }}>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>{q.degree}</span>
                <span style={{ color: '#64748B' }}> — {q.institution}</span>
                {q.year && <span style={{ color: '#94A3B8' }}> · {q.year}</span>}
                {q.grade && <span style={{ color: '#10B981', marginLeft: '0.5rem', fontSize: '0.85rem' }}>[{q.grade}]</span>}
              </div>
            ))}
          </div>
        )}

        {selectedSections.publications && profile.publications?.length > 0 && (
          <div className="cv-section" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '6px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>📚 Publications</h2>
            {profile.publications.map((p: any, i: number) => (
              <div key={i} className="cv-entry" style={{ marginBottom: '1rem', border: 'none', paddingLeft: 0 }}>
                <div style={{ fontWeight: 600, color: '#1E293B' }}>{p.title}</div>
                <div style={{ color: '#475569', fontSize: '0.9rem', marginTop: '2px' }}>
                  {p.journal && <span>{p.journal}</span>}
                  {p.year && <span> ({p.year})</span>}
                </div>
                {p.doi && <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '2px' }}>DOI: {p.doi}</div>}
              </div>
            ))}
          </div>
        )}

        {selectedSections.projects && profile.projects?.length > 0 && (
          <div className="cv-section" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '6px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>🔬 Research Projects</h2>
            {profile.projects.map((p: any, i: number) => (
              <div key={i} className="cv-entry" style={{ marginBottom: '1rem', border: 'none', paddingLeft: 0 }}>
                <div style={{ fontWeight: 600, color: '#1E293B' }}>{p.title} {p.year && <span style={{ color: '#94A3B8', fontWeight: 400 }}>({p.year})</span>}</div>
                {p.description && <div style={{ fontSize: '0.9rem', color: '#475569', marginTop: '4px', lineHeight: 1.5 }}>{p.description}</div>}
              </div>
            ))}
          </div>
        )}

        {selectedSections.subjects && profile.subjects?.length > 0 && (
          <div className="cv-section" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '6px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>📖 Subjects Taught</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {profile.subjects.map((s: string, i: number) => (
                <span key={i} style={{ padding: '0.25rem 0.75rem', background: '#F1F5F9', color: '#334155', borderRadius: '4px', fontSize: '0.85rem' }}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {selectedSections.customDetails && profile.customDetails?.map((c: any, i: number) => (
          <div key={i} className="cv-section" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '6px', marginBottom: '1rem' }}>{c.sectionTitle}</h2>
            <p style={{ color: '#334155', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{c.content}</p>
          </div>
        ))}

        {selectedSections.media && profile.media?.attachments?.length > 0 && (
          <div className="cv-section" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '6px', marginBottom: '1rem' }}>Attachments</h2>
            {profile.media.attachments.map((a: any, i: number) => (
              <div key={i} style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '4px' }}>📄 {a.name} ({a.sizeKB} KB)</div>
            ))}
          </div>
        )}
      </>
    );
  }

  if (template === 'executive') {
    return (
      <div style={{ display: 'flex', gap: '2rem', fontFamily: '"Inter", sans-serif', color: '#1E293B', alignItems: 'flex-start' }}>
        {/* Left Column Sidebar */}
        <div style={{ width: '30%', flexShrink: 0, background: '#F8FAFC', padding: '1.5rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {profile.photo && (
            <div style={{ width: '130px', height: '130px', borderRadius: '50%', overflow: 'hidden', margin: '0 auto', border: '3px solid #FFFFFF', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
               <img src={profile.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Profile" />
            </div>
          )}
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0', color: '#0F172A' }}>{user?.name}</h1>
            <div style={{ fontSize: '0.9rem', color: '#64748B', marginTop: '0.5rem', fontWeight: 500 }}>{profile.headline}</div>
          </div>
          <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', borderTop: '2px solid #E2E8F0', paddingTop: '1.5rem' }}>
             <div style={{ display: 'flex', gap: '8px' }}><span>✉️</span> <span style={{ wordBreak: 'break-all' }}>{user?.email}</span></div>
             {user?.department && <div style={{ display: 'flex', gap: '8px' }}><span>🏛️</span> <span>{user?.department}</span></div>}
          </div>
          {selectedSections.subjects && profile.subjects?.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h3 style={{ fontSize: '0.8rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Expertise</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {profile.subjects.map((s: string, i: number) => <span key={i} style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 500 }}>• {s}</span>)}
              </div>
            </div>
          )}
        </div>
        
        {/* Right Column Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
           {selectedSections.bio && profile.bio && (
             <div className="cv-section">
                <h2 style={{ fontSize: '1.1rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.02em', fontWeight: 700 }}>Profile Summary</h2>
                <p style={{ lineHeight: 1.6, color: '#334155', margin: 0 }}>{profile.bio}</p>
             </div>
           )}
           {selectedSections.qualifications && profile.qualifications?.length > 0 && (
             <div className="cv-section">
                <h2 style={{ fontSize: '1.1rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.02em', fontWeight: 700 }}>Qualifications</h2>
                {profile.qualifications.map((q: any, i: number) => (
                  <div key={i} className="cv-entry" style={{ marginBottom: '0.75rem', paddingLeft: 0, border: 'none' }}>
                    <div style={{ fontWeight: 600, color: '#1E293B' }}>{q.degree}</div>
                    <div style={{ fontSize: '0.9rem', color: '#64748B' }}>{q.institution} {q.year && `· ${q.year}`} {q.grade && `· ${q.grade}`}</div>
                  </div>
                ))}
             </div>
           )}
           {selectedSections.publications && profile.publications?.length > 0 && (
             <div className="cv-section">
                <h2 style={{ fontSize: '1.1rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.02em', fontWeight: 700 }}>Publications</h2>
                {profile.publications.map((p: any, i: number) => (
                  <div key={i} className="cv-entry" style={{ marginBottom: '1rem', paddingLeft: 0, border: 'none' }}>
                    <div style={{ fontWeight: 600, color: '#1E293B' }}>{p.title}</div>
                    <div style={{ fontSize: '0.9rem', color: '#475569' }}>{p.journal} {p.year && `(${p.year})`}</div>
                    {p.doi && <div style={{ fontSize: '0.85rem', color: '#94A3B8' }}>DOI: {p.doi}</div>}
                  </div>
                ))}
             </div>
           )}
           {selectedSections.projects && profile.projects?.length > 0 && (
             <div className="cv-section">
                <h2 style={{ fontSize: '1.1rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.02em', fontWeight: 700 }}>Projects</h2>
                {profile.projects.map((p: any, i: number) => (
                  <div key={i} className="cv-entry" style={{ marginBottom: '1rem', paddingLeft: 0, border: 'none' }}>
                    <div style={{ fontWeight: 600, color: '#1E293B' }}>{p.title} {p.year && <span style={{ color: '#94A3B8', fontWeight: 400 }}>({p.year})</span>}</div>
                    {p.description && <div style={{ fontSize: '0.9rem', color: '#475569', marginTop: '4px' }}>{p.description}</div>}
                  </div>
                ))}
             </div>
           )}
           {selectedSections.customDetails && profile.customDetails?.map((c: any, i: number) => (
             <div key={i} className="cv-section">
                <h2 style={{ fontSize: '1.1rem', color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '0.25rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.02em', fontWeight: 700 }}>{c.sectionTitle}</h2>
                <p style={{ lineHeight: 1.6, color: '#334155', whiteSpace: 'pre-wrap', margin: 0 }}>{c.content}</p>
             </div>
           ))}
        </div>
      </div>
    );
  }

  if (template === 'modern') {
    return (
      <div style={{ fontFamily: '"Inter", sans-serif', color: '#1E293B' }}>
        {/* Modern Professional Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2.5rem', borderBottom: '2px solid #E2E8F0', paddingBottom: '2rem' }}>
          {profile.photo && (
            <div style={{ flexShrink: 0, width: '100px', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #CBD5E1' }}>
              <img src={profile.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: '#0F172A', letterSpacing: '-0.02em' }}>{user?.name}</h1>
            {selectedSections.bio && profile.headline && (
              <div style={{ fontSize: '1.25rem', color: '#3B82F6', fontWeight: 500, marginBottom: '0.75rem' }}>{profile.headline}</div>
            )}
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem', color: '#64748B' }}>
              <span>✉️ {user?.email}</span>
              {user?.department && <span>🏛️ {user?.department}</span>}
            </div>
          </div>
        </div>

        {/* Re-use fallback layout structure below the header for modern template content using fragments */}
        <div className="modern-content">
          {selectedSections.bio && profile.bio && (
            <div className="cv-section" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', marginBottom: '0.75rem', fontWeight: 600 }}>Biography</h2>
              <p style={{ color: '#334155', lineHeight: 1.6 }}>{profile.bio}</p>
            </div>
          )}
          {selectedSections.qualifications && profile.qualifications?.length > 0 && (
            <div className="cv-section" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', marginBottom: '1rem', fontWeight: 600 }}>Qualifications</h2>
              {profile.qualifications.map((q: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: '0.75rem', paddingLeft: '1rem', borderLeft: '3px solid #3B82F6' }}>
                  <div style={{ fontWeight: 600 }}>{q.degree}</div>
                  <div style={{ color: '#64748B' }}>{q.institution} {q.year && `· ${q.year}`} {q.grade && `· ${q.grade}`}</div>
                </div>
              ))}
            </div>
          )}
          {selectedSections.publications && profile.publications?.length > 0 && (
            <div className="cv-section" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', marginBottom: '1rem', fontWeight: 600 }}>Publications</h2>
              {profile.publications.map((p: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: '1rem', paddingLeft: '1rem', borderLeft: '3px solid #3B82F6' }}>
                  <div style={{ fontWeight: 600 }}>{p.title}</div>
                  <div style={{ color: '#64748B' }}>{p.journal} {p.year && `(${p.year})`}</div>
                  {p.doi && <div style={{ fontSize: '0.85rem', color: '#94A3B8' }}>DOI: {p.doi}</div>}
                </div>
              ))}
            </div>
          )}
          {selectedSections.projects && profile.projects?.length > 0 && (
            <div className="cv-section" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', marginBottom: '1rem', fontWeight: 600 }}>Research Projects</h2>
              {profile.projects.map((p: any, i: number) => (
                <div key={i} className="cv-entry" style={{ marginBottom: '1rem', paddingLeft: '1rem', borderLeft: '3px solid #3B82F6' }}>
                  <div style={{ fontWeight: 600 }}>{p.title} {p.year && <span style={{ color: '#94A3B8', fontWeight: 400 }}>({p.year})</span>}</div>
                  {p.description && <div style={{ color: '#475569', marginTop: '4px' }}>{p.description}</div>}
                </div>
              ))}
            </div>
          )}
          {selectedSections.subjects && profile.subjects?.length > 0 && (
            <div className="cv-section" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', marginBottom: '1rem', fontWeight: 600 }}>Subjects Taught</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                 {profile.subjects.map((s: string, i: number) => (
                   <span key={i} style={{ padding: '0.35rem 0.85rem', background: '#F1F5F9', color: '#1E293B', borderRadius: '4px', fontSize: '0.9rem', fontWeight: 500 }}>{s}</span>
                 ))}
              </div>
            </div>
          )}
          {selectedSections.customDetails && profile.customDetails?.map((c: any, i: number) => (
            <div key={i} className="cv-section" style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', marginBottom: '1rem', fontWeight: 600 }}>{c.sectionTitle}</h2>
              <p style={{ color: '#334155', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{c.content}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Fallback Header (Classic, Compact) */}
      <div style={{ marginBottom: '1.5rem', borderBottom: '2px solid #1D4ED8', paddingBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.625rem', color: '#0F172A', marginBottom: '0.25rem' }}>{user?.name}</h1>
        {selectedSections.bio && profile.headline && (
          <div className="cv-meta" style={{ color: '#64748B', fontSize: '0.9rem' }}>{profile.headline}</div>
        )}
        <div className="cv-meta" style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.25rem' }}>
          {user?.email} · {user?.department}
        </div>
      </div>

      {selectedSections.bio && profile.bio && (
        <div className="cv-section">
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>Biography</h2>
          <p style={{ color: '#0F172A', lineHeight: 1.7 }}>{profile.bio}</p>
        </div>
      )}

      {selectedSections.qualifications && profile.qualifications?.length > 0 && (
        <div className="cv-section" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>Qualifications</h2>
          {profile.qualifications.map((q: any, i: number) => (
            <div key={i} className="cv-entry" style={{ marginBottom: '0.5rem', paddingLeft: '0.75rem', borderLeft: '2px solid #BFDBFE' }}>
              <strong>{q.degree}</strong> — {q.institution}
              {q.year && <span style={{ color: '#64748B' }}> · {q.year}</span>}
              {q.grade && <span style={{ color: '#64748B' }}> · {q.grade}</span>}
            </div>
          ))}
        </div>
      )}

      {selectedSections.publications && profile.publications?.length > 0 && (
        <div className="cv-section" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>Publications</h2>
          {profile.publications.map((p: any, i: number) => (
            <div key={i} className="cv-entry" style={{ marginBottom: '0.5rem', paddingLeft: '0.75rem', borderLeft: '2px solid #BFDBFE' }}>
              <strong>{p.title}</strong>
              {p.journal && <span style={{ color: '#64748B' }}> — {p.journal}</span>}
              {p.year && <span style={{ color: '#64748B' }}> ({p.year})</span>}
              {p.doi && <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>DOI: {p.doi}</div>}
            </div>
          ))}
        </div>
      )}

      {selectedSections.projects && profile.projects?.length > 0 && (
        <div className="cv-section" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>Research Projects</h2>
          {profile.projects.map((p: any, i: number) => (
            <div key={i} className="cv-entry" style={{ marginBottom: '0.5rem', paddingLeft: '0.75rem', borderLeft: '2px solid #BFDBFE' }}>
              <strong>{p.title}</strong>{p.year && <span style={{ color: '#64748B' }}> ({p.year})</span>}
              {p.description && <div style={{ fontSize: '0.875rem', color: '#374151', marginTop: '2px' }}>{p.description}</div>}
            </div>
          ))}
        </div>
      )}

      {selectedSections.subjects && profile.subjects?.length > 0 && (
        <div className="cv-section" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>Subjects Taught</h2>
          <p style={{ color: '#0F172A' }}>{profile.subjects.join(' · ')}</p>
        </div>
      )}

      {selectedSections.customDetails && profile.customDetails?.map((c: any, i: number) => (
        <div key={i} className="cv-section" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>{c.sectionTitle}</h2>
          <p style={{ color: '#0F172A', whiteSpace: 'pre-wrap' }}>{c.content}</p>
        </div>
      ))}

      {selectedSections.media && profile.media?.attachments?.length > 0 && (
        <div className="cv-section" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', color: '#1D4ED8', borderBottom: '1px solid #E5E7EB', paddingBottom: '4px', marginBottom: '0.5rem' }}>Attachments</h2>
          {profile.media.attachments.map((a: any, i: number) => (
            <div key={i} style={{ fontSize: '0.875rem', color: '#64748B' }}>📄 {a.name} ({a.sizeKB} KB)</div>
          ))}
        </div>
      )}
    </>
  );
}

export default function CVExportPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedSections, setSelectedSections] = useState<Record<string, boolean>>(
    Object.fromEntries(SECTIONS.map((s) => [s.key, true]))
  );
  const [template, setTemplate] = useState('classic');
  const [showPreview] = useState(true);

  useEffect(() => {
    api.get('/profile/me').then((r) => setProfile(r.data)).catch(() => { });
  }, []);

  const toggleSection = (key: string) =>
    setSelectedSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const getTemplateStyles = (): React.CSSProperties => {
    if (template === 'modern') return { fontFamily: "'Inter', system-ui, sans-serif", fontSize: 14 };
    if (template === 'compact') return { fontFamily: "'Inter', system-ui, sans-serif", fontSize: 12, lineHeight: 1.4 };
    return { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 14 };
  };

  const handlePrint = () => {
    // Wait for DOM to be fully ready before printing
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <div>
      <div className="no-print">
        <div className="page-header">
          <h1>CV Export</h1>
          <p>Select sections and a template, then print or save as PDF.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Controls Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '1rem', fontSize: '0.9375rem' }}>Select Sections</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {SECTIONS.map((s) => (
                  <label key={s.key} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedSections[s.key]}
                      onChange={() => toggleSection(s.key)}
                      id={`section-${s.key}`}
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '0.9375rem' }}>Visual Template</h3>
              <select
                className="form-select"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                id="template-select"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button className="btn btn-primary" onClick={handlePrint} id="print-cv-btn">
                <Printer size={15} /> Print / Browser PDF
              </button>
            </div>
          </div>

          {/* Screen preview */}
          {profile && showPreview && (
            <div className={styles.previewContainer}>
              <div className={styles.previewHeader}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>CV Preview — {TEMPLATES.find(t => t.value === template)?.label}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>What you see is what will print</span>
              </div>
              <div style={{ padding: '2rem', ...getTemplateStyles() }}>
                <CVContent user={user} profile={profile} selectedSections={selectedSections} template={template} />
              </div>
            </div>
          )}

          {showPreview && !profile && (
            <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
              <p style={{ marginTop: '1rem' }}>Loading profile data…</p>
            </div>
          )}
        </div>
      </div>

      {/* Hidden print target - purely structured in regular DOM but isolated for printing */}
      {profile && (
        <div 
          id="cv-export-wrapper"
          className={styles.printWrapper}
          style={{ 
            ...getTemplateStyles() 
          }}
        >
          <CVContent user={user} profile={profile} selectedSections={selectedSections} template={template} />
        </div>
      )}
    </div>
  );
}
