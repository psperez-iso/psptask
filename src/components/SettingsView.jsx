import React, { useState } from 'react';
import {
  Palette,
  Database,
  ShieldCheck,
  Plus,
  Trash2,
  Download,
  Upload,
  Sliders,
  MonitorSmartphone,
  BookOpen,
  Compass,
  Check,
  Sun,
  Moon,
  Laptop,
  RotateCcw,
  Paintbrush
} from 'lucide-react';
import {
  CLASSIC_PALETTES,
  CRAFTED_PALETTES,
  DEFAULT_THEME_TOKENS,
  THEME_TOKEN_LABELS
} from '../constants/defaults';

export default function SettingsView({
  settings,
  isCurrentlyDark,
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
  const activeMode = settings.activeMode || 'work';
  const isWork = activeMode === 'work';
  const designTheme = settings.designTheme || 'classic';
  const isCrafted = designTheme === 'crafted';
  const lumKey = isCurrentlyDark ? 'dark' : 'light';
  const variantKey = `${designTheme}_${activeMode}_${lumKey}`;

  const palette = settings.colorPalettes?.[activeMode] || [];

  const defaultTokensForVariant =
    DEFAULT_THEME_TOKENS[variantKey] || DEFAULT_THEME_TOKENS.classic_work_dark;
  const userOverridesForVariant = settings.customThemeTokens?.[variantKey] || {};
  const effectiveTokens = {
    ...defaultTokensForVariant,
    ...userOverridesForVariant
  };
  const hasCustomThemeColors = Object.keys(userOverridesForVariant).length > 0;
  const hasAnyCustomThemeColors =
    Object.keys(settings.customThemeTokens || {}).length > 0;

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

  // Update individual color token of the active theme variant
  const handleThemeTokenChange = (tokenKey, hexVal) => {
    const nextCustom = {
      ...(settings.customThemeTokens || {}),
      [variantKey]: {
        ...userOverridesForVariant,
        [tokenKey]: hexVal
      }
    };
    onUpdateSettings({
      ...settings,
      customThemeTokens: nextCustom
    });
  };

  // Reset active theme variant colors back to default
  const handleResetActiveVariantColors = () => {
    const nextCustom = { ...(settings.customThemeTokens || {}) };
    delete nextCustom[variantKey];
    onUpdateSettings({
      ...settings,
      customThemeTokens: nextCustom
    });
    if (onShowToast) {
      onShowToast('Colores del tema actual restablecidos al predeterminado');
    }
  };

  // Reset ALL theme variants back to factory defaults
  const handleResetAllThemeColors = () => {
    onUpdateSettings({
      ...settings,
      customThemeTokens: {}
    });
    if (onShowToast) {
      onShowToast('Todos los colores de todos los temas restablecidos de fábrica');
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
          ? 'Aplicadas etiquetas con pigmentos minerales y editoriales'
          : 'Restauradas etiquetas con colores digitales predeterminados'
      );
    }
  };

  const handleResetModePaletteDefault = () => {
    const source = isCrafted ? CRAFTED_PALETTES : CLASSIC_PALETTES;
    onUpdateSettings({
      ...settings,
      colorPalettes: {
        ...settings.colorPalettes,
        [activeMode]: source[activeMode].map((c) => ({ ...c }))
      }
    });
    if (onShowToast) {
      onShowToast(
        `Etiquetas de color (${isWork ? 'Trabajo' : 'Personal'}) restablecidas al predeterminado`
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
  const attachMB = ((storageHealth?.attachmentsBytes || 0) / (1024 * 1024)).toFixed(2);
  const quotaMB = ((storageHealth?.quotaBytes || 0) / (1024 * 1024)).toFixed(0);
  const pct =
    storageHealth?.quotaBytes > 0
      ? Math.min(100, ((storageHealth.usageBytes / storageHealth.quotaBytes) * 100).toFixed(2))
      : 1;

  return (
    <div className="space-y-6 pb-8 w-full">
      {/* ====================================================================
          1. FAMILY THEME SELECTOR + FULL EDITABLE THEME COLORS & RESET
         ==================================================================== */}
      <section className="psp-surface p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Compass
              className="w-5 h-5 mt-0.5 shrink-0"
              style={{ color: 'var(--psp-accent)' }}
            />
            <div>
              <h2 className="text-base sm:text-lg font-bold psp-heading">
                Temas Visuales y Editor Completo de Colores
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--psp-text-2)' }}>
                Elige entre el Tema Digital o el Tema Atelier (Industrial & Editorial), cambia entre Claro/Oscuro y personaliza cualquier color del tema con opción de restablecer al predeterminado.
              </p>
            </div>
          </div>

          {/* Direct Light / Dark / System quick switcher */}
          <div
            className="inline-flex p-1 border self-start shrink-0"
            style={{
              backgroundColor: 'var(--psp-surface-2)',
              borderColor: 'var(--psp-border-strong)',
              borderRadius: 'var(--psp-radius-ctrl)'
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
                    borderRadius: 'var(--psp-radius-ctrl)',
                    backgroundColor: active ? 'var(--psp-accent)' : 'transparent',
                    color: active ? 'var(--psp-accent-fg)' : 'var(--psp-text-2)'
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Theme Family Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleSelectDesignTheme('classic')}
            className="text-left p-4 border transition flex flex-col justify-between gap-3"
            style={{
              borderRadius: 'var(--psp-radius-card)',
              borderColor: !isCrafted ? 'var(--psp-accent)' : 'var(--psp-border)',
              backgroundColor: !isCrafted ? 'var(--psp-surface-2)' : 'var(--psp-surface)',
              boxShadow: !isCrafted ? '0 0 0 2px var(--psp-accent-soft)' : 'none'
            }}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Tema 1 · Estándar Digital</span>
                {!isCrafted && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5"
                    style={{
                      backgroundColor: 'var(--psp-accent)',
                      color: 'var(--psp-accent-fg)',
                      borderRadius: '4px'
                    }}
                  >
                    <Check className="w-3 h-3" /> Activo
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--psp-text-2)' }}>
                Bordes redondeados modernos, tipografía de interfaz limpia y paleta pizarra / teal / índigo totalmente editable.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectDesignTheme('crafted')}
            className="text-left p-4 border transition flex flex-col justify-between gap-3"
            style={{
              borderRadius: 'var(--psp-radius-card)',
              borderColor: isCrafted ? 'var(--psp-accent)' : 'var(--psp-border)',
              backgroundColor: isCrafted ? 'var(--psp-surface-2)' : 'var(--psp-surface)',
              boxShadow: isCrafted ? '0 0 0 2px var(--psp-accent-soft)' : 'none'
            }}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  Tema 2 · Atelier (Industrial & Editorial)
                </span>
                {isCrafted && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5"
                    style={{
                      backgroundColor: 'var(--psp-accent)',
                      color: 'var(--psp-accent-fg)',
                      borderRadius: '4px'
                    }}
                  >
                    <Check className="w-3 h-3" /> Activo
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--psp-text-2)' }}>
                <strong>Trabajo:</strong> Ingeniería suiza / SCADA en papel mineral y carbono mate con retícula técnica.<br />
                <strong>Personal:</strong> Papelería analógica en papel algodón / nogal nocturno con titulares editoriales.
              </p>
            </div>
          </button>
        </div>

        {/* LIVE EDITABLE THEME COLORS PANEL + RESET TO DEFAULT */}
        <div
          className="p-4 sm:p-5 border space-y-4"
          style={{
            backgroundColor: 'var(--psp-surface-2)',
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-card)'
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div>
              <div className="flex items-center gap-2">
                <Paintbrush className="w-4 h-4" style={{ color: 'var(--psp-accent)' }} />
                <h3 className="text-sm font-bold psp-heading">
                  Personalizar Colores del Tema Activo:{' '}
                  <span style={{ color: 'var(--psp-accent)' }}>
                    {isCrafted ? 'Atelier' : 'Digital'} · {isWork ? 'Trabajo' : 'Personal'} ·{' '}
                    {isCurrentlyDark ? 'Modo Oscuro' : 'Modo Claro'}
                  </span>
                </h3>
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--psp-text-2)' }}>
                Cambia cualquier color en vivo (afecta a PC y Móvil). Puedes cambiar de modo o luminosidad arriba para editar cada variante por separado.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!hasCustomThemeColors}
                onClick={handleResetActiveVariantColors}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--psp-surface)',
                  borderColor: 'var(--psp-border-strong)',
                  borderRadius: 'var(--psp-radius-ctrl)',
                  color: 'var(--psp-text)'
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restablecer variante actual
              </button>

              {hasAnyCustomThemeColors && (
                <button
                  type="button"
                  onClick={handleResetAllThemeColors}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition hover:text-rose-500"
                  style={{
                    backgroundColor: 'var(--psp-surface)',
                    borderColor: 'var(--psp-border)',
                    borderRadius: 'var(--psp-radius-ctrl)'
                  }}
                >
                  Restablecer todos los temas
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-3">
            {THEME_TOKEN_LABELS.map(({ key, label }) => {
              const currentHex = effectiveTokens[key] || '#000000';
              const isModified =
                userOverridesForVariant[key] &&
                userOverridesForVariant[key].toLowerCase() !==
                  defaultTokensForVariant[key]?.toLowerCase();

              return (
                <div
                  key={key}
                  className="flex items-center gap-2.5 p-2.5 border"
                  style={{
                    backgroundColor: 'var(--psp-surface)',
                    borderColor: isModified
                      ? 'var(--psp-accent)'
                      : 'var(--psp-border)',
                    borderRadius: 'var(--psp-radius-ctrl)'
                  }}
                >
                  <input
                    type="color"
                    value={currentHex}
                    onChange={(e) => handleThemeTokenChange(key, e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate" title={label}>
                      {label}
                    </p>
                    <p
                      className="text-[11px] font-mono uppercase"
                      style={{ color: 'var(--psp-text-muted)' }}
                    >
                      {currentHex} {isModified ? '· editado' : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. LAYOUT, CARDS & SECTION STYLES
         ==================================================================== */}
      <section className="psp-surface p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <MonitorSmartphone className="w-5 h-5" style={{ color: 'var(--psp-accent)' }} />
          <h2 className="text-base sm:text-lg font-bold psp-heading">
            Disposición PC / Móvil, Estilo de Tarjetas y Vistas
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div>
            <label
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--psp-text-2)' }}
            >
              Adaptación Dispositivo (PC vs Móvil)
            </label>
            <select
              value={settings.deviceLayoutMode}
              onChange={(e) =>
                onUpdateSettings({ ...settings, deviceLayoutMode: e.target.value })
              }
              className="psp-input w-full px-3 py-2 text-sm"
            >
              <option value="auto">Automático según pantalla</option>
              <option value="pc">Forzar Modo PC (Pantalla completa)</option>
              <option value="mobile">Forzar Modo Móvil (Barra inferior táctil)</option>
            </select>
          </div>

          <div>
            <label
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--psp-text-2)' }}
            >
              Estilo de Color en Tarjetas
            </label>
            <select
              value={settings.cardColorStyle}
              onChange={(e) =>
                onUpdateSettings({ ...settings, cardColorStyle: e.target.value })
              }
              className="psp-input w-full px-3 py-2 text-sm"
            >
              <option value="stripe">Franja Lateral + Etiqueta</option>
              <option value="full">Tarjeta Completa Tintada</option>
              <option value="glow">Borde Superior Marcado</option>
              <option value="minimal">Minimalista Sobrio</option>
            </select>
          </div>

          <div>
            <label
              className="block text-xs font-semibold mb-1.5"
              style={{ color: 'var(--psp-text-2)' }}
            >
              Estilo Preferido de Tableros
            </label>
            <select
              value={settings.defaultBoardStyle}
              onChange={(e) =>
                onUpdateSettings({ ...settings, defaultBoardStyle: e.target.value })
              }
              className="psp-input w-full px-3 py-2 text-sm"
            >
              <option value="trello">Kanban por Columnas (Trello)</option>
              <option value="planner">Tabla / Agrupación (Teams Planner)</option>
              <option value="keep">Mosaico Visual Libre (Google Keep)</option>
              <option value="onenote">Cuaderno + Lista (OneNote)</option>
            </select>
          </div>

          <div>
            <label
              className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5"
              style={{ color: 'var(--psp-text-2)' }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Formato Sección "Información"
            </label>
            <select
              value={settings.infoSectionMode}
              onChange={(e) =>
                onUpdateSettings({ ...settings, infoSectionMode: e.target.value })
              }
              className="psp-input w-full px-3 py-2 text-sm"
            >
              <option value="hybrid">Opción 3 (Defecto): Híbrido Fichas + Wiki</option>
              <option value="wiki">Opción 1: Estilo Wiki / Páginas Markdown</option>
              <option value="cards">Opción 2: Tarjetas Rápidas Copiado 1 Clic</option>
            </select>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. CONFIGURABLE TASK COLOR TAGS + RESET DEFAULT
         ==================================================================== */}
      <section className="psp-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5" style={{ color: 'var(--psp-accent)' }} />
            <h2 className="text-base sm:text-lg font-bold psp-heading">
              Etiquetas de Color de Tareas ({isWork ? 'Modo Profesional' : 'Modo Personal'})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleApplyRecommendedPalette('crafted')}
              className="px-3 py-1.5 text-xs font-semibold border transition"
              style={{
                borderRadius: 'var(--psp-radius-ctrl)',
                borderColor: 'var(--psp-border-strong)',
                backgroundColor: 'var(--psp-surface-2)'
              }}
            >
              Tonos minerales (Atelier)
            </button>
            <button
              type="button"
              onClick={() => handleApplyRecommendedPalette('classic')}
              className="px-3 py-1.5 text-xs font-semibold border transition"
              style={{
                borderRadius: 'var(--psp-radius-ctrl)',
                borderColor: 'var(--psp-border-strong)',
                backgroundColor: 'var(--psp-surface-2)'
              }}
            >
              Tonos vivos (Digital)
            </button>
            <button
              type="button"
              onClick={handleResetModePaletteDefault}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border transition"
              style={{
                borderRadius: 'var(--psp-radius-ctrl)',
                borderColor: 'var(--psp-border-strong)'
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restablecer etiquetas
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3">
          {palette.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2.5 p-2.5 border"
              style={{
                borderRadius: 'var(--psp-radius-ctrl)',
                borderColor: 'var(--psp-border)',
                backgroundColor: 'var(--psp-surface-2)'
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
                title="Eliminar etiqueta"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddColor} className="flex flex-wrap items-center gap-2.5 pt-1">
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
            className="psp-input flex-1 min-w-[200px] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="psp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Añadir Color
          </button>
        </form>
      </section>

      {/* ====================================================================
          4. EDITABLE FIELDS & AUTO-LEARNING AUTOCOMPLETE CATALOG
         ==================================================================== */}
      <section className="psp-surface p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-5 h-5" style={{ color: 'var(--psp-accent)' }} />
          <div>
            <h2 className="text-base sm:text-lg font-bold psp-heading">
              Campos Editables y Catálogo Auto-Aprendido ({isWork ? 'Renovables' : 'Personal'})
            </h2>
            <p className="text-xs" style={{ color: 'var(--psp-text-2)' }}>
              Activa/desactiva campos existentes, renómbralos o añade campos nuevos con autocompletado.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          {modeFields.map((f) => (
            <div
              key={f.id}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 border"
              style={{
                borderRadius: 'var(--psp-radius-ctrl)',
                borderColor: 'var(--psp-border)',
                backgroundColor: 'var(--psp-surface-2)'
              }}
            >
              <div className="flex items-center gap-3 flex-1 min-w-[180px]">
                <input
                  type="checkbox"
                  checked={f.enabled !== false}
                  onChange={(e) => onSaveFieldDef({ ...f, enabled: e.target.checked })}
                  className="w-4 h-4 rounded"
                  style={{ accentColor: 'var(--psp-accent)' }}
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
                    borderRadius: '4px',
                    borderColor: 'var(--psp-border-strong)',
                    backgroundColor: 'var(--psp-surface)'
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
            borderRadius: 'var(--psp-radius-card)',
            borderColor: 'var(--psp-border)',
            backgroundColor: 'var(--psp-surface-2)'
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
                isWork
                  ? 'Ej. Potencia Afectada (MW), Nº Pedido...'
                  : 'Ej. Nº Póliza, Teléfono Asistencia...'
              }
              className="psp-input px-3 py-2 text-sm"
            />
            <select
              value={newFieldType}
              onChange={(e) => setNewFieldType(e.target.value)}
              className="psp-input px-3 py-2 text-sm"
            >
              <option value="autocomplete">Texto con Autocompletado (Aprende solo)</option>
              <option value="text">Texto simple</option>
              <option value="number">Número / Importe / MW</option>
              <option value="date">Fecha</option>
              <option value="select">Lista desplegable fija</option>
            </select>
            <button
              type="submit"
              className="psp-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold"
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
              className="psp-input w-full px-3 py-2 text-sm"
            />
          )}
        </form>

        <div className="pt-2 space-y-3">
          <h3 className="text-sm font-bold psp-heading">
            Catálogo registrado en{' '}
            {isWork ? 'Trabajo (Plantas, Proveedores, Clientes)' : 'Personal (Compañías)'}
          </h3>

          <div className="flex flex-wrap gap-2">
            {modeCatalogs.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border"
                style={{
                  borderRadius: 'var(--psp-radius-ctrl)',
                  borderColor: 'var(--psp-border-strong)',
                  backgroundColor: 'var(--psp-surface-2)'
                }}
              >
                <span className="text-[10px] uppercase font-mono opacity-60">
                  {item.category}:
                </span>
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
              className="psp-input px-3 py-2 text-xs"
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
              className="psp-input flex-1 min-w-[200px] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="psp-btn-primary px-3.5 py-2 text-xs font-semibold"
            >
              Guardar sugerencia
            </button>
          </form>
        </div>
      </section>

      {/* ====================================================================
          5. INDEXEDDB STORAGE QUOTA, ATTACHMENTS USAGE & PERSISTENCE
         ==================================================================== */}
      <section className="psp-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5" style={{ color: 'var(--psp-accent)' }} />
            <h2 className="text-base sm:text-lg font-bold psp-heading">
              Almacenamiento Local IndexedDB, Adjuntos y Persistencia
            </h2>
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 border"
            style={{
              borderRadius: 'var(--psp-radius-ctrl)',
              borderColor: 'var(--psp-border-strong)',
              backgroundColor: 'var(--psp-surface-2)'
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            {storageHealth?.persisted
              ? 'Persistencia Protegida Activa'
              : 'Persistencia Estándar'}
          </span>
        </div>

        <div className="space-y-1.5">
          <div
            className="flex flex-wrap justify-between gap-2 text-xs psp-tabular"
            style={{ color: 'var(--psp-text-2)' }}
          >
            <span>
              Uso total IndexedDB: <strong>{usedMB} MB</strong> · Adjuntos/Imágenes:{' '}
              <strong>{attachMB} MB</strong> ({storageHealth?.counts?.attachments || 0}{' '}
              ficheros)
            </span>
            <span>
              Cuota navegador disponible: <strong>{quotaMB} MB</strong> ({pct}%)
            </span>
          </div>
          <div
            className="w-full h-2 overflow-hidden"
            style={{
              borderRadius: '4px',
              backgroundColor: 'var(--psp-surface-2)'
            }}
          >
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.max(2, Number(pct))}%`,
                backgroundColor: 'var(--psp-accent)'
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {!storageHealth?.persisted && (
            <button
              type="button"
              onClick={onRequestPersist}
              className="psp-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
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
              borderRadius: 'var(--psp-radius-ctrl)',
              borderColor: 'var(--psp-border-strong)'
            }}
          >
            <Download className="w-4 h-4" />
            Exportar Copia Completa JSON (Incluye Adjuntos)
          </button>

          <label
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border cursor-pointer transition"
            style={{
              borderRadius: 'var(--psp-radius-ctrl)',
              borderColor: 'var(--psp-border-strong)'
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
