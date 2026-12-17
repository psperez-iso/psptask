import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter
} from 'lucide-react';
import TaskCardPreview from './TaskCardPreview';

export default function InboxDashboardView({
  activeMode,
  designTheme = 'classic',
  tasks = [],
  palette = [],
  cardColorStyle,
  catalogs = [],
  attachmentSummaries = {},
  storageHealth,
  onOpenNewTask,
  onEditTask,
  onDeleteTask,
  onToggleDone
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterColor, setFilterColor] = useState('all');
  const [showCompleted, setShowCompleted] = useState(true);

  const isWork = activeMode === 'work';

  const modeTasks = useMemo(
    () => tasks.filter((t) => t.mode === activeMode),
    [tasks, activeMode]
  );

  const modeCatalogs = useMemo(
    () => catalogs.filter((c) => c.mode === activeMode),
    [catalogs, activeMode]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modeTasks
      .filter((t) => {
        if (!showCompleted && t.status === 'done') return false;
        if (filterColor !== 'all' && t.colorId !== filterColor) return false;
        if (!q) return true;
        const customStr = Object.values(t.customValues || {}).join(' ').toLowerCase();
        const emailsStr = (t.emails || [])
          .map((e) => `${e.addressOrSubject} ${e.note}`)
          .join(' ')
          .toLowerCase();
        const checksStr = (t.checklist || []).map((c) => c.text).join(' ').toLowerCase();
        const commentsStr =
          (t.quickNotes || '').toLowerCase() +
          ' ' +
          (t.comments || []).map((c) => c.text).join(' ').toLowerCase();

        return (
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          customStr.includes(q) ||
          emailsStr.includes(q) ||
          checksStr.includes(q) ||
          commentsStr.includes(q)
        );
      })
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  }, [modeTasks, searchQuery, filterColor, showCompleted]);

  const pendingCount = modeTasks.filter((t) => t.status !== 'done').length;
  const doneCount = modeTasks.filter((t) => t.status === 'done').length;

  const totalScheduledEur = useMemo(() => {
    if (isWork) return 0;
    return modeTasks
      .filter((t) => t.status !== 'done')
      .reduce((acc, t) => {
        const num = parseFloat(t.customValues?.amountEur || '0');
        return acc + (Number.isFinite(num) ? num : 0);
      }, 0);
  }, [modeTasks, isWork]);

  return (
    <div className="space-y-4 w-full">
      {/* Compact Top Control Bar: Search + Inline Metrics + Color Filters (No giant banner!) */}
      <div className="psp-surface p-3 sm:p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--psp-text-muted)' }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isWork
                  ? 'Buscar por planta, SET, proveedor, código OT, correo, checklist o nota...'
                  : 'Buscar por seguro, compañía, suscripción, ITV, correo o nota...'
              }
              className="psp-input w-full pl-10 pr-4 py-2 text-sm"
            />
          </div>

          {/* Slim Inline Metrics Strip */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs psp-tabular shrink-0">
            <span
              className="px-2.5 py-1.5 border font-semibold"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                borderColor: 'var(--psp-border)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              Activas: <strong>{pendingCount}</strong>
            </span>

            <span
              className="px-2.5 py-1.5 border font-semibold"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                borderColor: 'var(--psp-border)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              {isWork ? (
                <>
                  Cerradas: <strong>{doneCount}</strong>
                </>
              ) : (
                <>
                  Previsto: <strong>{totalScheduledEur.toLocaleString('es-ES')} €</strong>
                </>
              )}
            </span>

            <span
              className="hidden sm:inline-block px-2.5 py-1.5 border"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                borderColor: 'var(--psp-border)',
                borderRadius: 'var(--psp-radius-ctrl)',
                color: 'var(--psp-text-2)'
              }}
              title="Entradas aprendidas en autocompletado"
            >
              Catálogo: <strong>{modeCatalogs.length}</strong>
            </span>

            <span
              className="hidden xl:inline-block px-2.5 py-1.5 border font-mono text-[11px]"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                borderColor: 'var(--psp-border)',
                borderRadius: 'var(--psp-radius-ctrl)',
                color: 'var(--psp-text-muted)'
              }}
            >
              {storageHealth?.persisted ? 'DB Persistente' : 'DB Local'}
            </span>

            <label
              className="inline-flex items-center gap-1.5 font-medium px-1.5 select-none cursor-pointer ml-auto lg:ml-1"
              style={{ color: 'var(--psp-text-2)' }}
            >
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
                className="rounded"
                style={{ accentColor: 'var(--psp-accent)' }}
              />
              Ver cerradas ({doneCount})
            </label>
          </div>
        </div>

        {/* Color Tag Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <Filter
            className="w-3.5 h-3.5 shrink-0 mr-1"
            style={{ color: 'var(--psp-text-muted)' }}
          />
          <button
            type="button"
            onClick={() => setFilterColor('all')}
            className="px-2.5 py-1 text-xs font-semibold border shrink-0 transition"
            style={{
              borderRadius: 'var(--psp-radius-ctrl)',
              backgroundColor:
                filterColor === 'all' ? 'var(--psp-text)' : 'var(--psp-surface-2)',
              borderColor:
                filterColor === 'all' ? 'var(--psp-text)' : 'var(--psp-border)',
              color:
                filterColor === 'all' ? 'var(--psp-surface)' : 'var(--psp-text-2)'
            }}
          >
            Todas ({modeTasks.length})
          </button>

          {palette.map((c) => {
            const selected = filterColor === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilterColor(selected ? 'all' : c.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border shrink-0 transition"
                style={{
                  borderRadius: 'var(--psp-radius-ctrl)',
                  backgroundColor: selected ? `${c.hex}20` : 'transparent',
                  borderColor: selected ? c.hex : 'var(--psp-border)',
                  color: selected ? c.hex : 'var(--psp-text-2)'
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Responsive Grid (Scales cleanly up to Ultrawide / 4K Monitors!) */}
      {filteredTasks.length === 0 ? (
        <div
          className="border border-dashed p-10 text-center"
          style={{
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-card)'
          }}
        >
          <p className="text-sm font-medium" style={{ color: 'var(--psp-text-2)' }}>
            No hay registros que coincidan con el filtro en este entorno.
          </p>
          <button
            type="button"
            onClick={onOpenNewTask}
            className="psp-btn-primary mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            {isWork ? '+ Nueva OT / Tarea' : '+ Nueva Renovación / Tarea'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2100px]:grid-cols-6 gap-3.5 sm:gap-4">
          {filteredTasks.map((task) => (
            <TaskCardPreview
              key={task.id}
              task={task}
              palette={palette}
              cardColorStyle={cardColorStyle}
              designTheme={designTheme}
              attachmentSummary={attachmentSummaries[task.id] || null}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onToggleDone={onToggleDone}
            />
          ))}
        </div>
      )}
    </div>
  );
}
