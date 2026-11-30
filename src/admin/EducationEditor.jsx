import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function EducationEditor() {
  const { data, updateSection, showToast } = usePortfolio();
  const [items, setItems] = useState(() => data.education || []);

  useEffect(() => {
    setItems(data.education || []);
  }, [data.education]);

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const addDetailRow = (eduIndex) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === eduIndex
          ? { ...item, details: [...(item.details || []), { label: '', value: '' }] }
          : item
      )
    );
  };

  const updateDetailRow = (eduIndex, detailIndex, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== eduIndex) return item;
        const details = (item.details || []).map((d, dIdx) =>
          dIdx === detailIndex ? { ...d, [field]: value } : d
        );
        return { ...item, details };
      })
    );
  };

  const removeDetailRow = (eduIndex, detailIndex) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== eduIndex) return item;
        return {
          ...item,
          details: (item.details || []).filter((_, dIdx) => dIdx !== detailIndex),
        };
      })
    );
  };

  const handleAddEducation = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `edu-${Date.now()}`,
        degree: '',
        institution: '',
        statusOrYear: '',
        summaryScore: '',
        details: [],
        published: true,
      },
    ]);
  };

  const handleDeleteEducation = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    const cleaned = items
      .map((edu) => ({
        ...edu,
        degree: edu.degree.trim(),
        institution: edu.institution.trim(),
        statusOrYear: edu.statusOrYear.trim(),
        summaryScore: (edu.summaryScore || '').trim(),
        details: (edu.details || [])
          .map((d) => ({ label: d.label.trim(), value: d.value.trim() }))
          .filter((d) => d.label || d.value),
      }))
      .filter((edu) => edu.degree || edu.institution);

    const res = await updateSection('education', cleaned);
    if (res.ok) {
      showToast('Education details saved to database.', 'success');
    } else {
      showToast(res.error || 'Could not save education.', 'error');
    }
  };

  const handleCancel = () => {
    setItems(data.education || []);
    showToast('Unsaved education edits discarded.', 'info');
  };

  return (
    <div className="card admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Education History ({items.length})</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Edit degrees, colleges, status/year, and individual semester or overall percentages.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleAddEducation}>
          <Plus size={15} />
          <span>Add Education</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {items.map((edu, index) => (
          <div
            key={edu.id}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <strong style={{ color: 'var(--accent-soft)' }}>Entry #{index + 1}</strong>
              <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={edu.published !== false}
                  onChange={(e) => updateItem(index, 'published', e.target.checked)}
                />
                Published
              </label>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleDeleteEducation(index)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Degree / Qualification</label>
                <input
                  className="field-input"
                  value={edu.degree}
                  onChange={(e) => updateItem(index, 'degree', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">College / School</label>
                <input
                  className="field-input"
                  value={edu.institution}
                  onChange={(e) => updateItem(index, 'institution', e.target.value)}
                />
              </div>
            </div>

            <div className="admin-two-col">
              <div className="field-group">
                <label className="field-label">Status or Year (e.g., Pursuing, 2024)</label>
                <input
                  className="field-input"
                  value={edu.statusOrYear}
                  onChange={(e) => updateItem(index, 'statusOrYear', e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Overall Percentage (leave blank if pursuing)</label>
                <input
                  className="field-input"
                  placeholder="e.g. 93.66%"
                  value={edu.summaryScore || ''}
                  onChange={(e) => updateItem(index, 'summaryScore', e.target.value)}
                />
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <span className="field-label">Semester / Breakdown Marks</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => addDetailRow(index)}
                >
                  <Plus size={14} />
                  <span>Add Mark</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(edu.details || []).map((row, dIdx) => (
                  <div key={dIdx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      className="field-input"
                      placeholder="Label (e.g. 1st Semester)"
                      value={row.label}
                      onChange={(e) => updateDetailRow(index, dIdx, 'label', e.target.value)}
                    />
                    <input
                      className="field-input"
                      placeholder="Score (e.g. 93.4%)"
                      value={row.value}
                      onChange={(e) => updateDetailRow(index, dIdx, 'value', e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-icon"
                      aria-label="Remove mark"
                      onClick={() => removeDetailRow(index, dIdx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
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
