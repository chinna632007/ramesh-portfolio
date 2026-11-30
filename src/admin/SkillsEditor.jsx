import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SKILL_CATEGORIES } from '../data/defaultPortfolioData';

export default function SkillsEditor() {
  const { data, updateSection, showToast } = usePortfolio();
  const [skills, setSkills] = useState(() => data.skills || []);
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: SKILL_CATEGORIES[1],
    proficiency: '',
    published: true,
  });

  useEffect(() => {
    setSkills(data.skills || []);
  }, [data.skills]);

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = newSkill.name.trim();
    if (!trimmed) {
      showToast('Please enter a skill name.', 'error');
      return;
    }
    const parsedProf =
      newSkill.proficiency === ''
        ? null
        : Math.min(100, Math.max(0, Number(newSkill.proficiency) || 0));

    setSkills((prev) => [
      ...prev,
      {
        id: `skill-${Date.now()}`,
        name: trimmed,
        category: newSkill.category,
        proficiency: parsedProf,
      },
    ]);
    setNewSkill({ name: '', category: newSkill.category, proficiency: '' });
  };

  const handleUpdate = (index, field, value) => {
    setSkills((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        if (field === 'proficiency') {
          return {
            ...item,
            proficiency:
              value === '' ? null : Math.min(100, Math.max(0, Number(value) || 0)),
          };
        }
        return { ...item, [field]: value };
      })
    );
  };

  const handleDelete = (index) => {
    setSkills((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= skills.length) return;
    setSkills((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleSave = async () => {
    const cleaned = skills.filter((s) => s.name.trim());
    const res = await updateSection('skills', cleaned);
    if (res.ok) {
      showToast('Skills saved to database successfully.', 'success');
    } else {
      showToast(res.error || 'Could not save skills.', 'error');
    }
  };

  const handleCancel = () => {
    setSkills(data.skills || []);
    showToast('Unsaved skill edits discarded.', 'info');
  };

  return (
    <div>
      <form onSubmit={handleAdd} className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Add New Skill</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Proficiency percentage is optional — leave it blank to keep a clean tag without arbitrary scores.
            </p>
          </div>
        </div>

        <div className="admin-two-col" style={{ gridTemplateColumns: '1.2fr 1fr 0.7fr auto' }}>
          <div className="field-group">
            <label htmlFor="new-skill-name" className="field-label">Skill Name</label>
            <input
              id="new-skill-name"
              className="field-input"
              placeholder="e.g. TypeScript"
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="new-skill-cat" className="field-label">Category</label>
            <select
              id="new-skill-cat"
              className="field-select"
              value={newSkill.category}
              onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="new-skill-prof" className="field-label">Optional %</label>
            <input
              id="new-skill-prof"
              type="number"
              min="0"
              max="100"
              placeholder="None"
              className="field-input"
              value={newSkill.proficiency}
              onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
            />
          </div>

          <div className="field-group" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" style={{ height: 45 }}>
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      <div className="card admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Existing Skills ({skills.length})</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {skills.map((skill, index) => (
            <div key={skill.id} className="admin-list-item">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 1fr 110px',
                  gap: 10,
                  flex: 1,
                  minWidth: 260,
                }}
              >
                <input
                  aria-label="Skill name"
                  className="field-input"
                  value={skill.name}
                  onChange={(e) => handleUpdate(index, 'name', e.target.value)}
                />
                <select
                  aria-label="Skill category"
                  className="field-select"
                  value={skill.category}
                  onChange={(e) => handleUpdate(index, 'category', e.target.value)}
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Optional proficiency percentage"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Optional %"
                  className="field-input"
                  value={skill.proficiency ?? ''}
                  onChange={(e) => handleUpdate(index, 'proficiency', e.target.value)}
                />
              </div>

              <div className="admin-action-row">
                <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={skill.published !== false}
                    onChange={(e) => handleUpdate(index, 'published', e.target.checked)}
                  />
                  Published
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label="Move skill up"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  aria-label="Move skill down"
                  disabled={index === skills.length - 1}
                  onClick={() => handleMove(index, 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-icon"
                  aria-label={`Delete ${skill.name}`}
                  onClick={() => handleDelete(index)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="admin-save-bar">
          <button type="button" className="btn btn-ghost" onClick={handleCancel}>
            <RotateCcw size={16} />
            <span>Cancel Changes</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            <Save size={16} />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
