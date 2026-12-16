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

  // Strictly isolated by activeMode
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

  return (
    <div className="space-y-6">
      {/* Hero Banner adapted to Isolated Mode */}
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

      {/* KPI Summary Cards */}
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

      {/* Search & Filter Bar */}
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

        {/* Color Filter Pills */}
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

      {/* Tasks Grid (Bandeja de Entrada & Próximos Trabajos v0.1.0) */}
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
