import React, { useState, useEffect } from 'react';
import { X, Save, Sparkles } from 'lucide-react';
import AutocompleteInput from './AutocompleteInput';

export default function QuickCaptureModal({
  open,
  onClose,
  onSave,
  activeMode,
  designTheme = 'classic',
  palette = [],
  fieldDefs = [],
  catalogs = [],
  editingTask = null
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [colorId, setColorId] = useState('');
  const [priority, setPriority] = useState('media');
  const [dueDate, setDueDate] = useState('');
  const [customValues, setCustomValues] = useState({});

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setColorId(editingTask.colorId || palette[0]?.id || '');
      setPriority(editingTask.priority || 'media');
      setDueDate(editingTask.dueDate || '');
      setCustomValues(editingTask.customValues || {});
    } else {
      setTitle('');
      setDescription('');
      setColorId(palette[0]?.id || '');
      setPriority('media');
      setDueDate(new Date().toISOString().slice(0, 10));
      setCustomValues({});
    }
  }, [open, editingTask, palette]);

  if (!open) return null;

  const activeFields = fieldDefs.filter((f) => f.mode === activeMode && f.enabled !== false);
  const isWork = activeMode === 'work';
  const isCrafted = designTheme === 'crafted';

  const handleFieldChange = (key, val) => {
    setCustomValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const learnedEntries = [];
    for (const f of activeFields) {
      if (f.type === 'autocomplete' && customValues[f.key]) {
        learnedEntries.push({
          category: f.catalogCategory || f.key,
          value: customValues[f.key]
        });
      }
    }

    const payload = {
      id: editingTask ? editingTask.id : `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: activeMode,
      status: editingTask ? editingTask.status : 'inbox',
      title: title.trim(),
      description: description.trim(),
      colorId: colorId || palette[0]?.id,
      priority,
      dueDate,
      customValues,
      createdAt: editingTask ? editingTask.createdAt : Date.now(),
      updatedAt: Date.now()
    };

    onSave(payload, learnedEntries);
  };

  if (isCrafted) {
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4">
        <div
          className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col border shadow-2xl overflow-hidden"
          style={{
            backgroundColor: 'var(--psp-surface)',
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-card)'
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-5 py-4 border-b"
            style={{
              borderColor: 'var(--psp-border)',
              backgroundColor: 'var(--psp-surface-2)'
            }}
          >
            <div>
              <span
                className="text-[10px] font-mono font-bold uppercase tracking-[0.14em]"
                style={{ color: 'var(--psp-accent)' }}
              >
                {isWork ? 'FICHA TÉCNICA · RENOVABLES' : 'CUADERNO PERSONAL · ENTRADA'}
              </span>
              <h2
                className="text-lg font-bold psp-heading mt-0.5"
                style={{ color: 'var(--psp-text)' }}
              >
                {editingTask
                  ? 'Editar entrada'
                  : isWork
                  ? 'Registrar orden de trabajo / actuación'
                  : 'Nueva renovación o recordatorio'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 border transition"
              style={{
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-ctrl)',
                color: 'var(--psp-text-2)'
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4">
            <div>
              <label
                className="block text-xs font-semibold mb-1"
                style={{ color: 'var(--psp-text-2)' }}
              >
                Título *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isWork
                    ? 'Ej. Revisión protecciones SET / Seguimiento proveedor seguidores...'
                    : 'Ej. Renovación seguro hogar / Caducidad ITV / Suscripción...'
                }
                className="psp-input w-full px-3 py-2 text-sm font-medium"
              />
            </div>

            <div>
              <label
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--psp-text-2)' }}
              >
                Clasificación por color
              </label>
              <div className="flex flex-wrap gap-1.5">
                {palette.map((c) => {
                  const active = colorId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColorId(c.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border transition"
                      style={{
                        borderRadius: 'var(--psp-radius-ctrl)',
                        backgroundColor: active ? `${c.hex}18` : 'transparent',
                        borderColor: active ? c.hex : 'var(--psp-border-strong)',
                        color: active ? c.hex : 'var(--psp-text-2)'
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5"
                        style={{
                          backgroundColor: c.hex,
                          borderRadius: isWork ? '1px' : '9999px'
                        }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  className="block text-xs font-semibold mb-1"
                  style={{ color: 'var(--psp-text-2)' }}
                >
                  Fecha objetivo / Vencimiento
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="psp-input w-full px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label
                  className="block text-xs font-semibold mb-1"
                  style={{ color: 'var(--psp-text-2)' }}
                >
                  Prioridad
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="psp-input w-full px-3 py-2 text-sm"
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta / Crítica</option>
                </select>
              </div>
            </div>

            <div
              className="pt-3 border-t"
              style={{ borderColor: 'var(--psp-border)' }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--psp-text-muted)' }}
                >
                  {isWork ? 'Datos técnicos de instalación y actores' : 'Detalles de póliza, entidad o renovación'}
                </span>
                <span
                  className="text-[11px] font-mono"
                  style={{ color: 'var(--psp-text-muted)' }}
                >
                  Catálogo auto-aprendido
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeFields.map((field) => {
                  const val = customValues[field.key] || '';
                  const fieldSuggestions = catalogs.filter(
                    (c) =>
                      c.mode === activeMode &&
                      c.category === (field.catalogCategory || field.key)
                  );

                  return (
                    <div key={field.id}>
                      <label
                        className="block text-xs font-medium mb-1"
                        style={{ color: 'var(--psp-text-2)' }}
                      >
                        {field.label}
                      </label>
                      {field.type === 'autocomplete' ? (
                        <AutocompleteInput
                          value={val}
                          onChange={(v) => handleFieldChange(field.key, v)}
                          suggestions={fieldSuggestions}
                          placeholder={field.placeholder || 'Escribe o elige...'}
                          accentMode={activeMode}
                          isCrafted={true}
                        />
                      ) : field.type === 'select' ? (
                        <select
                          value={val}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          className="psp-input w-full px-3 py-2 text-sm"
                        >
                          <option value="">— Seleccionar —</option>
                          {(field.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                          step={field.type === 'number' ? 'any' : undefined}
                          value={val}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          placeholder={field.placeholder || ''}
                          className="psp-input w-full px-3 py-2 text-sm"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                className="block text-xs font-semibold mb-1"
                style={{ color: 'var(--psp-text-2)' }}
              >
                Observaciones / Notas
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Anotaciones adicionales, teléfonos, referencias..."
                className="psp-input w-full px-3 py-2 text-sm resize-none"
              />
            </div>

            <div
              className="flex items-center justify-end gap-2.5 pt-3 border-t"
              style={{ borderColor: 'var(--psp-border)' }}
            >
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold border transition"
                style={{
                  borderColor: 'var(--psp-border-strong)',
                  borderRadius: 'var(--psp-radius-ctrl)',
                  color: 'var(--psp-text-2)'
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="psp-btn-primary inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold transition"
              >
                <Save className="w-4 h-4" />
                Guardar entrada
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Classic Modal
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                isWork
                  ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
                  : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
              }`}
            >
              {isWork ? 'Modo Profesional · Renovables' : 'Modo Personal · Vida & Renovaciones'}
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
              {editingTask ? 'Editar Registro' : isWork ? 'Nueva Tarea / OT / Actuación' : 'Nueva Tarea / Renovación / Aviso'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Título *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isWork
                  ? 'Ej. Revisión protecciones SET / Seguimiento proveedor seguidores...'
                  : 'Ej. Renovación seguro hogar / Caducidad ITV / Suscripción...'
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Etiqueta de Color
            </label>
            <div className="flex flex-wrap gap-2">
              {palette.map((c) => {
                const active = colorId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorId(c.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      active
                        ? 'ring-2 ring-offset-1 dark:ring-offset-slate-900 scale-[1.02]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: `${c.hex}18`,
                      borderColor: active ? c.hex : `${c.hex}40`,
                      color: c.hex
                    }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Fecha objetivo / Vencimiento
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none"
              >
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta / Crítica</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Campos del Modo {isWork ? 'Profesional (Editables)' : 'Personal (Editables)'}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                <Sparkles className="w-3 h-3" />
                Auto-aprendizaje activo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {activeFields.map((field) => {
                const val = customValues[field.key] || '';
                const fieldSuggestions = catalogs.filter(
                  (c) =>
                    c.mode === activeMode &&
                    c.category === (field.catalogCategory || field.key)
                );

                return (
                  <div key={field.id}>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {field.label}
                    </label>
                    {field.type === 'autocomplete' ? (
                      <AutocompleteInput
                        value={val}
                        onChange={(v) => handleFieldChange(field.key, v)}
                        suggestions={fieldSuggestions}
                        placeholder={field.placeholder || 'Escribe o elige...'}
                        accentMode={activeMode}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        value={val}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none"
                      >
                        <option value="">— Seleccionar —</option>
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                        step={field.type === 'number' ? 'any' : undefined}
                        value={val}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        placeholder={field.placeholder || ''}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Notas / Detalles
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Añade observaciones, teléfonos de contacto, estado o referencias..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 pb-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg transition ${
                isWork
                  ? 'bg-teal-600 hover:bg-teal-500 shadow-teal-600/25'
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/25'
              }`}
            >
              <Save className="w-4 h-4" />
              Guardar en IndexedDB
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
