import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Zap,
  ShieldCheck,
  Sparkles,
  Layers,
  CalendarClock,
  Database,
  CheckCircle2,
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
  const isCrafted = designTheme === 'crafted';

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
        return (
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          customStr.includes(q)
        );
      })
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  }, [modeTasks, searchQuery, filterColor, showCompleted]);

  const pendingCount = modeTasks.filter((t) => t.status !== 'done').length;
  const doneCount = modeTasks.filter((t) => t.status === 'done').length;

  // Calculate total annual/periodic EUR estimate in Personal mode for authentic ledger utility
  const totalScheduledEur = useMemo(() => {
    if (isWork) return 0;
    return modeTasks
      .filter((t) => t.status !== 'done')
      .reduce((acc, t) => {
        const num = parseFloat(t.customValues?.amountEur || '0');
        return acc + (Number.isFinite(num) ? num : 0);
      }, 0);
  }, [modeTasks, isWork]);

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }, []);

  // ==========================================================================
  // TEMA 2: "ATELIER" — Zero gradients, zero AI badges, authentic Swiss/Editorial
  // ==========================================================================
  if (isCrafted) {
    return (
      <div className="space-y-6">
        {/* Masthead Header: Engineering Ledger (Work) vs Editorial Notebook (Personal) */}
        <header
          className="pb-5 border-b flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
          style={{ borderColor: 'var(--psp-border-strong)' }}
        >
          <div>
            <div
              className="text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center gap-2"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              <span>{formattedDate}</span>
              <span>·</span>
              <span className="font-mono">
                {storageHealth?.persisted ? 'DB PERSISTENTE' : 'DB LOCAL'}
              </span>
            </div>

            <h1
              className={`mt-1.5 psp-heading ${
                isWork
                  ? 'text-2xl sm:text-[28px] font-bold tracking-tight'
                  : 'text-2xl sm:text-[32px] font-normal tracking-normal'
              }`}
              style={{ color: 'var(--psp-text)' }}
            >
              {isWork ? 'Cuaderno de Operaciones y Activos' : 'Cuaderno Personal y Renovaciones'}
            </h1>

            <p className="mt-1 text-xs sm:text-sm max-w-2xl" style={{ color: 'var(--psp-text-2)' }}>
              {isWork
                ? 'Registro local de órdenes de trabajo, descargos en SET, parques eólicos, plantas FV y contratas.'
                : 'Archivo privado de pólizas, vencimientos, suscripciones y gestiones domésticas fuera del horario laboral.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewTask}
            className="psp-btn-primary self-start sm:self-auto shrink-0 inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold transition active:translate-y-[1px]"
          >
            <Plus className="w-4 h-4" strokeWidth={2.25} />
            {isWork ? 'Registrar OT / Actuación' : 'Anotar entrada'}
          </button>
        </header>

        {/* Ruled Horizontal Ledger Strip (Instead of 4 floating SaaS KPI cards with neon icons) */}
        <div
          className="psp-surface border grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x"
          style={{ borderColor: 'var(--psp-border)' }}
        >
          <div className="px-4 py-3" style={{ borderColor: 'var(--psp-border)' }}>
            <span
              className="block text-[11px] uppercase tracking-wider font-medium"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              {isWork ? 'OTs / Tareas abiertas' : 'Pendientes activos'}
            </span>
            <span
              className="mt-0.5 block text-2xl font-bold psp-tabular psp-heading"
              style={{ color: 'var(--psp-text)' }}
            >
              {pendingCount}
            </span>
          </div>

          <div className="px-4 py-3" style={{ borderColor: 'var(--psp-border)' }}>
            <span
              className="block text-[11px] uppercase tracking-wider font-medium"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              {isWork ? 'Cerradas' : 'Importe previsto'}
            </span>
            <span
              className="mt-0.5 block text-2xl font-bold psp-tabular psp-heading"
              style={{ color: 'var(--psp-text)' }}
            >
              {isWork ? doneCount : `${totalScheduledEur.toLocaleString('es-ES')} €`}
            </span>
          </div>

          <div className="px-4 py-3" style={{ borderColor: 'var(--psp-border)' }}>
            <span
              className="block text-[11px] uppercase tracking-wider font-medium"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              {isWork ? 'Plantas y Contratas' : 'Entidades registradas'}
            </span>
            <span
              className="mt-0.5 block text-2xl font-bold psp-tabular psp-heading"
              style={{ color: 'var(--psp-text)' }}
            >
              {modeCatalogs.length}
            </span>
          </div>

          <div className="px-4 py-3" style={{ borderColor: 'var(--psp-border)' }}>
            <span
              className="block text-[11px] uppercase tracking-wider font-medium"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              Almacenamiento
            </span>
            <span
              className="mt-1 block text-sm font-mono font-semibold"
              style={{ color: 'var(--psp-text-2)' }}
            >
              IndexedDB · Offline
            </span>
          </div>
        </div>

        {/* Clean Mechanical Filter & Search Toolbar */}
        <div
          className="psp-surface border p-3.5 space-y-3"
          style={{ borderColor: 'var(--psp-border)' }}
        >
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--psp-text-muted)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isWork
                    ? 'Filtrar por instalación, SET, código OT, proveedor...'
                    : 'Filtrar por póliza, aseguradora, suscripción o nota...'
                }
                className="psp-input w-full pl-9 pr-3.5 py-2 text-sm"
              />
            </div>

            <label
              className="inline-flex items-center gap-2 text-xs font-medium px-1 select-none cursor-pointer"
              style={{ color: 'var(--psp-text-2)' }}
            >
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
                className="rounded"
                style={{ accentColor: 'var(--psp-accent)' }}
              />
              Incluir completadas ({doneCount})
            </label>
          </div>

          {/* Tactile Tab Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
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
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border shrink-0 transition"
                  style={{
                    borderRadius: 'var(--psp-radius-ctrl)',
                    backgroundColor: selected ? `${c.hex}18` : 'transparent',
                    borderColor: selected ? c.hex : 'var(--psp-border)',
                    color: selected ? c.hex : 'var(--psp-text-2)'
                  }}
                >
                  <span
                    className="w-2 h-2"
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

        {/* Cards Ledger Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-xs font-bold uppercase tracking-[0.12em]"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              {isWork ? 'Listado de Actuaciones' : 'Entradas y Vencimientos'} · {filteredTasks.length}
            </h2>
          </div>

          {filteredTasks.length === 0 ? (
            <div
              className="border border-dashed p-10 text-center"
              style={{
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-card)'
              }}
            >
              <p className="text-sm" style={{ color: 'var(--psp-text-2)' }}>
                Sin entradas que coincidan con el filtro seleccionado.
              </p>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="psp-btn-primary mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Añadir entrada
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredTasks.map((task) => (
                <TaskCardPreview
                  key={task.id}
                  task={task}
                  palette={palette}
                  cardColorStyle={cardColorStyle}
                  designTheme={designTheme}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                  onToggleDone={onToggleDone}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================================================
  // TEMA 1: "CLASSIC" (Original Digital Theme)
  // ==========================================================================
  return (
    <div className="space-y-6">
      <div
        className={`relative overflow-hidden rounded-3xl p-5 sm:p-7 text-white shadow-xl ${
          isWork
            ? 'bg-gradient-to-br from-teal-800 via-teal-700 to-slate-900'
            : 'bg-gradient-to-br from-indigo-700 via-violet-700 to-slate-900'
        }`}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
              {isWork ? <Zap className="w-3.5 h-3.5 text-amber-300" /> : <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />}
              {isWork
                ? 'Entorno Profesional Aislado · Energías Renovables'
                : 'Entorno Personal Aislado · Seguros, Suscripciones y Día a Día'}
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
              {isWork ? 'Centro de Control Operativo' : 'Mi Espacio Personal & Renovaciones'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/80 max-w-2xl">
              {isWork
                ? 'Gestiona plantas FV, parques eólicos, SETs, proveedores y descargos. Cada planta o contrata nueva que escribas alimenta automáticamente el autocompletado.'
                : 'Controla pólizas de seguros, caducidades de ITV, suscripciones y tareas personales sin mezclarlo jamás con los datos del trabajo.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewTask}
            className="self-start sm:self-center shrink-0 inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white text-slate-900 font-bold text-sm shadow-lg hover:bg-slate-100 active:scale-[0.99] transition"
          >
            <Plus className="w-4 h-4" />
            {isWork ? 'Nueva OT / Tarea' : 'Nueva Renovación / Tarea'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Activas ({isWork ? 'Trabajo' : 'Personal'})</span>
            <Layers className="w-4 h-4 text-teal-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{pendingCount}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">En bandeja / próximos</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Completadas</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{doneCount}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Cerradas en este modo</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Autocompletado</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{modeCatalogs.length}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {isWork ? 'Plantas, contratas y clientes' : 'Compañías y entidades'}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Motor IndexedDB</span>
            <Database className="w-4 h-4 text-sky-500" />
          </div>
          <p className="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {storageHealth?.persisted ? 'Persistente' : 'Local Activo'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">100% Offline sin nube</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isWork
                  ? 'Buscar por planta, SET, proveedor, código OT o título...'
                  : 'Buscar seguro, compañía, suscripción, ITV o nota...'
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 px-2 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="rounded border-slate-300"
            />
            Mostrar completadas
          </label>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
          <button
            type="button"
            onClick={() => setFilterColor('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition ${
              filterColor === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Todos
          </button>
          {palette.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilterColor(filterColor === c.id ? 'all' : c.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition ${
                filterColor === c.id ? 'ring-2 ring-offset-1 dark:ring-offset-slate-900' : 'opacity-80 hover:opacity-100'
              }`}
              style={{
                backgroundColor: `${c.hex}18`,
                color: c.hex
              }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.hex }} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <CalendarClock className="w-4 h-4" />
            Bandeja Rápida & Próximos Vencimientos ({filteredTasks.length})
          </h2>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              No hay registros que coincidan en este modo.
            </p>
            <button
              type="button"
              onClick={onOpenNewTask}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              Crear primer registro
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTasks.map((task) => (
              <TaskCardPreview
                key={task.id}
                task={task}
                palette={palette}
                cardColorStyle={cardColorStyle}
                designTheme={designTheme}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onToggleDone={onToggleDone}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
