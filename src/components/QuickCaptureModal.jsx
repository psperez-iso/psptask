import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Save,
  Maximize2,
  Minimize2,
  Mail,
  Plus,
  Trash2,
  CheckSquare,
  MessageSquare,
  Upload,
  Camera,
  Image as ImageIcon,
  FileText,
  Download,
  Eye,
  Copy,
  Check,
  Clock
} from 'lucide-react';
import AutocompleteInput from './AutocompleteInput';
import RichTextEditor from './RichTextEditor';
import {
  getAttachmentsByTaskId,
  fileToAttachmentRecord
} from '../db/indexedDB';
import {
  getTodayMadridISO,
  formatSpanishDateTime
} from '../utils/spanishTime';

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function QuickCaptureModal({
  open,
  onClose,
  onSave,
  activeMode,
  palette = [],
  fieldDefs = [],
  catalogs = [],
  editingTask = null,
  onNotify
}) {
  const [taskId, setTaskId] = useState('');
  const [title, setTitle] = useState('');
  const [descriptionHtml, setDescriptionHtml] = useState('');
  const [descriptionPlain, setDescriptionPlain] = useState('');
  const [colorId, setColorId] = useState('');
  const [priority, setPriority] = useState('media');
  const [dueDate, setDueDate] = useState('');
  const [customValues, setCustomValues] = useState({});

  // New Work & Personal enriched card capabilities
  const [emails, setEmails] = useState([]);
  const [newEmailRef, setNewEmailRef] = useState('');
  const [newEmailNote, setNewEmailNote] = useState('');
  const [copiedEmailId, setCopiedEmailId] = useState(null);

  const [checklist, setChecklist] = useState([]);
  const [newCheckText, setNewCheckText] = useState('');

  const [quickNotes, setQuickNotes] = useState('');
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');

  // Attachments & Mini-Image Repository
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [pendingAttachments, setPendingAttachments] = useState([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState([]);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [maximized, setMaximized] = useState(false);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const dragCounterRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    setIsDraggingOver(false);
    dragCounterRef.current = 0;
    setPendingAttachments([]);
    setRemovedAttachmentIds([]);
    setLightboxImage(null);
    setNewEmailRef('');
    setNewEmailNote('');
    setNewCheckText('');
    setNewCommentText('');

    if (editingTask) {
      setTaskId(editingTask.id);
      setTitle(editingTask.title || '');
      const initialHtml =
        editingTask.descriptionHtml ||
        (editingTask.description ? `<p>${editingTask.description}</p>` : '');
      setDescriptionHtml(initialHtml);
      setDescriptionPlain(editingTask.description || '');
      setColorId(editingTask.colorId || palette[0]?.id || '');
      setPriority(editingTask.priority || 'media');
      setDueDate(editingTask.dueDate || '');
      setCustomValues(editingTask.customValues || {});
      setEmails(Array.isArray(editingTask.emails) ? editingTask.emails : []);
      setChecklist(Array.isArray(editingTask.checklist) ? editingTask.checklist : []);
      setQuickNotes(editingTask.quickNotes || '');
      setComments(Array.isArray(editingTask.comments) ? editingTask.comments : []);

      getAttachmentsByTaskId(editingTask.id)
        .then((atts) => setExistingAttachments(atts || []))
        .catch(() => setExistingAttachments([]));
    } else {
      const freshId = `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setTaskId(freshId);
      setTitle('');
      setDescriptionHtml('');
      setDescriptionPlain('');
      setColorId(palette[0]?.id || '');
      setPriority('media');
      setDueDate(getTodayMadridISO());
      setCustomValues({});
      setEmails([]);
      setChecklist([]);
      setQuickNotes('');
      setComments([]);
      setExistingAttachments([]);
    }
  }, [open, editingTask, palette]);

  if (!open) return null;

  const isWork = activeMode === 'work';
  const activeFields = fieldDefs.filter((f) => f.mode === activeMode && f.enabled !== false);

  const allAttachments = [...existingAttachments, ...pendingAttachments];
  const imageAttachments = allAttachments.filter((a) => a.isImage);
  const docAttachments = allAttachments.filter((a) => !a.isImage);

  const processIncomingFiles = async (fileList, source = 'upload') => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0) return;

    setUploadingFiles(true);
    try {
      const created = [];
      for (const file of files) {
        const rec = await fileToAttachmentRecord(file, taskId, source);
        created.push(rec);
      }
      setPendingAttachments((prev) => [...prev, ...created]);
      if (onNotify) {
        const sourceLabel =
          source === 'paste'
            ? 'pegado desde portapapeles'
            : source === 'drop'
            ? 'detectado al arrastrar'
            : 'añadido';
        onNotify(
          `${created.length} archivo(s) ${sourceLabel} en la tarjeta`
        );
      }
    } catch (err) {
      if (onNotify) onNotify('Error procesando archivo: ' + err.message);
    } finally {
      setUploadingFiles(false);
    }
  };

  // Modal-level Drag & Drop handlers
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer?.types?.includes('Files')) {
      dragCounterRef.current += 1;
      setIsDraggingOver(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    if (dragCounterRef.current === 0) {
      setIsDraggingOver(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDraggingOver(false);
    if (e.dataTransfer?.files?.length) {
      processIncomingFiles(e.dataTransfer.files, 'drop');
    }
  };

  // Global modal paste listener (catches pasted images even outside RichTextEditor)
  const handleModalPaste = (e) => {
    // RichTextEditor handles its own paste and calls processIncomingFiles('paste')
    if (e.defaultPrevented) return;
    const items = Array.from(e.clipboardData?.items || []);
    const files = [];
    for (const item of items) {
      if (item.kind === 'file') {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      processIncomingFiles(files, 'paste');
    }
  };

  const handleRemoveAttachment = (attId) => {
    const isPending = pendingAttachments.some((a) => a.id === attId);
    if (isPending) {
      setPendingAttachments((prev) => prev.filter((a) => a.id !== attId));
    } else {
      setExistingAttachments((prev) => prev.filter((a) => a.id !== attId));
      setRemovedAttachmentIds((prev) => [...prev, attId]);
    }
  };

  // Emails handlers
  const handleAddEmail = () => {
    if (!newEmailRef.trim() && !newEmailNote.trim()) return;
    const entry = {
      id: `em-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      addressOrSubject: newEmailRef.trim(),
      note: newEmailNote.trim(),
      addedAt: formatSpanishDateTime(new Date())
    };
    setEmails((prev) => [...prev, entry]);
    setNewEmailRef('');
    setNewEmailNote('');
  };

  const handleUpdateEmail = (id, field, val) => {
    setEmails((prev) => prev.map((em) => (em.id === id ? { ...em, [field]: val } : em)));
  };

  const handleRemoveEmail = (id) => {
    setEmails((prev) => prev.filter((em) => em.id !== id));
  };

  const handleCopyEmail = (em) => {
    navigator.clipboard?.writeText(em.addressOrSubject || '');
    setCopiedEmailId(em.id);
    setTimeout(() => setCopiedEmailId(null), 1600);
  };

  // Checklist handlers (Stamps official Spanish date/time when checked!)
  const handleAddCheckItem = () => {
    if (!newCheckText.trim()) return;
    const item = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      text: newCheckText.trim(),
      done: false,
      completedAt: null
    };
    setChecklist((prev) => [...prev, item]);
    setNewCheckText('');
  };

  const handleToggleCheckItem = (id) => {
    const spanishNow = formatSpanishDateTime(new Date());
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextDone = !item.done;
        return {
          ...item,
          done: nextDone,
          completedAt: nextDone ? spanishNow : null
        };
      })
    );
  };

  const handleUpdateCheckText = (id, val) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text: val } : item))
    );
  };

  const handleRemoveCheckItem = (id) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  // Quick Timestamped Comments handlers
  const handleAddQuickComment = () => {
    if (!newCommentText.trim()) return;
    const entry = {
      id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      text: newCommentText.trim(),
      createdAt: formatSpanishDateTime(new Date())
    };
    setComments((prev) => [entry, ...prev]);
    setNewCommentText('');
  };

  const handleRemoveComment = (id) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const handleFieldChange = (key, val) => {
    setCustomValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Auto-include any half-typed email, checklist item, or quick comment so user never loses typed input!
    let finalEmails = [...emails];
    if (newEmailRef.trim() || newEmailNote.trim()) {
      finalEmails.push({
        id: `em-${Date.now()}`,
        addressOrSubject: newEmailRef.trim(),
        note: newEmailNote.trim(),
        addedAt: formatSpanishDateTime(new Date())
      });
    }

    let finalChecklist = [...checklist];
    if (newCheckText.trim()) {
      finalChecklist.push({
        id: `chk-${Date.now()}`,
        text: newCheckText.trim(),
        done: false,
        completedAt: null
      });
    }

    let finalComments = [...comments];
    if (newCommentText.trim()) {
      finalComments.unshift({
        id: `cm-${Date.now()}`,
        text: newCommentText.trim(),
        createdAt: formatSpanishDateTime(new Date())
      });
    }

    const learnedEntries = [];
    for (const f of activeFields) {
      if (f.type === 'autocomplete' && customValues[f.key]) {
        learnedEntries.push({
          category: f.catalogCategory || f.key,
          value: customValues[f.key]
        });
      }
    }

    const cleanPlain =
      descriptionPlain.trim() ||
      descriptionHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    const payload = {
      id: taskId,
      mode: activeMode,
      status: editingTask ? editingTask.status : 'inbox',
      title: title.trim(),
      description: cleanPlain,
      descriptionHtml,
      colorId: colorId || palette[0]?.id,
      priority,
      dueDate,
      emails: finalEmails,
      checklist: finalChecklist,
      quickNotes: quickNotes.trim(),
      comments: finalComments,
      customValues,
      createdAt: editingTask ? editingTask.createdAt : Date.now(),
      updatedAt: Date.now()
    };

    onSave(payload, learnedEntries, {
      addedAttachments: pendingAttachments,
      removedAttachmentIds
    });
  };

  const doneCount = checklist.filter((c) => c.done).length;
  const checkProgress =
    checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0;

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onPaste={handleModalPaste}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-[2px] p-0 sm:p-3 lg:p-5"
    >
      <div
        className={`relative flex flex-col border shadow-2xl overflow-hidden transition-all ${
          maximized
            ? 'w-full h-[98dvh] sm:w-[99vw] sm:h-[97vh]'
            : 'w-full h-[96dvh] sm:w-[96vw] sm:max-w-[1640px] sm:h-[92vh]'
        }`}
        style={{
          backgroundColor: 'var(--psp-bg)',
          borderColor: 'var(--psp-border-strong)',
          borderRadius: 'var(--psp-radius-card)'
        }}
      >
        {/* Full-Modal Drag & Drop Detection Overlay */}
        {isDraggingOver && (
          <div
            className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm border-4 border-dashed m-3 pointer-events-none"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--psp-surface) 88%, transparent)',
              borderColor: 'var(--psp-accent)',
              borderRadius: 'var(--psp-radius-card)'
            }}
          >
            <Upload
              className="w-14 h-14 mb-3 animate-bounce"
              style={{ color: 'var(--psp-accent)' }}
            />
            <p className="text-lg sm:text-xl font-bold psp-heading">
              Suelta los ficheros o imágenes aquí
            </p>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--psp-text-2)' }}>
              PSPtask los añadirá automáticamente al mini-repositorio local (IndexedDB) de esta tarea
            </p>
          </div>
        )}

        {/* Modal Top Header */}
        <div
          className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b shrink-0"
          style={{
            backgroundColor: 'var(--psp-surface)',
            borderColor: 'var(--psp-border)'
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--psp-accent-soft)',
                  color: 'var(--psp-accent)',
                  borderRadius: 'var(--psp-radius-ctrl)'
                }}
              >
                {isWork ? 'Modo Profesional · Renovables' : 'Modo Personal · Vida & Renovaciones'}
              </span>
              {uploadingFiles && (
                <span className="text-xs font-semibold animate-pulse" style={{ color: 'var(--psp-accent)' }}>
                  Procesando archivos...
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold psp-heading truncate mt-0.5">
              {editingTask
                ? `Editar: ${editingTask.title}`
                : isWork
                ? 'Nueva OT / Tarea Profesional'
                : 'Nueva Renovación / Tarea Personal'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMaximized(!maximized)}
              className="hidden sm:inline-flex p-2 border transition hover:opacity-80"
              style={{
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-ctrl)',
                color: 'var(--psp-text-2)'
              }}
              title={maximized ? 'Tamaño amplio estándar' : 'Pantalla completa'}
            >
              {maximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 border transition hover:opacity-80"
              style={{
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-ctrl)',
                color: 'var(--psp-text-2)'
              }}
              title="Cerrar ventana (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Spacious Multi-Column Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* ============================================================
                  LEFT / MAIN WORKSPACE (7 cols on PC, Full width on Mobile)
                  Title, Rich Text Notes, Checklist, Emails, Quick Comments
                 ============================================================ */}
              <div className="lg:col-span-7 space-y-5">
                {/* Title & Color Tags Card */}
                <div className="psp-surface p-4 sm:p-5 space-y-4">
                  <div>
                    <label
                      className="block text-xs font-bold uppercase tracking-wider mb-1.5"
                      style={{ color: 'var(--psp-text-2)' }}
                    >
                      Título de la tarea / actuación *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={
                        isWork
                          ? 'Ej. Revisión protecciones SET / Seguimiento proveedor seguidores...'
                          : 'Ej. Renovación seguro hogar / Caducidad ITV / Suscripción...'
                      }
                      className="psp-input w-full px-3.5 py-2.5 text-sm sm:text-base font-semibold"
                    />
                  </div>

                  {/* Color Tag Selector */}
                  <div>
                    <label
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--psp-text-2)' }}
                    >
                      Etiqueta de Color
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {palette.map((c) => {
                        const active = colorId === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setColorId(c.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition"
                            style={{
                              borderRadius: 'var(--psp-radius-ctrl)',
                              backgroundColor: active ? `${c.hex}22` : 'transparent',
                              borderColor: active ? c.hex : 'var(--psp-border-strong)',
                              color: active ? c.hex : 'var(--psp-text-2)',
                              boxShadow: active ? `0 0 0 1px ${c.hex}` : 'none'
                            }}
                          >
                            <span
                              className="w-2.5 h-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: c.hex }}
                            />
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Rich Text Notes / Details */}
                <div className="psp-surface p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: 'var(--psp-text-2)' }}
                    >
                      Notas / Detalles (Edición enriquecida)
                    </label>
                    <span className="text-[11px]" style={{ color: 'var(--psp-text-muted)' }}>
                      Soporta pegar imágenes (Ctrl+V) y arrastrar ficheros
                    </span>
                  </div>

                  <RichTextEditor
                    htmlValue={descriptionHtml}
                    onChange={(html, plain) => {
                      setDescriptionHtml(html);
                      setDescriptionPlain(plain);
                    }}
                    onPasteFiles={(files) => processIncomingFiles(files, 'paste')}
                  />
                </div>

                {/* Checklist with Automatic Spanish Date Stamp */}
                <div className="psp-surface p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-4 h-4" style={{ color: 'var(--psp-accent)' }} />
                      <h3 className="text-xs font-bold uppercase tracking-wider">
                        Checklist / Lista de tareas ({doneCount}/{checklist.length})
                      </h3>
                    </div>
                    {checklist.length > 0 && (
                      <span className="text-xs font-mono font-semibold psp-tabular" style={{ color: 'var(--psp-accent)' }}>
                        {checkProgress}% completado
                      </span>
                    )}
                  </div>

                  {checklist.length > 0 && (
                    <div
                      className="w-full h-1.5 overflow-hidden"
                      style={{
                        backgroundColor: 'var(--psp-surface-2)',
                        borderRadius: '9999px'
                      }}
                    >
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${checkProgress}%`,
                          backgroundColor: 'var(--psp-accent)'
                        }}
                      />
                    </div>
                  )}

                  {/* Checklist Items */}
                  {checklist.length > 0 && (
                    <div className="space-y-2">
                      {checklist.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap sm:flex-nowrap items-start sm:items-center gap-2.5 p-2.5 border"
                          style={{
                            backgroundColor: 'var(--psp-surface-2)',
                            borderColor: 'var(--psp-border)',
                            borderRadius: 'var(--psp-radius-ctrl)'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(item.done)}
                            onChange={() => handleToggleCheckItem(item.id)}
                            className="w-4 h-4 mt-0.5 sm:mt-0 rounded cursor-pointer shrink-0"
                            style={{ accentColor: 'var(--psp-accent)' }}
                          />

                          <input
                            type="text"
                            value={item.text}
                            onChange={(e) => handleUpdateCheckText(item.id, e.target.value)}
                            className={`flex-1 min-w-[160px] bg-transparent text-sm outline-none ${
                              item.done ? 'line-through opacity-60' : 'font-medium'
                            }`}
                            style={{ color: 'var(--psp-text)' }}
                          />

                          <div className="flex items-center gap-2 ml-auto shrink-0">
                            {item.done && item.completedAt && (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 border"
                                style={{
                                  backgroundColor: 'var(--psp-surface)',
                                  borderColor: 'var(--psp-border-strong)',
                                  color: '#10b981',
                                  borderRadius: '4px'
                                }}
                                title="Fecha y hora oficial de España en que se marcó"
                              >
                                <Clock className="w-3 h-3" />
                                {item.completedAt}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveCheckItem(item.id)}
                              className="p-1 opacity-60 hover:opacity-100 hover:text-rose-500"
                              title="Eliminar elemento"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Checklist Item */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCheckText}
                      onChange={(e) => setNewCheckText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCheckItem();
                        }
                      }}
                      placeholder="Añadir paso o tarea pendiente y pulsar Enter..."
                      className="psp-input flex-1 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleAddCheckItem}
                      className="psp-btn-primary inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Añadir
                    </button>
                  </div>
                </div>

                {/* Emails / Threads Management Section */}
                <div className="psp-surface p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" style={{ color: 'var(--psp-accent)' }} />
                      <h3 className="text-xs font-bold uppercase tracking-wider">
                        {isWork
                          ? `Correos / Hilos de Gestión (${emails.length})`
                          : `Correos / Referencias de contacto (${emails.length})`}
                      </h3>
                    </div>
                    <span className="text-[11px]" style={{ color: 'var(--psp-text-muted)' }}>
                      Añade uno o varios correos e indica qué se gestiona en cada uno
                    </span>
                  </div>

                  {emails.length > 0 && (
                    <div className="space-y-2.5">
                      {emails.map((em) => (
                        <div
                          key={em.id}
                          className="p-3 border space-y-2"
                          style={{
                            backgroundColor: 'var(--psp-surface-2)',
                            borderColor: 'var(--psp-border)',
                            borderRadius: 'var(--psp-radius-ctrl)'
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 shrink-0 opacity-70" />
                            <input
                              type="text"
                              value={em.addressOrSubject}
                              onChange={(e) =>
                                handleUpdateEmail(em.id, 'addressOrSubject', e.target.value)
                              }
                              placeholder="Dirección de correo o asunto del hilo..."
                              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-semibold outline-none border-b border-transparent focus:border-current"
                            />
                            <button
                              type="button"
                              onClick={() => handleCopyEmail(em)}
                              className="p-1.5 opacity-70 hover:opacity-100"
                              title="Copiar correo / asunto"
                            >
                              {copiedEmailId === em.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveEmail(em.id)}
                              className="p-1.5 opacity-70 hover:opacity-100 hover:text-rose-500"
                              title="Quitar correo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <input
                            type="text"
                            value={em.note || ''}
                            onChange={(e) => handleUpdateEmail(em.id, 'note', e.target.value)}
                            placeholder="Comentario: ¿qué se trata en este correo?"
                            className="psp-input w-full px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add new email entry */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={newEmailRef}
                      onChange={(e) => setNewEmailRef(e.target.value)}
                      placeholder="Correo o asunto (ej. om@contrata.es / Hilo Descargo SET)..."
                      className="psp-input sm:col-span-5 px-3 py-2 text-xs sm:text-sm"
                    />
                    <input
                      type="text"
                      value={newEmailNote}
                      onChange={(e) => setNewEmailNote(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddEmail();
                        }
                      }}
                      placeholder="Comentario sobre qué se gestiona en este correo..."
                      className="psp-input sm:col-span-5 px-3 py-2 text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={handleAddEmail}
                      className="psp-btn-primary sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      Añadir
                    </button>
                  </div>
                </div>

                {/* Quick Comments & Rapid Annotations */}
                <div className="psp-surface p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" style={{ color: 'var(--psp-accent)' }} />
                    <h3 className="text-xs font-bold uppercase tracking-wider">
                      Comentarios Rápidos y Anotaciones
                    </h3>
                  </div>

                  <div>
                    <label
                      className="block text-[11px] font-semibold mb-1"
                      style={{ color: 'var(--psp-text-2)' }}
                    >
                      Anotación rápida fija (Recordatorio breve visible al instante)
                    </label>
                    <textarea
                      rows={2}
                      value={quickNotes}
                      onChange={(e) => setQuickNotes(e.target.value)}
                      placeholder="Escribe aquí cualquier apunte rápido, teléfono directo, clave de acceso o estado breve..."
                      className="psp-input w-full px-3 py-2 text-xs sm:text-sm resize-y"
                    />
                  </div>

                  {/* Timestamped quick follow-up comments */}
                  <div className="space-y-2 pt-1">
                    <label
                      className="block text-[11px] font-semibold"
                      style={{ color: 'var(--psp-text-2)' }}
                    >
                      Bitácora de comentarios rápidos con fecha/hora española ({comments.length})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddQuickComment();
                          }
                        }}
                        placeholder="Ej. Hablado con técnico, envía informe mañana..."
                        className="psp-input flex-1 px-3 py-2 text-xs sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleAddQuickComment}
                        className="psp-btn-primary inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        Anotar
                      </button>
                    </div>

                    {comments.length > 0 && (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pt-1">
                        {comments.map((cm) => (
                          <div
                            key={cm.id}
                            className="flex items-start justify-between gap-2 px-3 py-2 border text-xs"
                            style={{
                              backgroundColor: 'var(--psp-surface-2)',
                              borderColor: 'var(--psp-border)',
                              borderRadius: 'var(--psp-radius-ctrl)'
                            }}
                          >
                            <div className="space-y-0.5 min-w-0">
                              <span
                                className="block font-mono text-[10px]"
                                style={{ color: 'var(--psp-text-muted)' }}
                              >
                                {cm.createdAt}
                              </span>
                              <p className="break-words" style={{ color: 'var(--psp-text)' }}>
                                {cm.text}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveComment(cm.id)}
                              className="p-1 opacity-60 hover:opacity-100 hover:text-rose-500 shrink-0"
                              title="Borrar comentario"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ============================================================
                  RIGHT SIDEBAR WORKSPACE (5 cols on PC, Full width on Mobile)
                  Dates & Priority, Dynamic Fields, Mini-Repo of Images & Files
                 ============================================================ */}
              <div className="lg:col-span-5 space-y-5">
                {/* Schedule & Priority */}
                <div className="psp-surface p-4 sm:p-5 space-y-4">
                  <h3
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--psp-text-2)' }}
                  >
                    Planificación y Prioridad
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        className="block text-xs font-medium mb-1"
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
                        className="block text-xs font-medium mb-1"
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
                </div>

                {/* Dynamic Domain Fields (Auto-learning Autocomplete) */}
                <div className="psp-surface p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: 'var(--psp-text-2)' }}
                    >
                      {isWork
                        ? 'Datos Técnicos (Planta, SET, Contrata...)'
                        : 'Datos de Renovación / Entidad'}
                    </h3>
                    <span className="text-[11px] font-mono" style={{ color: 'var(--psp-accent)' }}>
                      Auto-aprendizaje
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                            className="block text-xs font-medium mb-1 truncate"
                            style={{ color: 'var(--psp-text-2)' }}
                            title={field.label}
                          >
                            {field.label}
                          </label>
                          {field.type === 'autocomplete' ? (
                            <AutocompleteInput
                              value={val}
                              onChange={(v) => handleFieldChange(field.key, v)}
                              suggestions={fieldSuggestions}
                              placeholder={field.placeholder || 'Escribe o elige...'}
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
                              type={
                                field.type === 'number'
                                  ? 'number'
                                  : field.type === 'date'
                                  ? 'date'
                                  : 'text'
                              }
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

                {/* MINI-REPOSITORY OF IMAGES & DOCUMENTS */}
                <div className="psp-surface p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4" style={{ color: 'var(--psp-accent)' }} />
                        Repositorio de Imágenes y Documentos ({allAttachments.length})
                      </h3>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--psp-text-muted)' }}>
                        Sube archivos, arrástralos a esta ventana o pega capturas con Ctrl+V
                      </p>
                    </div>
                  </div>

                  {/* Upload Buttons (PC + Mobile Camera support) */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="psp-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Subir imágenes / documentos
                    </button>

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border transition sm:hidden"
                      style={{
                        borderColor: 'var(--psp-border-strong)',
                        borderRadius: 'var(--psp-radius-ctrl)',
                        backgroundColor: 'var(--psp-surface-2)'
                      }}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Hacer foto
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          processIncomingFiles(e.target.files, 'upload');
                        }
                        e.target.value = '';
                      }}
                    />

                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          processIncomingFiles(e.target.files, 'upload');
                        }
                        e.target.value = '';
                      }}
                    />
                  </div>

                  {/* Dropzone Visual Box */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed p-4 text-center cursor-pointer transition hover:opacity-90"
                    style={{
                      borderColor: 'var(--psp-border-strong)',
                      backgroundColor: 'var(--psp-surface-2)',
                      borderRadius: 'var(--psp-radius-ctrl)'
                    }}
                  >
                    <p className="text-xs font-medium" style={{ color: 'var(--psp-text-2)' }}>
                      Arrastra aquí PDFs, Excel, Word o fotos · o pega una captura en Notas
                    </p>
                  </div>

                  {/* Image Mini-Repository Gallery */}
                  {imageAttachments.length > 0 && (
                    <div className="space-y-2">
                      <span
                        className="block text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: 'var(--psp-text-2)' }}
                      >
                        Galería de Imágenes en esta tarea ({imageAttachments.length})
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {imageAttachments.map((img) => (
                          <div
                            key={img.id}
                            className="group relative border overflow-hidden flex flex-col"
                            style={{
                              borderColor: 'var(--psp-border-strong)',
                              backgroundColor: 'var(--psp-surface-2)',
                              borderRadius: 'var(--psp-radius-ctrl)'
                            }}
                          >
                            <div
                              onClick={() => setLightboxImage(img)}
                              className="relative h-24 w-full overflow-hidden cursor-zoom-in bg-black/10"
                            >
                              <img
                                src={img.thumbUrl || img.dataUrl}
                                alt={img.name}
                                className="w-full h-full object-cover transition group-hover:scale-105"
                              />
                              <span className="absolute bottom-1 right-1 p-1 rounded bg-black/65 text-white">
                                <Eye className="w-3 h-3" />
                              </span>
                            </div>
                            <div className="px-2 py-1.5 flex items-center justify-between gap-1 text-[11px]">
                              <span className="truncate font-medium" title={img.name}>
                                {img.name}
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                <a
                                  href={img.dataUrl}
                                  download={img.name}
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-0.5 opacity-75 hover:opacity-100"
                                  title="Descargar imagen"
                                >
                                  <Download className="w-3 h-3" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveAttachment(img.id)}
                                  className="p-0.5 opacity-75 hover:opacity-100 hover:text-rose-500"
                                  title="Eliminar imagen"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attached Documents List */}
                  {docAttachments.length > 0 && (
                    <div className="space-y-2">
                      <span
                        className="block text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: 'var(--psp-text-2)' }}
                      >
                        Documentos y Archivos ({docAttachments.length})
                      </span>
                      <div className="space-y-1.5">
                        {docAttachments.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 border text-xs"
                            style={{
                              backgroundColor: 'var(--psp-surface-2)',
                              borderColor: 'var(--psp-border)',
                              borderRadius: 'var(--psp-radius-ctrl)'
                            }}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText
                                className="w-4 h-4 shrink-0"
                                style={{ color: 'var(--psp-accent)' }}
                              />
                              <div className="min-w-0">
                                <p className="font-medium truncate" title={doc.name}>
                                  {doc.name}
                                </p>
                                <p
                                  className="text-[10px] font-mono"
                                  style={{ color: 'var(--psp-text-muted)' }}
                                >
                                  {formatBytes(doc.size)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <a
                                href={doc.dataUrl}
                                download={doc.name}
                                className="p-1.5 border hover:opacity-80"
                                style={{
                                  borderColor: 'var(--psp-border-strong)',
                                  borderRadius: '4px'
                                }}
                                title="Descargar documento"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleRemoveAttachment(doc.id)}
                                className="p-1.5 opacity-75 hover:opacity-100 hover:text-rose-500"
                                title="Eliminar documento"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Modal Footer */}
          <div
            className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t shrink-0"
            style={{
              backgroundColor: 'var(--psp-surface)',
              borderColor: 'var(--psp-border)'
            }}
          >
            <span className="text-[11px] hidden sm:inline" style={{ color: 'var(--psp-text-muted)' }}>
              Almacenamiento 100% local en IndexedDB · Hora oficial España (Europe/Madrid)
            </span>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-semibold border transition"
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
                className="psp-btn-primary inline-flex items-center gap-2 px-5 py-2 text-xs sm:text-sm font-bold shadow transition"
              >
                <Save className="w-4 h-4" />
                Guardar Cambios
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Fullscreen Lightbox Viewer for Mini-Repository Images */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full flex items-center justify-between text-white mb-3 px-2"
          >
            <div className="truncate text-sm font-semibold">
              {lightboxImage.name}{' '}
              <span className="text-xs font-mono opacity-70 ml-2">
                ({formatBytes(lightboxImage.size)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={lightboxImage.dataUrl}
                download={lightboxImage.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Descargar
              </a>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded bg-white/15 hover:bg-white/25"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <img
            src={lightboxImage.dataUrl}
            alt={lightboxImage.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[95vw] object-contain rounded shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
