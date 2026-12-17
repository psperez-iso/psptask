import React from 'react';
import {
  Calendar,
  Trash2,
  Edit3,
  Tag,
  Building2,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Check
} from 'lucide-react';

export default function TaskCardPreview({
  task,
  palette = [],
  cardColorStyle = 'stripe',
  designTheme = 'classic',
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
  const cv = task.customValues || {};
  const isWork = task.mode === 'work';

  // ========================================================================
  // TEMA 2: "ATELIER" — Human-crafted Engineering Index Card / Editorial Sheet
  // ========================================================================
  if (designTheme === 'crafted') {
    let customStyle = {
      backgroundColor: 'var(--psp-surface)',
      borderColor: 'var(--psp-border)',
      borderRadius: 'var(--psp-radius-card)',
      boxShadow: 'var(--psp-shadow-card)'
    };

    if (cardColorStyle === 'stripe') {
      customStyle.borderLeftWidth = '4px';
      customStyle.borderLeftColor = hex;
    } else if (cardColorStyle === 'full') {
      customStyle.backgroundColor = `color-mix(in srgb, ${hex} 10%, var(--psp-surface))`;
      customStyle.borderColor = `color-mix(in srgb, ${hex} 36%, var(--psp-border))`;
    } else if (cardColorStyle === 'glow') {
      customStyle.borderTopWidth = '3px';
      customStyle.borderTopColor = hex;
      customStyle.borderColor = `color-mix(in srgb, ${hex} 40%, var(--psp-border))`;
    }

    const reservedKeys = [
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

    const extraEntries = Object.entries(cv).filter(
      ([k, val]) => !reservedKeys.includes(k) && val
    );

    return (
      <article
        className="group relative border transition-colors duration-150 flex flex-col justify-between p-4"
        style={customStyle}
      >
        <div>
          {/* Top Metadata Line: Stamped Reference / Category + Minimalist Controls */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase"
                style={{ color: hex }}
              >
                <span
                  className="w-2 h-2 inline-block"
                  style={{
                    backgroundColor: hex,
                    borderRadius: isWork ? '1px' : '9999px'
                  }}
                />
                {colorObj.name}
              </span>

              {isWork && cv.ticketCode && (
                <span
                  className="text-[11px] font-mono px-1.5 py-0.5 border psp-tabular"
                  style={{
                    backgroundColor: 'var(--psp-surface-2)',
                    borderColor: 'var(--psp-border-strong)',
                    color: 'var(--psp-text)',
                    borderRadius: '3px'
                  }}
                >
                  {cv.ticketCode}
                </span>
              )}

              {!isWork && cv.amountEur && (
                <span
                  className="text-xs font-semibold px-2 py-0.5 border psp-tabular"
                  style={{
                    backgroundColor: 'var(--psp-surface-2)',
                    borderColor: 'var(--psp-border)',
                    color: 'var(--psp-text)',
                    borderRadius: '4px'
                  }}
                >
                  {cv.amountEur} €
                  {cv.renewalCycle && cv.renewalCycle !== 'Puntual (Sin renovación)'
                    ? ` / ${cv.renewalCycle.toLowerCase()}`
                    : ''}
                </span>
              )}
            </div>

            {/* Tactile Mechanical Checkbox & Discrete Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleDone(task)}
                title={isDone ? 'Reabrir' : 'Completar'}
                className="w-6 h-6 flex items-center justify-center border transition"
                style={{
                  borderRadius: isWork ? '3px' : '9999px',
                  borderColor: isDone ? 'var(--psp-accent)' : 'var(--psp-border-strong)',
                  backgroundColor: isDone ? 'var(--psp-accent)' : 'transparent',
                  color: isDone ? 'var(--psp-accent-fg)' : 'var(--psp-text-muted)'
                }}
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2.75} />
              </button>
              <button
                type="button"
                onClick={() => onEdit(task)}
                title="Editar"
                className="p-1.5 transition opacity-75 hover:opacity-100"
                style={{ color: 'var(--psp-text-2)' }}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                title="Eliminar"
                className="p-1.5 transition opacity-70 hover:opacity-100 hover:text-red-600"
                style={{ color: 'var(--psp-text-muted)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Title: Swiss Grotesque for Work, Editorial Serif for Personal */}
          <h3
            className={`mt-2.5 psp-heading leading-snug ${
              isWork ? 'text-[15px] font-bold tracking-tight' : 'text-[17px] font-semibold'
            } ${isDone ? 'line-through opacity-50' : ''}`}
            style={{ color: 'var(--psp-text)' }}
          >
            {task.title}
          </h3>

          {task.description && (
            <p
              className="mt-1.5 text-xs sm:text-[13px] leading-relaxed line-clamp-2"
              style={{ color: 'var(--psp-text-2)' }}
            >
              {task.description}
            </p>
          )}
        </div>

        {/* Structured Ruled Footer (Ledger / Engineering Spec Sheet feel) */}
        <div
          className="mt-3.5 pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ borderColor: 'var(--psp-border)' }}
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
            {isWork && cv.plantName && (
              <span className="font-semibold truncate" style={{ color: 'var(--psp-text)' }}>
                {cv.plantName}
              </span>
            )}
            {isWork && cv.supplier && (
              <span className="truncate" style={{ color: 'var(--psp-text-2)' }}>
                · {cv.supplier}
              </span>
            )}
            {!isWork && cv.providerCompany && (
              <span className="font-medium truncate" style={{ color: 'var(--psp-text)' }}>
                {cv.providerCompany}
              </span>
            )}
            {!isWork && cv.noticeDays && (
              <span
                className="text-[11px] italic"
                style={{ color: 'var(--psp-secondary-ink)' }}
              >
                preaviso {cv.noticeDays}d
              </span>
            )}
            {extraEntries.map(([k, val]) => (
              <span key={k} className="truncate" style={{ color: 'var(--psp-text-2)' }}>
                · {val}
              </span>
            ))}
          </div>

          {task.dueDate && (
            <span
              className="shrink-0 font-mono text-[11px] psp-tabular"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              {task.dueDate}
            </span>
          )}
        </div>
      </article>
    );
  }

  // ========================================================================
  // TEMA 1: "CLASSIC" (Original Digital Theme)
  // ========================================================================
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
    containerStyle = {
      borderLeftWidth: '5px',
      borderLeftColor: hex
    };
    containerClasses +=
      'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800';
  }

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
