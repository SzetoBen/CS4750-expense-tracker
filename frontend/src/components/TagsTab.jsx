import { useState } from 'react';
import { Check, Pencil, Plus, Tag as TagIcon, Trash2, X } from 'lucide-react';
import { tagsApi } from '../lib/api';

export default function TagsTab({ tags, onTagsChanged }) {
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setError('');
    setCreating(true);
    try {
      await tagsApi.create(trimmed);
      setNewName('');
      await onTagsChanged();
    } catch (err) {
      setError(err.message || 'Could not create tag.');
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(tagId) {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    setError('');
    setSavingEdit(true);
    try {
      await tagsApi.update(tagId, trimmed);
      setEditingId(null);
      setEditingName('');
      await onTagsChanged();
    } catch (err) {
      setError(err.message || 'Could not rename tag.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(tag) {
    if (!window.confirm(`Delete tag "#${tag.name}"? It will be removed from any expenses.`)) return;
    setError('');
    try {
      await tagsApi.remove(tag.tag_id);
      await onTagsChanged();
    } catch (err) {
      setError(err.message || 'Could not delete tag.');
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif text-2xl font-medium text-ink">Tags</h2>
        <p className="text-xs text-muted mt-0.5">
          Create custom labels to group and filter expenses across categories.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-border rounded-xl p-4 shadow-2xs flex flex-wrap sm:flex-nowrap items-center gap-3"
      >
        <input
          type="text"
          maxLength={100}
          required
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New tag name (e.g. Essential, Work, Travel)"
          className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
        />
        <button
          type="submit"
          disabled={creating || !newName.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-olive text-white rounded-lg hover:bg-olive-hover disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {creating ? 'Adding...' : 'Create Tag'}
        </button>
      </form>

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {tags.length === 0 ? (
        <div className="bg-white border border-border rounded-xl p-10 text-center shadow-2xs">
          <div className="w-10 h-10 rounded-full bg-cream mx-auto flex items-center justify-center text-muted mb-3">
            <TagIcon className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-semibold text-ink">No tags yet</h3>
          <p className="text-xs text-muted mt-1">
            Add your first tag above to start labeling expenses.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-border rounded-xl shadow-2xs divide-y divide-border/70">
          {tags.map((tag) => {
            const isEditing = editingId === tag.tag_id;
            return (
              <div
                key={tag.tag_id}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-cream/40 transition-colors"
              >
                {isEditing ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      maxLength={100}
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveEdit(tag.tag_id);
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                      autoFocus
                      className="flex-1 max-w-xs px-2.5 py-1.5 text-sm bg-cream/60 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-olive/20 focus:border-olive"
                    />
                    <button
                      type="button"
                      disabled={savingEdit || !editingName.trim()}
                      onClick={() => handleSaveEdit(tag.tag_id)}
                      aria-label="Save tag name"
                      className="p-1.5 rounded-md text-olive hover:bg-cream cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel rename"
                      className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-cream cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-cream text-ink border border-border">
                    #{tag.name}
                  </span>
                )}

                {!isEditing && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(tag.tag_id);
                        setEditingName(tag.name);
                      }}
                      title="Rename tag"
                      className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-cream-dark/60 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tag)}
                      title="Delete tag"
                      className="p-1.5 rounded-md text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

