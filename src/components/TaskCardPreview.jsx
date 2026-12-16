import React from 'react';
import { Calendar, Trash2, Edit3, Tag, Building2, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function TaskCardPreview({
  task,
  palette = [],
  cardColorStyle = 'stripe',
  onEdit,
  onDelete,
  onToggleDone
}) {
  const colorObj = palette.find((c) => c.id === task.colorId) || palette[0] || {
    name: 'General',
    hex: '#14b8a6'
  };
  const hex = colorObj.hex;
  const isDone = task.status === 'done';

  // Dynamic card styling according to user's selected style in Settings
  let containerStyle = {};
  let containerClasses =
    'group relative rounded-2xl border transition-all duration-200 p-4 shadow-sm hover:shadow-md ';

  if (cardColorStyle === 'full') {
    containerStyle = {
      backgroundColor: `${hex}18`,
      borderColor: `${hex}55`
    };
    containerClasses += 'dark:bg-opacity-20';
  } else if (cardColorStyle === 'glow') {
    containerStyle = {
      borderColor: hex,
      boxShadow: `0 0 0 1px ${hex}30, 0 6px 18px -6px ${hex}40`
    };
    containerClasses += 'bg-white dark:bg-slate-900';
  } else if (cardColorStyle === 'minimal') {
    containerClasses +=
      'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800';
  } else {
    // 'stripe' default
    containerStyle = {
      borderLeftWidth: '5px',
      borderLeftColor: hex
    };
    containerClasses +=
      'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800';
  }

  const cv = task.customValues || {};

  return (
    <div className={containerClasses} style={containerStyle}>
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: `${hex}22`,
              color: hex
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: hex }} />
            {colorObj.name}
          </span>

          {task.mode === 'work' && cv.ticketCode && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {cv.ticketCode}
            </span>
          )}

          {task.mode === 'personal' && cv.amountEur && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              {cv.amountEur} € {cv.renewalCycle && cv.renewalCycle !== 'Puntual (Sin renovación)' ? `· ${cv.renewalCycle}` : ''}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onToggleDone(task)}
            title={isDone ? 'Reabrir' : 'Marcar completada'}
            className={`p-1.5 rounded-lg transition ${
              isDone
                ? 'text-emerald-500 bg-emerald-500/10'
                : 'text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Editar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Eliminar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <h3
        className={`mt-2.5 font-semibold text-sm sm:text-base leading-snug ${
          isDone
            ? 'line-through text-slate-400 dark:text-slate-500'
            : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        {task.title}
      </h3>

      {task.description && (
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Domain-specific chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
        {task.mode === 'work' && cv.plantName && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 font-medium">
            <Zap className="w-3 h-3" />
            {cv.plantName}
          </span>
        )}
        {task.mode === 'work' && cv.supplier && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Building2 className="w-3 h-3 text-slate-400" />
            {cv.supplier}
          </span>
        )}
        {task.mode === 'personal' && cv.providerCompany && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium">
            <ShieldCheck className="w-3 h-3" />
            {cv.providerCompany}
          </span>
        )}
        {task.mode === 'personal' && cv.noticeDays && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <Tag className="w-3 h-3" />
            Preaviso {cv.noticeDays}d
          </span>
        )}

        {/* Render any user-added custom fields dynamically */}
        {Object.entries(cv).map(([k, val]) => {
          const reserved = [
            'plantName',
            'technology',
            'interventionType',
            'supplier',
            'client',
            'ticketCode',
            'lifeCategory',
            'providerCompany',
            'amountEur',
            'renewalCycle',
            'noticeDays'
          ];
          if (reserved.includes(k) || !val) return null;
          return (
            <span
              key={k}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {val}
            </span>
          );
        })}

        {task.dueDate && (
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            {task.dueDate}
          </span>
        )}
      </div>
    </div>
  );
}
