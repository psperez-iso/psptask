import React, { useState } from 'react';
import {
  Palette,
  Database,
  ShieldCheck,
  Plus,
  Trash2,
  Download,
  Upload,
  Sparkles,
  Sliders,
  MonitorSmartphone,
  BookOpen,
  Compass,
  Check,
  Sun,
  Moon,
  Laptop
} from 'lucide-react';
import { CLASSIC_PALETTES, CRAFTED_PALETTES } from '../constants/defaults';

export default function SettingsView({
  settings,
  onUpdateSettings,
  fieldDefs,
  onSaveFieldDef,
  onDeleteFieldDef,
  catalogs,
  onAddCatalogItem,
  onDeleteCatalogItem,
  storageHealth,
  onRequestPersist,
  onExportJSON,
  onImportJSON,
  onShowToast
}) {
  const activeMode = settings.activeMode;
  const isWork = activeMode === 'work';
  const designTheme = settings.designTheme || 'classic';
  const isCrafted = designTheme === 'crafted';
  const palette = settings.colorPalettes?.[activeMode] || [];

  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#c2491d');

  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('autocomplete');
  const [newFieldOptions, setNewFieldOptions] = useState('');

  const [newCatCategory, setNewCatCategory] = useState(isWork ? 'plant' : 'company');
  const [newCatValue, setNewCatValue] = useState('');

  const handleSelectDesignTheme = (nextDesignTheme) => {
    onUpdateSettings({
      ...settings,
      designTheme: nextDesignTheme
    });
    if (onShowToast) {
      onShowToast(
        nextDesignTheme === 'crafted'
          ? 'Tema "Atelier (Industrial & Editorial)" habilitado'
          : 'Tema "Estándar Digital" habilitado'
      );
    }
  };

  const handleApplyRecommendedPalette = (targetVariant) => {
    const source = targetVariant === 'crafted' ? CRAFTED_PALETTES : CLASSIC_PALETTES;
    onUpdateSettings({
      ...settings,
      colorPalettes: {
        work: source.work.map((c) => ({ ...c })),
        personal: source.personal.map((c) => ({ ...c }))
      }
    });
    if (onShowToast) {
      onShowToast(
        targetVariant === 'crafted'
          ? 'Aplicada paleta de pigmentos minerales y editoriales (Trabajo y Personal)'
          : 'Restaurada paleta digital estándar'
      );
    }
  };

  const handlePaletteChange = (id, field, value) => {
    const updated = palette.map((c) => (c.id === id ? { ...c, [field]: value } : c));
    onUpdateSettings({
      ...settings,
      colorPalettes: {
        ...settings.colorPalettes,
        [activeMode]: updated
      }
    });
  };

  const handleAddColor = (e) => {
    e.preventDefault();
    if (!newColorName.trim()) return;
    const item = {
      id: `${activeMode}-col-${Date.now()}`,
      name: newColorName.trim(),
      hex: newColorHex
    };
    onUpdateSettings({
      ...settings,
      colorPalettes: {
        ...settings.colorPalettes,
        [activeMode]: [...palette, item]
      }
    });
    setNewColorName('');
  };

  const handleDeleteColor = (id) => {
    if (palette.length <= 1) return;
    onUpdateSettings({
      ...settings,
      colorPalettes: {
        ...settings.colorPalettes,
        [activeMode]: palette.filter((c) => c.id !== id)
      }
    });
  };

  const handleCreateCustomField = (e) => {
    e.preventDefault();
    if (!newFieldLabel.trim()) return;
    const cleanKey =
      'custom_' +
      newFieldLabel
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_') +
      '_' +
      Date.now().toString().slice(-4);

    const fd = {
      id: `fd-${Date.now()}`,
      mode: activeMode,
      key: cleanKey,
      label: newFieldLabel.trim(),
      type: newFieldType,
      catalogCategory: newFieldType === 'autocomplete' ? cleanKey : undefined,
      options:
        newFieldType === 'select'
          ? newFieldOptions
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
      placeholder: 'Escribe valor...',
      builtIn: false,
      enabled: true
    };
    onSaveFieldDef(fd);
    setNewFieldLabel('');
    setNewFieldOptions('');
  };

  const handleCreateCatalogEntry = (e) => {
    e.preventDefault();
    if (!newCatValue.trim()) return;
    onAddCatalogItem(activeMode, newCatCategory, newCatValue.trim());
    setNewCatValue('');
  };

  const modeFields = fieldDefs.filter((f) => f.mode === activeMode);
  const modeCatalogs = catalogs.filter((c) => c.mode === activeMode);

  const usedMB = ((storageHealth?.usageBytes || 0) / (1024 * 1024)).toFixed(2);
  const quotaMB = ((storageHealth?.quotaBytes || 0) / (1024 * 1024)).toFixed(0);
  const pct =
    storageHealth?.quotaBytes > 0
      ? Math.min(100, ((storageHealth.usageBytes / storageHealth.quotaBytes) * 100).toFixed(2))
      : 1;

  const sectionClass = isCrafted
    ? 'psp-surface border p-5 sm:p-6 space-y-5'
    : 'rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5';

  const inputClass = isCrafted
    ? 'psp-input w-full px-3 py-2 text-sm'
    : 'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm';

  return (
    <div className="space-y-6 pb-8">
      {/* ====================================================================
          NEW SECTION: SECOND DESIGN THEME SELECTOR ("ATELIER" vs "DIGITAL")
         ==================================================================== */}
      <section
        className={sectionClass}
        style={isCrafted ? { borderColor: 'var(--psp-border)' } : undefined}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Compass
              className="w-5 h-5 mt-0.5 shrink-0"
              style={{ color: isCrafted ? 'var(--psp-accent)' : '#0d9488' }}
            />
            <div>
              <h2
                className="text-base sm:text-lg font-bold psp-heading"
                style={isCrafted ? { color: 'var(--psp-text)' } : undefined}
              >
                Identidad Visual y Segundo Tema (Trabajo & Personal)
              </h2>
              <p
                className="text-xs mt-0.5"
                style={isCrafted ? { color: 'var(--psp-text-2)' } : undefined}
              >
                Alterna entre el tema digital original y el segundo tema <strong>Atelier</strong> de diseño humano (sin degradados neón ni estética artificial), con versiones Claro y Oscuro propias para Trabajo y Personal.
              </p>
            </div>
          </div>

          {/* Direct Light / Dark / System quick switcher */}
          <div
            className="inline-flex p-1 border self-start shrink-0"
            style={{
              backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined,
              borderColor: isCrafted ? 'var(--psp-border-strong)' : undefined,
              borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '0.75rem'
            }}
          >
            {[
              { id: 'light', label: 'Claro', icon: Sun },
              { id: 'dark', label: 'Oscuro', icon: Moon },
              { id: 'system', label: 'Auto', icon: Laptop }
            ].map((m) => {
              const Icon = m.icon;
              const active = settings.theme === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, theme: m.id })}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition"
                  style={{
                    borderRadius: isCrafted ? '4px' : '0.5rem',
                    backgroundColor: active
                      ? isCrafted
                        ? 'var(--psp-surface)'
                        : '#0f172a'
                      : 'transparent',
                    color: active
                      ? isCrafted
                        ? 'var(--psp-text)'
                        : '#ffffff'
                      : isCrafted
                      ? 'var(--psp-text-2)'
                      : '#64748b'
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two Visual Theme Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Card 1: Tema Estándar Digital */}
          <button
            type="button"
            onClick={() => handleSelectDesignTheme('classic')}
            className="text-left p-4 border transition relative flex flex-col justify-between gap-4"
            style={{
              borderRadius: isCrafted ? 'var(--psp-radius-card)' : '1rem',
              borderColor:
                !isCrafted
                  ? '#0d9488'
                  : 'var(--psp-border)',
              backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined,
              boxShadow: !isCrafted ? '0 0 0 2px rgba(13, 148, 136, 0.25)' : 'none'
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Tema 1 · Estándar Digital</span>
                {!isCrafted && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400">
                    <Check className="w-3 h-3" /> Activo
                  </span>
                )}
              </div>
              <p className="text-xs opacity-75 leading-relaxed">
                Cabeceras con degradado, tarjetas redondeadas amplias, sombras suaves y acentos Teal / Índigo clásicos de aplicación SaaS moderna.
              </p>
            </div>

            {/* Swatch strip */}
            <div className="flex items-center gap-2 text-[11px] font-mono opacity-80">
              <span className="w-5 h-5 rounded-full bg-[#0f172a] border border-slate-600" title="Slate Dark" />
              <span className="w-5 h-5 rounded-full bg-[#f8fafc] border border-slate-300" title="Slate Light" />
              <span className="w-5 h-5 rounded-full bg-[#0d9488]" title="Teal" />
              <span className="w-5 h-5 rounded-full bg-[#4f46e5]" title="Indigo" />
              <span className="ml-auto">Claro & Oscuro</span>
            </div>
          </button>

          {/* Card 2: Segundo Tema "Atelier — Industrial & Editorial" (Zero AI look) */}
          <button
            type="button"
            onClick={() => handleSelectDesignTheme('crafted')}
            className="text-left p-4 border transition relative flex flex-col justify-between gap-4"
            style={{
              borderRadius: isCrafted ? 'var(--psp-radius-card)' : '1rem',
              borderColor: isCrafted ? 'var(--psp-accent)' : '#cbd5e1',
              backgroundColor: isCrafted ? 'var(--psp-surface)' : undefined,
              boxShadow: isCrafted ? '0 0 0 2px var(--psp-accent-soft)' : 'none'
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  Tema 2 · Atelier (Industrial & Editorial)
                </span>
                {isCrafted ? (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5"
                    style={{
                      backgroundColor: 'var(--psp-accent)',
                      color: 'var(--psp-accent-fg)',
                      borderRadius: '4px'
                    }}
                  >
                    <Check className="w-3 h-3" /> Habilitado
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    Habilitar tema
                  </span>
                )}
              </div>
              <p className="text-xs opacity-80 leading-relaxed">
                <strong>Trabajo:</strong> Estética de cuaderno de ingeniería suiza y consola SCADA en carbono mate / papel técnico, retícula de puntos sutil, bordes rectos de 6px y naranja señal.<br />
                <strong>Personal:</strong> Papelería analógica en papel algodón / nogal nocturno, titulares editoriales con serifa, verde oliva y terracota. Cero degradados artificiales.
              </p>
            </div>

            {/* 4-way Swatch preview: Work Light/Dark + Personal Light/Dark */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] font-mono">
              <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-stone-300/60 dark:border-stone-700">
                <span className="w-3.5 h-3.5 rounded-[2px] bg-[#efede8] border border-stone-400" />
                <span className="w-3.5 h-3.5 rounded-[2px] bg-[#121312] border border-stone-600" />
                <span className="w-3.5 h-3.5 rounded-[2px] bg-[#c2491d]" />
                <span className="truncate">Trabajo C/O</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-stone-300/60 dark:border-stone-700">
                <span className="w-3.5 h-3.5 rounded-full bg-[#f5efe4] border border-stone-400" />
                <span className="w-3.5 h-3.5 rounded-full bg-[#171412] border border-stone-600" />
                <span className="w-3.5 h-3.5 rounded-full bg-[#466049]" />
                <span className="truncate">Personal C/O</span>
              </div>
            </div>
          </button>
        </div>

        {/* Optional one-click pigment harmony sync */}
        <div
          className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ borderColor: isCrafted ? 'var(--psp-border)' : undefined }}
        >
          <span style={isCrafted ? { color: 'var(--psp-text-2)' } : undefined}>
            ¿Quieres armonizar también los colores de las etiquetas de tareas con el estilo elegido?
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleApplyRecommendedPalette('crafted')}
              className="px-3 py-1.5 text-xs font-semibold border transition"
              style={{
                borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '0.5rem',
                borderColor: isCrafted ? 'var(--psp-border-strong)' : '#cbd5e1',
                backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
              }}
            >
              Usar pigmentos minerales / papel (Atelier)
            </button>
            <button
              type="button"
              onClick={() => handleApplyRecommendedPalette('classic')}
              className="px-3 py-1.5 text-xs font-semibold border transition"
              style={{
                borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '0.5rem',
                borderColor: isCrafted ? 'var(--psp-border)' : '#cbd5e1'
              }}
            >
              Usar colores vivos (Digital)
            </button>
          </div>
        </div>
      </section>

      {/* Appearance & Layout Mode */}
      <section
        className={sectionClass}
        style={isCrafted ? { borderColor: 'var(--psp-border)' } : undefined}
      >
        <div className="flex items-center gap-2.5">
          <MonitorSmartphone
            className="w-5 h-5"
            style={{ color: isCrafted ? 'var(--psp-accent)' : '#14b8a6' }}
          />
          <h2 className="text-base sm:text-lg font-bold psp-heading">
            Disposición, Modo Claro/Oscuro y Tarjetas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1.5">
              Luminosidad (Claro / Oscuro)
            </label>
            <select
              value={settings.theme}
              onChange={(e) => onUpdateSettings({ ...settings, theme: e.target.value })}
              className={inputClass}
            >
              <option value="dark">Modo Oscuro</option>
              <option value="light">Modo Claro</option>
              <option value="system">Automático del Sistema</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1.5">
              Adaptación Dispositivo (PC vs Móvil)
            </label>
            <select
              value={settings.deviceLayoutMode}
              onChange={(e) => onUpdateSettings({ ...settings, deviceLayoutMode: e.target.value })}
              className={inputClass}
            >
              <option value="auto">Automático según pantalla</option>
              <option value="pc">Forzar Modo PC (Sidebar completa)</option>
              <option value="mobile">Forzar Modo Móvil (Barra inferior táctil)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1.5">
              Estilo de Color en Tarjetas
            </label>
            <select
              value={settings.cardColorStyle}
              onChange={(e) => onUpdateSettings({ ...settings, cardColorStyle: e.target.value })}
              className={inputClass}
            >
              <option value="stripe">Franja Lateral + Etiqueta</option>
              <option value="full">Superficie Tintada Completa</option>
              <option value="glow">Borde Superior / Acento Marcado</option>
              <option value="minimal">Minimalista Sobrio</option>
            </select>
          </div>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t"
          style={{ borderColor: isCrafted ? 'var(--psp-border)' : undefined }}
        >
          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1.5">
              Estilo Preferido de Tableros (Trello / Planner / Keep / OneNote)
            </label>
            <select
              value={settings.defaultBoardStyle}
              onChange={(e) => onUpdateSettings({ ...settings, defaultBoardStyle: e.target.value })}
              className={inputClass}
            >
              <option value="trello">Kanban por Columnas (Estilo Trello)</option>
              <option value="planner">Tabla / Agrupación Técnica (Estilo Teams Planner)</option>
              <option value="keep">Mosaico Visual Libre (Estilo Google Keep)</option>
              <option value="onenote">Cuaderno + Lista Detallada (Estilo OneNote)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              Formato Sección "Información" (3 modos configurables)
            </label>
            <select
              value={settings.infoSectionMode}
              onChange={(e) => onUpdateSettings({ ...settings, infoSectionMode: e.target.value })}
              className={inputClass}
            >
              <option value="hybrid">Opción 3 (Por defecto): Híbrido Fichas Clave + Cuerpo Wiki</option>
              <option value="wiki">Opción 1: Estilo Wiki / Carpetas y Páginas Markdown</option>
              <option value="cards">Opción 2: Tarjetas Rápidas con Copiado en 1 Clic</option>
            </select>
          </div>
        </div>
      </section>

      {/* Configurable Color Palettes per Mode */}
      <section
        className={sectionClass}
        style={isCrafted ? { borderColor: 'var(--psp-border)' } : undefined}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Palette
              className="w-5 h-5"
              style={{ color: isCrafted ? 'var(--psp-accent)' : '#f59e0b' }}
            />
            <h2 className="text-base sm:text-lg font-bold psp-heading">
              Colores Configurables ({isWork ? 'Modo Profesional' : 'Modo Personal'})
            </h2>
          </div>
          <span className="text-xs opacity-70">
            Paleta independiente para cada entorno
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {palette.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2.5 p-2.5 border"
              style={{
                borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '1rem',
                borderColor: isCrafted ? 'var(--psp-border)' : undefined,
                backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
              }}
            >
              <input
                type="color"
                value={c.hex}
                onChange={(e) => handlePaletteChange(c.id, 'hex', e.target.value)}
                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
              />
              <input
                type="text"
                value={c.name}
                onChange={(e) => handlePaletteChange(c.id, 'name', e.target.value)}
                className="flex-1 min-w-0 bg-transparent text-sm font-medium outline-none border-b border-transparent focus:border-current"
              />
              <button
                type="button"
                onClick={() => handleDeleteColor(c.id)}
                className="p-1.5 opacity-60 hover:opacity-100 hover:text-rose-500 rounded"
                title="Eliminar color"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddColor} className="flex flex-wrap items-center gap-2.5 pt-2">
          <input
            type="color"
            value={newColorHex}
            onChange={(e) => setNewColorHex(e.target.value)}
            className="w-10 h-10 rounded cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={newColorName}
            onChange={(e) => setNewColorName(e.target.value)}
            placeholder="Nombre de nueva etiqueta de color..."
            className={`flex-1 min-w-[200px] ${inputClass}`}
          />
          <button
            type="submit"
            className={
              isCrafted
                ? 'psp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold'
                : 'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold'
            }
          >
            <Plus className="w-4 h-4" />
            Añadir Color
          </button>
        </form>
      </section>

      {/* Editable Fields & Self-Learning Autocomplete Manager */}
      <section
        className={sectionClass}
        style={isCrafted ? { borderColor: 'var(--psp-border)' } : undefined}
      >
        <div className="flex items-center gap-2.5">
          <Sliders
            className="w-5 h-5"
            style={{ color: isCrafted ? 'var(--psp-accent)' : '#6366f1' }}
          />
          <div>
            <h2 className="text-base sm:text-lg font-bold psp-heading">
              Campos Editables y Catálogo Aprendido ({isWork ? 'Renovables' : 'Personal'})
            </h2>
            <p className="text-xs opacity-75">
              Activa/desactiva campos existentes, renómbralos o añade campos nuevos con autocompletado.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {modeFields.map((f) => (
            <div
              key={f.id}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 border"
              style={{
                borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '1rem',
                borderColor: isCrafted ? 'var(--psp-border)' : undefined,
                backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
              }}
            >
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                <input
                  type="checkbox"
                  checked={f.enabled !== false}
                  onChange={(e) => onSaveFieldDef({ ...f, enabled: e.target.checked })}
                  className="w-4 h-4 rounded"
                  style={isCrafted ? { accentColor: 'var(--psp-accent)' } : undefined}
                />
                <input
                  type="text"
                  value={f.label}
                  onChange={(e) => onSaveFieldDef({ ...f, label: e.target.value })}
                  className="flex-1 bg-transparent text-sm font-semibold outline-none border-b border-transparent focus:border-current"
                />
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="text-[11px] px-2.5 py-0.5 border font-mono"
                  style={{
                    borderRadius: isCrafted ? '3px' : '9999px',
                    borderColor: isCrafted ? 'var(--psp-border-strong)' : 'transparent',
                    backgroundColor: isCrafted ? 'var(--psp-surface)' : undefined
                  }}
                >
                  {f.type === 'autocomplete'
                    ? 'autocompletado'
                    : f.type === 'select'
                    ? 'selector'
                    : f.type}
                </span>
                {!f.builtIn && (
                  <button
                    type="button"
                    onClick={() => onDeleteFieldDef(f.id)}
                    className="p-1.5 opacity-60 hover:opacity-100 hover:text-rose-500"
                    title="Eliminar campo personalizado"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateCustomField}
          className="p-4 border space-y-3"
          style={{
            borderRadius: isCrafted ? 'var(--psp-radius-card)' : '1rem',
            borderColor: isCrafted ? 'var(--psp-border)' : undefined,
            backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
          }}
        >
          <span className="text-xs font-bold uppercase tracking-wider opacity-75">
            + Añadir Nuevo Campo a {isWork ? 'Modo Profesional' : 'Modo Personal'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newFieldLabel}
              onChange={(e) => setNewFieldLabel(e.target.value)}
              placeholder={
                isWork ? 'Ej. Potencia Afectada (MW), Nº Pedido...' : 'Ej. Nº Póliza, Teléfono Asistencia...'
              }
              className={inputClass}
            />
            <select
              value={newFieldType}
              onChange={(e) => setNewFieldType(e.target.value)}
              className={inputClass}
            >
              <option value="autocomplete">Texto con Autocompletado (Aprende solo)</option>
              <option value="text">Texto simple</option>
              <option value="number">Número / Importe / MW</option>
              <option value="date">Fecha</option>
              <option value="select">Lista desplegable fija</option>
            </select>
            <button
              type="submit"
              className={
                isCrafted
                  ? 'psp-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold'
                  : 'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold'
              }
            >
              <Plus className="w-4 h-4" />
              Crear Campo
            </button>
          </div>
          {newFieldType === 'select' && (
            <input
              type="text"
              value={newFieldOptions}
              onChange={(e) => setNewFieldOptions(e.target.value)}
              placeholder="Opciones separadas por comas (ej. Abierto, En descargo, Cerrado)"
              className={inputClass}
            />
          )}
        </form>

        {/* Learned Autocomplete Values */}
        <div className="pt-2 space-y-3">
          <h3 className="text-sm font-bold psp-heading">
            Catálogo registrado en {isWork ? 'Trabajo (Plantas, Proveedores, Clientes)' : 'Personal (Compañías)'}
          </h3>

          <div className="flex flex-wrap gap-2">
            {modeCatalogs.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border"
                style={{
                  borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '0.75rem',
                  borderColor: isCrafted ? 'var(--psp-border-strong)' : 'transparent',
                  backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
                }}
              >
                <span className="text-[10px] uppercase font-mono opacity-60">{item.category}:</span>
                {item.value}
                <button
                  type="button"
                  onClick={() => onDeleteCatalogItem(item.id)}
                  className="ml-1 opacity-60 hover:opacity-100 hover:text-rose-500"
                  title="Olvidar sugerencia"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <form onSubmit={handleCreateCatalogEntry} className="flex flex-wrap gap-2 pt-1">
            <select
              value={newCatCategory}
              onChange={(e) => setNewCatCategory(e.target.value)}
              className={`w-auto ${inputClass}`}
            >
              {modeFields
                .filter((f) => f.type === 'autocomplete')
                .map((f) => (
                  <option key={f.id} value={f.catalogCategory || f.key}>
                    {f.label}
                  </option>
                ))}
            </select>
            <input
              type="text"
              value={newCatValue}
              onChange={(e) => setNewCatValue(e.target.value)}
              placeholder="Pre-cargar planta, proveedor o compañía manualmente..."
              className={`flex-1 min-w-[200px] ${inputClass}`}
            />
            <button
              type="submit"
              className={
                isCrafted
                  ? 'psp-btn-primary px-3.5 py-2 text-xs font-semibold'
                  : 'px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold'
              }
            >
              Guardar sugerencia
            </button>
          </form>
        </div>
      </section>

      {/* IndexedDB Health, Persistence & Quick JSON Backup */}
      <section
        className={sectionClass}
        style={isCrafted ? { borderColor: 'var(--psp-border)' } : undefined}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Database
              className="w-5 h-5"
              style={{ color: isCrafted ? 'var(--psp-accent)' : '#0ea5e9' }}
            />
            <h2 className="text-base sm:text-lg font-bold psp-heading">
              Almacenamiento Local IndexedDB y Persistencia
            </h2>
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 border"
            style={{
              borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '9999px',
              borderColor: isCrafted ? 'var(--psp-border-strong)' : 'transparent',
              backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            {storageHealth?.persisted ? 'Persistencia Protegida Activa' : 'Persistencia Estándar'}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs opacity-80 psp-tabular">
            <span>Uso actual IndexedDB: <strong>{usedMB} MB</strong></span>
            <span>Cuota navegador disponible: <strong>{quotaMB} MB</strong> ({pct}%)</span>
          </div>
          <div
            className="w-full h-2 overflow-hidden"
            style={{
              borderRadius: isCrafted ? '2px' : '9999px',
              backgroundColor: isCrafted ? 'var(--psp-surface-2)' : undefined
            }}
          >
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.max(2, Number(pct))}%`,
                backgroundColor: isCrafted ? 'var(--psp-accent)' : '#14b8a6'
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {!storageHealth?.persisted && (
            <button
              type="button"
              onClick={onRequestPersist}
              className={
                isCrafted
                  ? 'psp-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold'
                  : 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow'
              }
            >
              <ShieldCheck className="w-4 h-4" />
              Marcar IndexedDB como Persistente
            </button>
          )}

          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border transition"
            style={{
              borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '0.75rem',
              borderColor: isCrafted ? 'var(--psp-border-strong)' : '#334155'
            }}
          >
            <Download className="w-4 h-4" />
            Exportar Copia JSON
          </button>

          <label
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border cursor-pointer transition"
            style={{
              borderRadius: isCrafted ? 'var(--psp-radius-ctrl)' : '0.75rem',
              borderColor: isCrafted ? 'var(--psp-border-strong)' : '#cbd5e1'
            }}
          >
            <Upload className="w-4 h-4" />
            Restaurar Copia JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJSON(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </section>
    </div>
  );
}
