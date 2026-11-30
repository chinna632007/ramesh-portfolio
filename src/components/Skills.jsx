import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Database,
  Layout,
  Plus,
  Server,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SKILL_CATEGORIES } from '../data/defaultPortfolioData';
import Reveal from './Reveal';

const CATEGORY_ICONS = {
  'Programming Languages': Code2,
  Frontend: Layout,
  Backend: Server,
  Databases: Database,
  'Development Tools': Wrench,
  'Soft Skills': Users,
};

export default function Skills() {
  const { data, isEditMode, previewMode, updatePortfolioData } = usePortfolio();
  const isEditing = isEditMode && !previewMode;

  const [newSkillCat, setNewSkillCat] = useState(null);
  const [newSkillName, setNewSkillName] = useState('');

  const groupedSkills = useMemo(() => {
    const groups = new Map();
    SKILL_CATEGORIES.forEach((cat) => groups.set(cat, []));

    (data.skills || []).forEach((skill) => {
      const cat = skill.category || 'Other';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(skill);
    });

    return Array.from(groups.entries()).filter(([, items]) => items.length > 0);
  }, [data.skills]);

  const handleAddSkill = (category) => {
    if (!newSkillName.trim()) return;
    const newSkill = {
      id: `skill-${Date.now()}`,
      name: newSkillName.trim(),
      category,
      proficiency: null,
    };
    updatePortfolioData((prev) => ({
      ...prev,
      skills: [...(prev.skills || []), newSkill],
    }));
    setNewSkillName('');
    setNewSkillCat(null);
  };

  const handleRemoveSkill = (skillId) => {
    updatePortfolioData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((s) => s.id !== skillId),
    }));
  };

  return (
    <section id="skills" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">02 / Technical Skills</span>
            <h2 className="section-title">Tools, Technologies &amp; Core Strengths</h2>
            <p className="section-subtitle">
              Hands-on technologies and soft skills used across my academic coursework, personal projects, and NIC internship.
            </p>
          </div>
        </Reveal>

        <div className="skills-grid">
          {groupedSkills.map(([category, items], idx) => {
            const Icon = CATEGORY_ICONS[category] || Code2;
            return (
              <Reveal key={category} delay={idx * 0.05}>
                <div className={`card card-interactive skill-category-card ${isEditing ? 'editing-card' : ''}`} style={{ height: '100%' }}>
                  <div className="skill-cat-head">
                    <div className="skill-cat-icon" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="skill-cat-title">{category}</h3>
                      <span className="skill-cat-count">
                        {items.length} {items.length === 1 ? 'skill' : 'skills'}
                      </span>
                    </div>
                  </div>

                  <div className="skill-items-wrap">
                    {items.map((skill) => {
                      const hasProficiency =
                        skill.proficiency !== null &&
                        skill.proficiency !== undefined &&
                        skill.proficiency !== '';

                      return (
                        <motion.div
                          key={skill.id}
                          className="skill-chip"
                          whileHover={{ scale: 1.04, y: -2 }}
                          transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                        >
                          <div className="skill-chip-top">
                            <span>{skill.name}</span>
                            {hasProficiency && (
                              <span
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.73rem',
                                  color: 'var(--accent-soft)',
                                }}
                              >
                                {skill.proficiency}%
                              </span>
                            )}
                            {isEditing && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSkill(skill.id)}
                                className="btn-chip-delete"
                                title={`Delete ${skill.name}`}
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                          {hasProficiency && (
                            <div className="skill-prof-bar" aria-label={`${skill.name} proficiency ${skill.proficiency}%`}>
                              <motion.div
                                className="skill-prof-fill"
                                initial={{ width: 0 }}
                                whileInView={{ width: `${skill.proficiency}%` }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.7, ease: 'easeOut' }}
                              />
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Inline Add Skill in Edit Mode */}
                  {isEditing && (
                    <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                      {newSkillCat === category ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input
                            type="text"
                            className="inline-input"
                            placeholder="Skill name"
                            value={newSkillName}
                            onChange={(e) => setNewSkillName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddSkill(category);
                            }}
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSkill(category)}
                            className="btn btn-primary btn-sm"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNewSkillCat(null);
                              setNewSkillName('');
                            }}
                            className="btn btn-ghost btn-sm"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setNewSkillCat(category);
                            setNewSkillName('');
                          }}
                          className="btn btn-ghost btn-sm"
                          style={{ width: '100%', justifyContent: 'center' }}
                        >
                          <Plus size={13} />
                          <span>Add Skill to {category}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
