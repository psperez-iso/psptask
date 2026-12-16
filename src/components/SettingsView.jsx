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
  BookOpen
} from 'lucide-react';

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
  onImportJSON
}) {
  const activeMode = settings.activeMode;
  const isWork = activeMode === 'work';
  const palette = settings.colorPalettes?.[activeMode] || [];

  // New color state
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#0ea5e9');

  // New custom field state
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('autocomplete');
  const [newFieldOptions, setNewFieldOptions] = useState('');

  // Manual catalog seed entry
  const [newCatCategory, setNewCatCategory] = useState(isWork ? 'plant' : 'company');
  const [newCatValue, setNewCatValue] = useState('');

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

  return (
    <div className="space-y-6 pb-8">
      {/* Appearance & Layout Mode */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <MonitorSmartphone className="w-5 h-5 text-teal-500" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Interfaz, Tema y Modo PC / Móvil
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Tema Visual
            </label>
            <select
              value={settings.theme}
              onChange={(e) => onUpdateSettings({ ...settings, theme: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            >
              <option value="dark">Oscuro Profesional</option>
              <option value="light">Claro Limpio</option>
              <option value="system">Automático del Sistema</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Adaptación Dispositivo (PC vs Móvil)
            </label>
            <select
              value={settings.deviceLayoutMode}
              onChange={(e) => onUpdateSettings({ ...settings, deviceLayoutMode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            >
              <option value="auto">Automático según pantalla</option>
              <option value="pc">Forzar Modo PC (Sidebar completa)</option>
              <option value="mobile">Forzar Modo Móvil (Barra inferior táctil)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Estilo de Color en Tarjetas
            </label>
            <select
              value={settings.cardColorStyle}
              onChange={(e) => onUpdateSettings({ ...settings, cardColorStyle: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            >
              <option value="stripe">Franja Lateral + Etiqueta (Estilo Planner)</option>
              <option value="full">Tarjeta Completa Coloreada (Estilo Keep)</option>
              <option value="glow">Borde Luminoso Moderno</option>
              <option value="minimal">Minimalista Ejecutivo</option>
            </select>
          </div>
        </div>

        {/* Multi-view Preferences for Boards & Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Estilo Preferido de Tableros (Trello / Planner / Keep / OneNote)
            </label>
            <select
              value={settings.defaultBoardStyle}
              onChange={(e) => onUpdateSettings({ ...settings, defaultBoardStyle: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            >
              <option value="trello">Kanban por Columnas (Estilo Trello)</option>
              <option value="planner">Tabla / Agrupación Técnica (Estilo Teams Planner)</option>
              <option value="keep">Mosaico Visual Libre (Estilo Google Keep)</option>
              <option value="onenote">Cuaderno + Lista Detallada (Estilo OneNote)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              Formato Sección "Información" (3 modos configurables)
            </label>
            <select
              value={settings.infoSectionMode}
              onChange={(e) => onUpdateSettings({ ...settings, infoSectionMode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            >
              <option value="hybrid">Opción 3 (Por defecto): Híbrido Fichas Clave + Cuerpo Wiki</option>
              <option value="wiki">Opción 1: Estilo Wiki / Carpetas y Páginas Markdown</option>
              <option value="cards">Opción 2: Tarjetas Rápidas con Copiado en 1 Clic</option>
            </select>
          </div>
        </div>
      </section>

      {/* Configurable Color Palettes per Mode */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-amber-500" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Colores Configurables ({isWork ? 'Modo Profesional' : 'Modo Personal'})
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Cada modo tiene su propia paleta independiente
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {palette.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2.5 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60"
            >
              <input
                type="color"
                value={c.hex}
                onChange={(e) => handlePaletteChange(c.id, 'hex', e.target.value)}
                className="w-9 h-9 rounded-xl cursor-pointer border-0 bg-transparent shrink-0"
              />
              <input
                type="text"
                value={c.name}
                onChange={(e) => handlePaletteChange(c.id, 'name', e.target.value)}
                className="flex-1 min-w-0 bg-transparent text-sm font-medium text-slate-800 dark:text-slate-100 outline-none border-b border-transparent focus:border-slate-400"
              />
              <button
                type="button"
                onClick={() => handleDeleteColor(c.id)}
                className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg"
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
            className="w-10 h-10 rounded-xl cursor-pointer bg-transparent"
          />
          <input
            type="text"
            value={newColorName}
            onChange={(e) => setNewColorName(e.target.value)}
            placeholder="Nombre de nueva etiqueta de color..."
            className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            Añadir Color
          </button>
        </form>
      </section>

      {/* Editable Fields & Self-Learning Autocomplete Manager */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-5 h-5 text-indigo-500" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Campos Editables y Memoria de Autocompletado ({isWork ? 'Renovables' : 'Personal'})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Activa/desactiva campos existentes, edita sus nombres o crea campos nuevos con autocompletado inteligente.
            </p>
          </div>
        </div>

        {/* Existing Fields List */}
        <div className="space-y-2">
          {modeFields.map((f) => (
            <div
              key={f.id}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40"
            >
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                <input
                  type="checkbox"
                  checked={f.enabled !== false}
                  onChange={(e) => onSaveFieldDef({ ...f, enabled: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <input
                  type="text"
                  value={f.label}
                  onChange={(e) => onSaveFieldDef({ ...f, label: e.target.value })}
                  className="flex-1 bg-transparent text-sm font-semibold text-slate-800 dark:text-slate-100 outline-none border-b border-transparent focus:border-teal-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                  {f.type === 'autocomplete'
                    ? 'Autocompletado auto-aprendido'
                    : f.type === 'select'
                    ? 'Desplegable'
                    : f.type}
                </span>
                {!f.builtIn && (
                  <button
                    type="button"
                    onClick={() => onDeleteFieldDef(f.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                    title="Eliminar campo personalizado"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Brand New Custom Field */}
        <form
          onSubmit={handleCreateCustomField}
          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 space-y-3"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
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
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
            />
            <select
              value={newFieldType}
              onChange={(e) => setNewFieldType(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
            >
              <option value="autocomplete">Texto con Autocompletado (Aprende solo)</option>
              <option value="text">Texto simple</option>
              <option value="number">Número / Importe / MW</option>
              <option value="date">Fecha</option>
              <option value="select">Lista desplegable fija</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
            />
          )}
        </form>

        {/* Learned Autocomplete Values */}
        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Valores Aprendidos en {isWork ? 'Trabajo (Plantas, Proveedores, Clientes...)' : 'Personal (Compañías...)'}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {modeCatalogs.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <span className="text-[10px] uppercase font-bold text-slate-400">{item.category}:</span>
                {item.value}
                <button
                  type="button"
                  onClick={() => onDeleteCatalogItem(item.id)}
                  className="ml-1 text-slate-400 hover:text-rose-500"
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
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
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
              className="flex-1 min-w-[200px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
            >
              Guardar sugerencia
            </button>
          </form>
        </div>
      </section>

      {/* IndexedDB Health, Persistence & Quick JSON Backup */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-sky-500" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Almacenamiento Local IndexedDB y Persistencia
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
              storageHealth?.persisted
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            {storageHealth?.persisted ? 'Persistencia Protegida Activa' : 'Persistencia Estándar'}
          </span>
        </div>

        {/* Quota Progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Uso actual IndexedDB: <strong>{usedMB} MB</strong></span>
            <span>Cuota navegador disponible: <strong>{quotaMB} MB</strong> ({pct}%)</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-sky-500 rounded-full transition-all"
              style={{ width: `${Math.max(2, Number(pct))}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {!storageHealth?.persisted && (
            <button
              type="button"
              onClick={onRequestPersist}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow"
            >
              <ShieldCheck className="w-4 h-4" />
              Marcar IndexedDB como Persistente
            </button>
          )}

          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            Exportar Copia JSON
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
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
