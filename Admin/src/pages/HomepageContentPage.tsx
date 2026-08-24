import React, { useState, useEffect } from 'react';
import {
  LayoutTemplate,
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Award,
  Layers,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { IHomepageContent, IHeroSlide, IPortfolioStat, IExperience } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const HomepageContentPage: React.FC = () => {
  const { homepage, rooms, packages, isLoading, saveHomepageContent } = useData();

  const [formData, setFormData] = useState<IHomepageContent | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'hero' | 'about' | 'stats' | 'featured' | 'experiences'>('hero');

  useEffect(() => {
    if (homepage) {
      setFormData({
        ...homepage,
        heroSlides: homepage.heroSlides ? [...homepage.heroSlides] : [],
        portfolioStats: homepage.portfolioStats ? [...homepage.portfolioStats] : [],
        aboutText: homepage.aboutText ? [...homepage.aboutText] : [''],
        experiences: homepage.experiences ? [...homepage.experiences] : [],
        featuredRoomIds: homepage.featuredRoomIds ? [...homepage.featuredRoomIds] : [],
        featuredPackageIds: homepage.featuredPackageIds ? [...homepage.featuredPackageIds] : [],
      });
    }
  }, [homepage]);

  if (isLoading && !formData) {
    return <LoadingSpinner message="Loading homepage content editor..." />;
  }

  if (!formData) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await saveHomepageContent(formData);
    setIsSubmitting(false);
  };

  // Hero Slide Helpers
  const handleAddSlide = () => {
    const newSlide: IHeroSlide = {
      id: `slide-${Date.now()}`,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80',
      alt: 'Luxury Rajasthan Stay',
      location: 'New Destination',
      sub: 'Rajasthan, India',
      link: '/hotels',
    };
    setFormData({ ...formData, heroSlides: [...formData.heroSlides, newSlide] });
  };

  const handleUpdateSlide = (index: number, updated: Partial<IHeroSlide>) => {
    const updatedSlides = [...formData.heroSlides];
    updatedSlides[index] = { ...updatedSlides[index], ...updated };
    setFormData({ ...formData, heroSlides: updatedSlides });
  };

  const handleRemoveSlide = (index: number) => {
    setFormData({
      ...formData,
      heroSlides: formData.heroSlides.filter((_, i) => i !== index),
    });
  };

  // Stat Helpers
  const handleUpdateStat = (index: number, key: 'value' | 'label', val: string) => {
    const updatedStats = [...formData.portfolioStats];
    updatedStats[index] = { ...updatedStats[index], [key]: val };
    setFormData({ ...formData, portfolioStats: updatedStats });
  };

  // About Paragraph Helpers
  const handleAddAboutPara = () => {
    setFormData({ ...formData, aboutText: [...formData.aboutText, ''] });
  };

  const handleUpdateAboutPara = (index: number, text: string) => {
    const updated = [...formData.aboutText];
    updated[index] = text;
    setFormData({ ...formData, aboutText: updated });
  };

  const handleRemoveAboutPara = (index: number) => {
    setFormData({
      ...formData,
      aboutText: formData.aboutText.filter((_, i) => i !== index),
    });
  };

  // Experience Helpers
  const handleAddExperience = () => {
    const newExp: IExperience = {
      id: `exp-${Date.now()}`,
      category: 'Leisure',
      title: 'New Luxury Experience',
      description: 'Experience authentic Rajputana culture, wilderness safaris, and palatial comforts.',
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      icon: 'Hotel',
      reverse: false,
    };
    setFormData({ ...formData, experiences: [...formData.experiences, newExp] });
  };

  const handleUpdateExperience = (index: number, updated: Partial<IExperience>) => {
    const updatedExps = [...formData.experiences];
    updatedExps[index] = { ...updatedExps[index], ...updated };
    setFormData({ ...formData, experiences: updatedExps });
  };

  const handleRemoveExperience = (index: number) => {
    setFormData({
      ...formData,
      experiences: formData.experiences.filter((_, i) => i !== index),
    });
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Homepage Content Editor</h1>
          <p className="page-subtitle">
            Customize hero headline, banner carousel slides, brand story, statistics and featured showcases
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          <Save size={16} />
          <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Editor Tab Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.5rem',
          overflowX: 'auto',
          paddingBottom: '0.35rem',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
        }}
      >
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'hero' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('hero')}
          style={{ flexShrink: 0 }}
        >
          Hero & Slides
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'about' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('about')}
          style={{ flexShrink: 0 }}
        >
          About Brand Story
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'stats' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('stats')}
          style={{ flexShrink: 0 }}
        >
          Key Metrics / Stats
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'featured' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('featured')}
          style={{ flexShrink: 0 }}
        >
          Featured Showcases
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'experiences' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('experiences')}
          style={{ flexShrink: 0 }}
        >
          Experiences ({formData.experiences?.length || 0})
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* ── TAB 1: HERO & SLIDES ── */}
        {activeTab === 'hero' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Hero Banner & Visual Slides</h3>
                <p className="card-subtitle">The first impression for visitors on the homepage</p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Main Hero Title / Headline</label>
              <input
                type="text"
                className="form-input"
                value={formData.heroTitle || ''}
                onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
                placeholder="A Legacy of Royal Grandeur & Wilderness in Rajasthan"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hero Subtitle / Description</label>
              <input
                type="text"
                className="form-input"
                value={formData.heroSubtitle || ''}
                onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                placeholder="Curated Heritage Palaces, Hill Resorts & Luxury Desert Camps Across Royal India"
              />
            </div>

            {/* Slide Manager */}
            <div style={{ marginTop: '1.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Hero Carousel Slides ({formData.heroSlides.length})
                </h4>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddSlide}>
                  <Plus size={14} /> Add Slide
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {formData.heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    style={{
                      padding: '1.25rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-gold-light)' }}>
                        Slide #{idx + 1}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => handleRemoveSlide(idx)}
                        style={{ color: 'var(--color-danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Background Image URL</label>
                        <input
                          type="url"
                          className="form-input"
                          value={slide.image || ''}
                          onChange={(e) => handleUpdateSlide(idx, { image: e.target.value })}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Location / Heading</label>
                        <input
                          type="text"
                          className="form-input"
                          value={slide.location || ''}
                          onChange={(e) => handleUpdateSlide(idx, { location: e.target.value })}
                          placeholder="The Kushal Bagh Palace"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Subtitle / City</label>
                        <input
                          type="text"
                          className="form-input"
                          value={slide.sub || ''}
                          onChange={(e) => handleUpdateSlide(idx, { sub: e.target.value })}
                          placeholder="Udaipur, Rajasthan"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Button Target Link</label>
                        <input
                          type="text"
                          className="form-input"
                          value={slide.link || ''}
                          onChange={(e) => handleUpdateSlide(idx, { link: e.target.value })}
                          placeholder="/hotels/kushal-bagh-palace"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: ABOUT BRAND STORY ── */}
        {activeTab === 'about' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">About NAMO Hospitality Story</h3>
                <p className="card-subtitle">Heritage background, introductory kicker and paragraphs</p>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">About Kicker / Tag</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.aboutKicker || ''}
                  onChange={(e) => setFormData({ ...formData, aboutKicker: e.target.value })}
                  placeholder="About NAMO"
                />
              </div>

              <div className="form-group">
                <label className="form-label">About Section Heading</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.aboutHeading || ''}
                  onChange={(e) => setFormData({ ...formData, aboutHeading: e.target.value })}
                  placeholder="A Legacy of Royal Hospitality in Rajasthan"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Feature Story Image URL</label>
              <input
                type="url"
                className="form-input"
                value={formData.aboutImage || ''}
                onChange={(e) => setFormData({ ...formData, aboutImage: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            {/* About Paragraphs */}
            <div className="form-group" style={{ marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Story Paragraphs</label>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddAboutPara}>
                  <Plus size={14} /> Add Paragraph
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {formData.aboutText.map((para, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                    <textarea
                      className="form-textarea"
                      rows={2}
                      value={para}
                      onChange={(e) => handleUpdateAboutPara(idx, e.target.value)}
                      placeholder={`Paragraph ${idx + 1}...`}
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => handleRemoveAboutPara(idx)}
                      style={{ color: 'var(--color-danger)', marginTop: '0.25rem' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: STATS ── */}
        {activeTab === 'stats' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Homepage Portfolio Stats</h3>
                <p className="card-subtitle">Highlight figures such as properties, happy guests, and service rating</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
              {formData.portfolioStats.map((stat, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '1.25rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Metric Value #{idx + 1}</label>
                    <input
                      type="text"
                      className="form-input"
                      value={stat.value || ''}
                      onChange={(e) => handleUpdateStat(idx, 'value', e.target.value)}
                      placeholder="e.g. 5+, 10k+, 5★"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Metric Label</label>
                    <input
                      type="text"
                      className="form-input"
                      value={stat.label || ''}
                      onChange={(e) => handleUpdateStat(idx, 'label', e.target.value)}
                      placeholder="e.g. Properties, Happy Guests"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 4: FEATURED SHOWCASES ── */}
        {activeTab === 'featured' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Featured Showcase Selectors</h3>
                <p className="card-subtitle">Choose which rooms and packages appear on the homepage</p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Featured Rooms (Select to display on homepage)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.65rem' }}>
                {rooms.map((room) => {
                  const isChecked = (formData.featuredRoomIds || []).includes(room.id);
                  return (
                    <label
                      key={room.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: isChecked ? 'var(--accent-gold-subtle)' : 'var(--bg-surface-elevated)',
                        border: `1px solid ${isChecked ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const current = formData.featuredRoomIds || [];
                          const updated = e.target.checked
                            ? [...current, room.id]
                            : current.filter((id) => id !== room.id);
                          setFormData({ ...formData, featuredRoomIds: updated });
                        }}
                        style={{ accentColor: 'var(--accent-gold)' }}
                      />
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{room.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1.75rem' }}>
              <label className="form-label">Featured Packages (Select to display on homepage)</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.65rem' }}>
                {packages.map((pkg) => {
                  const isChecked = (formData.featuredPackageIds || []).includes(pkg.id);
                  return (
                    <label
                      key={pkg.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.65rem 0.85rem',
                        backgroundColor: isChecked ? 'var(--accent-gold-subtle)' : 'var(--bg-surface-elevated)',
                        border: `1px solid ${isChecked ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const current = formData.featuredPackageIds || [];
                          const updated = e.target.checked
                            ? [...current, pkg.id]
                            : current.filter((id) => id !== pkg.id);
                          setFormData({ ...formData, featuredPackageIds: updated });
                        }}
                        style={{ accentColor: 'var(--accent-gold)' }}
                      />
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{pkg.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 5: EXPERIENCES ── */}
        {activeTab === 'experiences' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Curated Experiences</h3>
                <p className="card-subtitle">Heritage stays, swimming pools, desert camel rides, leopard safari & culinary feasts</p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddExperience}>
                <Plus size={14} /> Add Experience
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {formData.experiences.map((exp, idx) => (
                <div
                  key={exp.id || idx}
                  style={{
                    padding: '1.25rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-gold-light)' }}>
                      Experience #{idx + 1}: {exp.title}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => handleRemoveExperience(idx)}
                      style={{ color: 'var(--color-danger)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <input
                        type="text"
                        className="form-input"
                        value={exp.category || ''}
                        onChange={(e) => handleUpdateExperience(idx, { category: e.target.value })}
                        placeholder="e.g. Accommodation, Adventure, Wildlife"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Title</label>
                      <input
                        type="text"
                        className="form-input"
                        value={exp.title || ''}
                        onChange={(e) => handleUpdateExperience(idx, { title: e.target.value })}
                        placeholder="e.g. Desert Safari & Camel Rides"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Photo Image URL</label>
                    <input
                      type="url"
                      className="form-input"
                      value={exp.image || ''}
                      onChange={(e) => handleUpdateExperience(idx, { image: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-textarea"
                      rows={2}
                      value={exp.description || ''}
                      onChange={(e) => handleUpdateExperience(idx, { description: e.target.value })}
                      placeholder="Narrative describing the experience..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Save Action */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isSubmitting}
          >
            <Save size={18} />
            <span>{isSubmitting ? 'Saving Homepage...' : 'Save Homepage Content'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
