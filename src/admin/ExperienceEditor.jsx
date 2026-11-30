import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function ExperienceEditor() {
  const { data, updateSection, showToast } = usePortfolio();
  const [items, setItems] = useState(() => data.experience || []);

  useEffect(() => {
    setItems(data.experience || []);
  }, [data.experience]);

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAdd = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `exp-${Date.now()}`,
        organization: '',
        position: '',
        duration: '',
        technologies: [],
        highlights: [],
        published: true,
      },
    ]);
  };

  const handleDelete = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    const cleaned = items
      .map((item) => ({
        ...item,
        organization: item.organization.trim(),
        position: item.position.trim(),
        duration: item.duration.trim(),
        technologies: (item.technologies || []).map((t) => t.trim()).filter(Boolean),
        highlights: (item.highlights || []).map((h) => h.trim()).filter(Boolean),
      }))
      .filter((item) => item.organization || item.position);

    const res = await updateSection('experience', cleaned);
    if (res.ok) {
      showToast('Experience details saved to database.', 'success');
    } else {
      showToast(res.error || 'Could not save experience.', 'error');
    }
  };

  const handleCancel = () => {
    setItems(data.experience || []);
    showToast('Unsaved experience edits discarded.', 'info');
  };

  return (
    <div className="card admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Internship &amp; Experience ({items.length})</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Manage your NIC internship or add future roles as your career grows.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd}>
          <Plus size={15} />
          <span>Add Experience</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {items.map((item, index) => (
          <div
            key={item.id}
            style={{
              padding: 20,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: 'var(--accent-soft)' }}>Experience #{index + 1}</strong>
              <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={item.published !== false}
                  onChange={(e) => updateItem(index, 'published', e.target.checked)}
                />
                Published
              </label>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleDelete(index)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Organization</label>
                <input
                  className="field-input"
                  value={item.organization}
                  onChange={(e) => updateItem(index, 'organization', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Position / Role</label>
                <input
                  className="field-input"
                  value={item.position}
                  onChange={(e) => updateItem(index, 'position', e.target.value)}
                />
              </div>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Duration</label>
                <input
                  className="field-input"
                  placeholder="e.g. 6 Months"
                  value={item.duration}
                  onChange={(e) => updateItem(index, 'duration', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Technologies (comma-separated)</label>
                <input
                  className="field-input"
                  value={(item.technologies || []).join(', ')}
                  onChange={(e) =>
                    updateItem(
                      index,
                      'technologies',
                      e.target.value.split(',').map((t) => t.trim())
                    )
                  }
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Responsibilities / Description (one bullet per line)</label>
              <textarea
                className="field-textarea"
                value={(item.highlights || []).join('\n')}
                onChange={(e) => updateItem(index, 'highlights', e.target.value.split('\n'))}
              />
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
  );
}
