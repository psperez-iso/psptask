import React, { useRef, useEffect, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  IndentIncrease,
  IndentDecrease,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Highlighter,
  Baseline,
  Eraser,
  Minus,
  CornerDownRight
} from 'lucide-react';

const TEXT_COLORS = [
  '#ef4444',
  '#f59e0b',
  '#10b981',
  '#0ea5e9',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#64748b'
];

const HIGHLIGHT_COLORS = [
  { label: 'Amarillo', hex: '#fef08a' },
  { label: 'Verde', hex: '#bbf7d0' },
  { label: 'Cian', hex: '#bae6fd' },
  { label: 'Naranja', hex: '#fed7aa' },
  { label: 'Rosa', hex: '#fbcfe8' },
  { label: 'Violeta', hex: '#e9d5ff' }
];

const UNDERLINE_COLORS = [
  { label: 'Rojo Urgente', hex: '#ef4444' },
  { label: 'Ámbar Aviso', hex: '#f59e0b' },
  { label: 'Verde OK', hex: '#10b981' },
  { label: 'Azul Técnico', hex: '#3b82f6' },
  { label: 'Violeta', hex: '#8b5cf6' },
  { label: 'Cobre', hex: '#c2491d' }
];

export default function RichTextEditor({
  htmlValue = '',
  onChange,
  onPasteFiles,
  placeholder = 'Escribe notas detalladas... (Puedes pegar capturas de pantalla directamente con Ctrl+V)'
}) {
  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);
  const [openMenu, setOpenMenu] = useState(null); // 'textColor' | 'highlight' | 'underlineColor' | null

  // Sync initial or external task switch HTML without jumping cursor during typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== (htmlValue || '')) {
      if (document.activeElement !== el) {
        el.innerHTML = htmlValue || '';
      }
    }
  }, [htmlValue]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    if (savedRangeRef.current) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML, el.innerText || '');
  };

  const execCmd = (cmd, val = null) => {
    restoreSelection();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, val);
    saveSelection();
    emitChange();
  };

  const applyColoredUnderline = (colorHex) => {
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);

    if (!range.collapsed) {
      const span = document.createElement('span');
      span.style.textDecoration = 'underline';
      span.style.textDecorationColor = colorHex;
      span.style.textDecorationThickness = '2.5px';
      span.style.textUnderlineOffset = '3px';
      try {
        span.appendChild(range.extractContents());
        range.insertNode(span);
        sel.removeAllRanges();
        const after = document.createRange();
        after.selectNodeContents(span);
        sel.addRange(after);
        savedRangeRef.current = after.cloneRange();
      } catch {
        document.execCommand('underline', false, null);
      }
    } else {
      document.execCommand('underline', false, null);
    }
    setOpenMenu(null);
    emitChange();
  };

  const insertTabulation = () => {
    restoreSelection();
    document.execCommand('insertHTML', false, '&emsp;&emsp;');
    saveSelection();
    emitChange();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        document.execCommand('outdent', false, null);
      } else {
        // Insert crisp visual tabulation (or indent inside lists)
        const sel = window.getSelection();
        const node = sel?.anchorNode;
        const inList = node?.parentElement?.closest('li');
        if (inList) {
          document.execCommand('indent', false, null);
        } else {
          document.execCommand('insertHTML', false, '&emsp;&emsp;');
        }
      }
      saveSelection();
      emitChange();
    }
  };

  const handlePaste = (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const pastedFiles = [];

    for (const item of items) {
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }

    if (pastedFiles.length > 0) {
      e.preventDefault();
      if (onPasteFiles) {
        onPasteFiles(pastedFiles);
      }
    }
  };

  const keepFocus = (e) => {
    e.preventDefault();
    saveSelection();
  };

  const btnStyle = {
    borderRadius: 'var(--psp-radius-ctrl)',
    color: 'var(--psp-text)'
  };

  return (
    <div
      className="border overflow-visible transition"
      style={{
        backgroundColor: 'var(--psp-surface)',
        borderColor: 'var(--psp-border-strong)',
        borderRadius: 'var(--psp-radius-ctrl)'
      }}
    >
      {/* Formatting Toolbar (PC & Mobile touch friendly, wraps cleanly) */}
      <div
        className="flex flex-wrap items-center gap-1 p-1.5 border-b text-xs"
        style={{
          backgroundColor: 'var(--psp-surface-2)',
          borderColor: 'var(--psp-border)'
        }}
      >
        {/* Block format */}
        <select
          onChange={(e) => {
            execCmd('formatBlock', e.target.value);
            e.target.value = '';
          }}
          defaultValue=""
          className="px-2 py-1 text-xs border bg-transparent outline-none cursor-pointer"
          style={{
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-ctrl)',
            color: 'var(--psp-text)'
          }}
          title="Formato de párrafo o encabezado"
        >
          <option value="" disabled>
            Formato
          </option>
          <option value="P">Normal</option>
          <option value="H3">Título sección</option>
          <option value="H4">Subtítulo</option>
          <option value="BLOCKQUOTE">Cita destacada</option>
          <option value="PRE">Código / Técnico</option>
        </select>

        {/* Font size */}
        <select
          onChange={(e) => {
            execCmd('fontSize', e.target.value);
            e.target.value = '';
          }}
          defaultValue=""
          className="px-2 py-1 text-xs border bg-transparent outline-none cursor-pointer"
          style={{
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-ctrl)',
            color: 'var(--psp-text)'
          }}
          title="Tamaño de fuente"
        >
          <option value="" disabled>
            Tamaño
          </option>
          <option value="2">Pequeño</option>
          <option value="3">Normal</option>
          <option value="4">Medio</option>
          <option value="5">Grande</option>
        </select>

        <span className="w-px h-5 mx-0.5" style={{ backgroundColor: 'var(--psp-border-strong)' }} />

        {/* Basic styles */}
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('bold')}
          title="Negrita (Ctrl+B)"
          className="p-1.5 hover:black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('italic')}
          title="Cursiva (Ctrl+I)"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('underline')}
          title="Subrayado simple (Ctrl+U)"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <Underline className="w-3.5 h-3.5" />
        </button>

        {/* Colored Underline Menu */}
        <div className="relative">
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={() =>
              setOpenMenu(openMenu === 'underlineColor' ? null : 'underlineColor')
            }
            title="Subrayado de color"
            className="inline-flex items-center gap-0.5 px-1.5 py-1 hover:bg-black/5 dark:hover:bg-white/10 transition font-bold"
            style={btnStyle}
          >
            <span className="underline decoration-rose-500 decoration-2 underline-offset-2 text-xs">
              U
            </span>
            <span className="text-[9px] opacity-70">▾</span>
          </button>

          {openMenu === 'underlineColor' && (
            <div
              className="absolute left-0 top-full mt-1 z-50 p-2.5 border shadow-xl w-52 space-y-2"
              style={{
                backgroundColor: 'var(--psp-surface)',
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70">
                Subrayado de color
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {UNDERLINE_COLORS.map((uc) => (
                  <button
                    key={uc.hex}
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => applyColoredUnderline(uc.hex)}
                    className="px-2 py-1 text-[11px] font-semibold border text-left hover:opacity-90"
                    style={{
                      borderColor: 'var(--psp-border)',
                      borderRadius: '4px',
                      textDecoration: 'underline',
                      textDecorationColor: uc.hex,
                      textDecorationThickness: '2.5px'
                    }}
                  >
                    {uc.label.split(' ')[0]}
                  </button>
                ))}
              </div>
              <label className="flex items-center justify-between text-[11px] pt-1 border-t cursor-pointer" style={{ borderColor: 'var(--psp-border)' }}>
                <span>Color libre:</span>
                <input
                  type="color"
                  defaultValue="#ef4444"
                  onChange={(e) => applyColoredUnderline(e.target.value)}
                  className="w-6 h-6 cursor-pointer bg-transparent border-0"
                />
              </label>
            </div>
          )}
        </div>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('strikeThrough')}
          title="Tachado"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-5 mx-0.5" style={{ backgroundColor: 'var(--psp-border-strong)' }} />

        {/* Text Color Picker */}
        <div className="relative">
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={() => setOpenMenu(openMenu === 'textColor' ? null : 'textColor')}
            title="Color de texto"
            className="inline-flex items-center gap-0.5 p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
            style={btnStyle}
          >
            <Baseline className="w-3.5 h-3.5" />
            <span className="text-[9px] opacity-70">▾</span>
          </button>

          {openMenu === 'textColor' && (
            <div
              className="absolute left-0 top-full mt-1 z-50 p-2.5 border shadow-xl w-48 space-y-2"
              style={{
                backgroundColor: 'var(--psp-surface)',
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70">
                Color de letra
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TEXT_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => {
                      execCmd('foreColor', hex);
                      setOpenMenu(null);
                    }}
                    className="w-6 h-6 rounded border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <label className="flex items-center justify-between text-[11px] pt-1 border-t cursor-pointer" style={{ borderColor: 'var(--psp-border)' }}>
                <span>Personalizado:</span>
                <input
                  type="color"
                  defaultValue="#0ea5e9"
                  onChange={(e) => {
                    execCmd('foreColor', e.target.value);
                    setOpenMenu(null);
                  }}
                  className="w-6 h-6 cursor-pointer bg-transparent border-0"
                />
              </label>
            </div>
          )}
        </div>

        {/* Highlight / Marker Color */}
        <div className="relative">
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={() => setOpenMenu(openMenu === 'highlight' ? null : 'highlight')}
            title="Resaltador / Fondo de color"
            className="inline-flex items-center gap-0.5 p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
            style={btnStyle}
          >
            <Highlighter className="w-3.5 h-3.5" />
            <span className="text-[9px] opacity-70">▾</span>
          </button>

          {openMenu === 'highlight' && (
            <div
              className="absolute left-0 top-full mt-1 z-50 p-2.5 border shadow-xl w-48 space-y-2"
              style={{
                backgroundColor: 'var(--psp-surface)',
                borderColor: 'var(--psp-border-strong)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70">
                Marcador / Fondo
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {HIGHLIGHT_COLORS.map((hc) => (
                  <button
                    key={hc.hex}
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => {
                      execCmd('hiliteColor', hc.hex);
                      setOpenMenu(null);
                    }}
                    className="px-1.5 py-1 text-[10px] font-bold rounded text-slate-900 border border-black/10"
                    style={{ backgroundColor: hc.hex }}
                  >
                    {hc.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => {
                  execCmd('hiliteColor', 'transparent');
                  setOpenMenu(null);
                }}
                className="w-full py-1 text-[11px] border rounded mt-1"
                style={{ borderColor: 'var(--psp-border)' }}
              >
                Quitar resaltado
              </button>
            </div>
          )}
        </div>

        <span className="w-px h-5 mx-0.5" style={{ backgroundColor: 'var(--psp-border-strong)' }} />

        {/* Tabulations & Indentation */}
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={insertTabulation}
          title="Insertar tabulación (Tecla Tab)"
          className="inline-flex items-center gap-0.5 px-1.5 py-1 hover:bg-black/5 dark:hover:bg-white/10 transition text-[11px] font-mono font-semibold"
          style={btnStyle}
        >
          <CornerDownRight className="w-3 h-3" />
          Tab
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('indent')}
          title="Aumentar sangría"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <IndentIncrease className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('outdent')}
          title="Reducir sangría (Shift+Tab)"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <IndentDecrease className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-5 mx-0.5" style={{ backgroundColor: 'var(--psp-border-strong)' }} />

        {/* Lists & Alignment */}
        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('insertUnorderedList')}
          title="Lista con viñetas"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <List className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('insertOrderedList')}
          title="Lista numerada"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('justifyLeft')}
          title="Alinear izquierda"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('justifyCenter')}
          title="Centrar"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('justifyRight')}
          title="Alinear derecha"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('insertHorizontalRule')}
          title="Línea divisoria"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition"
          style={btnStyle}
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={keepFocus}
          onClick={() => execCmd('removeFormat')}
          title="Limpiar formato del texto seleccionado"
          className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 transition ml-auto opacity-75 hover:opacity-100"
          style={btnStyle}
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Editable Content Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={() => {
          saveSelection();
          emitChange();
        }}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        onFocus={() => setOpenMenu(null)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className="psp-richtext-content p-3.5 text-sm max-h-[340px] overflow-y-auto"
        style={{ color: 'var(--psp-text)' }}
      />
    </div>
  );
}
