import React from 'react';
import {
  Calendar,
  Trash2,
  Tag,
  Building2,
  Zap,
  ShieldCheck,
  Check,
  Mail,
  CheckSquare,
  MessageSquare,
  Image as ImageIcon,
  Paperclip
} from 'lucide-react';
import { formatISOToSpanishDate } from '../utils/spanishTime';

export default function TaskCardPreview({
  task,
  palette = [],
  cardColorStyle = 'stripe',
  designTheme = 'classic',
  attachmentSummary = null,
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
  const isCrafted = designTheme === 'crafted';

  const checklist = Array.isArray(task.checklist) ? task.checklist : [];
  const doneChecks = checklist.filter((c) => c.done).length;
  const emailsCount = Array.isArray(task.emails) ? task.emails.length : 0;
  const commentsCount =
    (Array.isArray(task.comments) ? task.comments.length : 0) +
    (task.quickNotes && task.quickNotes.trim() ? 1 : 0);

  const imgCount = attachmentSummary?.imageCount || 0;
  const fileCount = attachmentSummary?.fileCount || 0;
  const thumbs = attachmentSummary?.thumbs || [];

  let cardStyle = {
    backgroundColor: 'var(--psp-surface)',
    borderColor: 'var(--psp-border)',
    borderRadius: 'var(--psp-radius-card)',
    boxShadow: 'var(--psp-shadow-card)'
  };

  if (cardColorStyle === 'stripe') {
    cardStyle.borderLeftWidth = isCrafted ? '4px' : '5px';
    cardStyle.borderLeftColor = hex;
  } else if (cardColorStyle === 'full') {
    cardStyle.backgroundColor = `color-mix(in srgb, ${hex} 12%, var(--psp-surface))`;
    cardStyle.borderColor = `color-mix(in srgb, ${hex} 38%, var(--psp-border))`;
  } else if (cardColorStyle === 'glow') {
    cardStyle.borderTopWidth = '3px';
    cardStyle.borderTopColor = hex;
    cardStyle.borderColor = `color-mix(in srgb, ${hex} 45%, var(--psp-border))`;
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

  // Strip HTML tags cleanly for plain card preview if descriptionHtml is used
  const plainDescription =
    task.description ||
    (task.descriptionHtml
      ? task.descriptionHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      : '');

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onEdit(task)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(task);
        }
      }}
      className="group relative border transition-all duration-150 flex flex-col justify-between p-4 cursor-pointer hover:brightness-[0.985] dark:hover:brightness-110 select-none"
      style={cardStyle}
      title="Pincha para abrir y editar toda la información de la tarea"
    >
      <div>
        {/* Top Row: Color Tag + OT/Amount + Complete & Delete buttons */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                isCrafted ? 'uppercase tracking-wide' : 'px-2.5 py-0.5 rounded-full'
              }`}
              style={{
                backgroundColor: isCrafted ? 'transparent' : `${hex}20`,
                color: hex
              }}
            >
              <span
                className="w-2 h-2 inline-block shrink-0"
                style={{
                  backgroundColor: hex,
                  borderRadius: isCrafted && isWork ? '1px' : '9999px'
                }}
              />
              {colorObj.name}
            </span>

            {isWork && cv.ticketCode && (
              <span
                className="text-[11px] font-mono font-semibold px-2 py-0.5 border psp-tabular"
                style={{
                  backgroundColor: 'var(--psp-surface-2)',
                  borderColor: 'var(--psp-border-strong)',
                  color: 'var(--psp-text)',
                  borderRadius: isCrafted ? '3px' : '6px'
                }}
              >
                {cv.ticketCode}
              </span>
            )}

            {!isWork && cv.amountEur && (
              <span
                className="text-[11px] font-bold px-2 py-0.5 border psp-tabular"
                style={{
                  backgroundColor: 'var(--psp-surface-2)',
                  borderColor: 'var(--psp-border)',
                  color: 'var(--psp-text)',
                  borderRadius: isCrafted ? '4px' : '6px'
                }}
              >
                {cv.amountEur} €
                {cv.renewalCycle && cv.renewalCycle !== 'Puntual (Sin renovación)'
                  ? ` · ${cv.renewalCycle}`
                  : ''}
              </span>
            )}
          </div>

          {/* Isolated Action Buttons (stopPropagation so clicking them does not open Edit modal) */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleDone(task);
              }}
              title={isDone ? 'Reabrir tarea' : 'Marcar como completada'}
              className="w-6 h-6 flex items-center justify-center border transition"
              style={{
                borderRadius: isCrafted && isWork ? '3px' : '9999px',
                borderColor: isDone ? 'var(--psp-accent)' : 'var(--psp-border-strong)',
                backgroundColor: isDone ? 'var(--psp-accent)' : 'transparent',
                color: isDone ? 'var(--psp-accent-fg)' : 'var(--psp-text-muted)'
              }}
            >
              <Check className="w-3.5 h-3.5" strokeWidth={2.75} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              title="Eliminar tarea"
              className="p-1.5 rounded transition opacity-65 hover:opacity-100 hover:text-rose-500"
              style={{ color: 'var(--psp-text-muted)' }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3
          className={`mt-2.5 psp-heading leading-snug ${
            isCrafted && !isWork
              ? 'text-[16px] font-semibold'
              : 'text-[15px] font-bold tracking-tight'
          } ${isDone ? 'line-through opacity-50' : ''}`}
          style={{ color: 'var(--psp-text)' }}
        >
          {task.title}
        </h3>

        {plainDescription && (
          <p
            className="mt-1 text-xs leading-relaxed line-clamp-2"
            style={{ color: 'var(--psp-text-2)' }}
          >
            {plainDescription}
          </p>
        )}

        {/* Mini Image Repository Strip if task has uploaded images */}
        {thumbs.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden">
            {thumbs.map((th) => (
              <img
                key={th.id}
                src={th.src}
                alt={th.name}
                className="w-11 h-11 object-cover border shrink-0"
                style={{
                  borderColor: 'var(--psp-border-strong)',
                  borderRadius: 'var(--psp-radius-ctrl)'
                }}
              />
            ))}
            {imgCount > thumbs.length && (
              <span
                className="w-11 h-11 flex items-center justify-center text-[11px] font-bold border shrink-0"
                style={{
                  backgroundColor: 'var(--psp-surface-2)',
                  borderColor: 'var(--psp-border)',
                  borderRadius: 'var(--psp-radius-ctrl)',
                  color: 'var(--psp-text-2)'
                }}
              >
                +{imgCount - thumbs.length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Metadata + Rich Indicators (Checklist, Emails, Comments, Images, Docs, Spanish Date) */}
      <div
        className="mt-3 pt-2.5 border-t space-y-2 text-xs"
        style={{ borderColor: 'var(--psp-border)' }}
      >
        {/* Domain Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {isWork && cv.plantName && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 font-medium truncate max-w-full"
              style={{
                backgroundColor: 'var(--psp-accent-soft)',
                color: 'var(--psp-accent)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <Zap className="w-3 h-3 shrink-0" />
              <span className="truncate">{cv.plantName}</span>
            </span>
          )}
          {isWork && cv.supplier && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 truncate max-w-full"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                color: 'var(--psp-text-2)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <Building2 className="w-3 h-3 shrink-0 opacity-70" />
              <span className="truncate">{cv.supplier}</span>
            </span>
          )}
          {!isWork && cv.providerCompany && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 font-medium truncate max-w-full"
              style={{
                backgroundColor: 'var(--psp-accent-soft)',
                color: 'var(--psp-accent)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span className="truncate">{cv.providerCompany}</span>
            </span>
          )}
          {!isWork && cv.noticeDays && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                color: 'var(--psp-text-2)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <Tag className="w-3 h-3 shrink-0 opacity-70" />
              Preaviso {cv.noticeDays}d
            </span>
          )}
          {extraEntries.map(([k, val]) => (
            <span
              key={k}
              className="inline-flex items-center px-2 py-0.5 truncate max-w-[160px]"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                color: 'var(--psp-text-2)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              {val}
            </span>
          ))}
        </div>

        {/* Activity & Attachments Counters + Due Date */}
        {(checklist.length > 0 ||
          emailsCount > 0 ||
          commentsCount > 0 ||
          imgCount > 0 ||
          fileCount > 0 ||
          task.dueDate) && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 text-[11px] psp-tabular"
            style={{ color: 'var(--psp-text-muted)' }}
          >
            <div className="flex items-center gap-2.5 flex-wrap">
              {checklist.length > 0 && (
                <span
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{
                    color:
                      doneChecks === checklist.length && checklist.length > 0
                        ? '#10b981'
                        : 'var(--psp-text-2)'
                  }}
                  title="Checklist"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  {doneChecks}/{checklist.length}
                </span>
              )}
              {emailsCount > 0 && (
                <span className="inline-flex items-center gap-1" title="Correos vinculados">
                  <Mail className="w-3.5 h-3.5" />
                  {emailsCount}
                </span>
              )}
              {commentsCount > 0 && (
                <span className="inline-flex items-center gap-1" title="Comentarios / Anotaciones">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {commentsCount}
                </span>
              )}
              {imgCount > 0 && (
                <span className="inline-flex items-center gap-1" title="Imágenes en tarjeta">
                  <ImageIcon className="w-3.5 h-3.5" />
                  {imgCount}
                </span>
              )}
              {fileCount > 0 && (
                <span className="inline-flex items-center gap-1" title="Documentos adjuntos">
                  <Paperclip className="w-3.5 h-3.5" />
                  {fileCount}
                </span>
              )}
            </div>

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 font-mono ml-auto">
                <Calendar className="w-3 h-3" />
                {formatISOToSpanishDate(task.dueDate)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
