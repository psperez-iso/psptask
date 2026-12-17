import React, { useEffect, useState, useCallback } from 'react';
import {
  Briefcase,
  HeartHandshake,
  Inbox,
  Kanban,
  Calendar,
  BookOpen,
  BarChart3,
  Settings,
  Plus,
  Sun,
  Moon,
  Compass,
  Clock
} from 'lucide-react';
import {
  initializeDatabaseIfNeeded,
  getAllFromStore,
  putInStore,
  deleteFromStore,
  deleteAttachmentsByTaskId,
  getAllAttachmentSummaries,
  learnCatalogEntries,
  getStorageHealth,
  requestPersistentStorage,
  exportFullDatabaseJSON,
  importFullDatabaseJSON
} from './db/indexedDB';
import {
  APP_VERSION,
  DEFAULT_SETTINGS,
  DEFAULT_THEME_TOKENS
} from './constants/defaults';
import {
  formatSpanishLiveClock,
  getTodayMadridISO
} from './utils/spanishTime';
import InboxDashboardView from './components/InboxDashboardView';
import SettingsView from './components/SettingsView';
import QuickCaptureModal from './components/QuickCaptureModal';

const NAV_ITEMS = [
  { id: 'inbox', label: 'Tareas & Bandeja', shortLabel: 'Tareas', icon: Inbox, ready: true },
  { id: 'boards', label: 'Tableros Multi-Vista', shortLabel: 'Tableros', icon: Kanban, ready: false, phase: 'Fase 3' },
  { id: 'calendar', label: 'Calendario Teams', shortLabel: 'Calendario', icon: Calendar, ready: false, phase: 'Fase 4' },
  { id: 'info', label: 'Información & Wiki', shortLabel: 'Info', icon: BookOpen, ready: false, phase: 'Fase 5' },
  { id: 'analytics', label: 'Analítica & Excel/PDF', shortLabel: 'Informes', icon: BarChart3, ready: false, phase: 'Fase 6' },
  { id: 'settings', label: 'Configuración', shortLabel: 'Ajustes', icon: Settings, ready: true }
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [tasks, setTasks] = useState([]);
  const [fieldDefs, setFieldDefs] = useState([]);
  const [catalogs, setCatalogs] = useState([]);
  const [attachmentSummaries, setAttachmentSummaries] = useState({});
  const [storageHealth, setStorageHealth] = useState(null);

  const [activeNav, setActiveNav] = useState('inbox');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isViewportMobile, setIsViewportMobile] = useState(() => window.innerWidth < 768);
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const [spanishClockNow, setSpanishClockNow] = useState(() => new Date());
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const reloadAll = useCallback(async () => {
    await initializeDatabaseIfNeeded();
    const [allSettings, allTasks, allFields, allCatalogs, attSummaries, health] =
      await Promise.all([
        getAllFromStore('settings'),
        getAllFromStore('tasks'),
        getAllFromStore('fieldDefs'),
        getAllFromStore('catalogs'),
        getAllAttachmentSummaries(),
        getStorageHealth()
      ]);

    const globalSet = allSettings.find((s) => s.id === 'global') || DEFAULT_SETTINGS;
    setSettings({ ...DEFAULT_SETTINGS, ...globalSet });
    setTasks(allTasks);
    setFieldDefs(allFields);
    setCatalogs(allCatalogs);
    setAttachmentSummaries(attSummaries);
    setStorageHealth(health);
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadAll();
  }, [reloadAll]);

  // Live Spanish clock ticker (Europe/Madrid with automatic CET/CEST summer/winter time)
  useEffect(() => {
    const timer = setInterval(() => setSpanishClockNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onResize = () => setIsViewportMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const isCurrentlyDark =
    settings.theme === 'dark' || (settings.theme === 'system' && systemPrefersDark);

  const activeMode = settings.activeMode || 'work';
  const designTheme = settings.designTheme || 'classic';
  const isCrafted = designTheme === 'crafted';
  const isWork = activeMode === 'work';

  // Apply active theme tokens (Default + User Customizations) directly as CSS variables on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isCurrentlyDark);
    root.setAttribute('data-skin', designTheme);
    root.setAttribute('data-mode', activeMode);

    const lumKey = isCurrentlyDark ? 'dark' : 'light';
    const variantKey = `${designTheme}_${activeMode}_${lumKey}`;
    const baseTokens =
      DEFAULT_THEME_TOKENS[variantKey] || DEFAULT_THEME_TOKENS.classic_work_dark;
    const customTokens = settings.customThemeTokens?.[variantKey] || {};
    const merged = { ...baseTokens, ...customTokens };

    root.style.setProperty('--psp-bg', merged.bg);
    root.style.setProperty('--psp-surface', merged.surface);
    root.style.setProperty('--psp-surface-2', merged.surface2);
    root.style.setProperty('--psp-border', merged.border);
    root.style.setProperty('--psp-border-strong', merged.borderStrong);
    root.style.setProperty('--psp-text', merged.text);
    root.style.setProperty('--psp-text-2', merged.text2);
    root.style.setProperty('--psp-text-muted', merged.textMuted);
    root.style.setProperty('--psp-accent', merged.accent);
    root.style.setProperty('--psp-accent-fg', merged.accentFg);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', merged.bg);
    }
  }, [isCurrentlyDark, designTheme, activeMode, settings.customThemeTokens]);

  const isMobileLayout =
    settings.deviceLayoutMode === 'mobile' ||
    (settings.deviceLayoutMode === 'auto' && isViewportMobile);

  const currentPalette = settings.colorPalettes?.[activeMode] || [];
  const createBtnLabel = isWork ? '+ Nueva OT / Tarea' : '+ Nueva Renovación / Tarea';

  const handleUpdateSettings = async (nextSettings) => {
    setSettings(nextSettings);
    await putInStore('settings', nextSettings);
  };

  const handleToggleLightDark = () => {
    handleUpdateSettings({
      ...settings,
      theme: isCurrentlyDark ? 'light' : 'dark'
    });
  };

  const handleSwitchMode = async (mode) => {
    if (mode === activeMode) return;
    await handleUpdateSettings({ ...settings, activeMode: mode });
    showToast(
      mode === 'work'
        ? 'Modo Profesional (Renovables) activado · Datos aislados'
        : 'Modo Personal (Renovaciones y Vida) activado · Datos aislados'
    );
  };

  const handleSaveTask = async (taskPayload, learnedEntries, attachmentChanges = {}) => {
    await putInStore('tasks', taskPayload);

    if (attachmentChanges.removedAttachmentIds?.length) {
      for (const attId of attachmentChanges.removedAttachmentIds) {
        await deleteFromStore('attachments', attId);
      }
    }

    if (attachmentChanges.addedAttachments?.length) {
      for (const att of attachmentChanges.addedAttachments) {
        await putInStore('attachments', { ...att, taskId: taskPayload.id });
      }
    }

    if (learnedEntries?.length) {
      await learnCatalogEntries(activeMode, learnedEntries);
    }

    setModalOpen(false);
    setEditingTask(null);
    await reloadAll();
    showToast('Tarea guardada en IndexedDB local');
  };

  const handleDeleteTask = async (id) => {
    await deleteAttachmentsByTaskId(id);
    await deleteFromStore('tasks', id);
    await reloadAll();
    showToast('Tarea y sus adjuntos eliminados');
  };

  const handleToggleDone = async (task) => {
    const updated = {
      ...task,
      status: task.status === 'done' ? 'inbox' : 'done',
      updatedAt: Date.now()
    };
    await putInStore('tasks', updated);
    await reloadAll();
  };

  const handleSaveFieldDef = async (fd) => {
    await putInStore('fieldDefs', fd);
    await reloadAll();
    showToast('Campos actualizados');
  };

  const handleDeleteFieldDef = async (id) => {
    await deleteFromStore('fieldDefs', id);
    await reloadAll();
  };

  const handleAddCatalogItem = async (mode, category, value) => {
    await learnCatalogEntries(mode, [{ category, value }]);
    await reloadAll();
    showToast(`Añadido "${value}" al catálogo`);
  };

  const handleDeleteCatalogItem = async (id) => {
    await deleteFromStore('catalogs', id);
    await reloadAll();
  };

  const handleRequestPersist = async () => {
    const granted = await requestPersistentStorage();
    await reloadAll();
    showToast(
      granted
        ? 'IndexedDB marcado como Persistente por el navegador'
        : 'El navegador gestiona la persistencia automáticamente'
    );
  };

  const handleExportJSON = async () => {
    const data = await exportFullDatabaseJSON();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `psptask-backup-v${APP_VERSION}-${getTodayMadridISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Copia JSON descargada');
  };

  const handleImportJSON = async (file) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importFullDatabaseJSON(parsed);
      await reloadAll();
      showToast('Copia restaurada con éxito');
    } catch (err) {
      showToast('Error al importar JSON: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center psp-app-bg">
        <p className="text-xs font-mono uppercase tracking-widest opacity-60">
          PSPtask · Cargando IndexedDB...
        </p>
      </div>
    );
  }

  const renderMainSection = () => {
    if (activeNav === 'inbox') {
      return (
        <InboxDashboardView
          activeMode={activeMode}
          designTheme={designTheme}
          tasks={tasks}
          palette={currentPalette}
          cardColorStyle={settings.cardColorStyle}
          catalogs={catalogs}
          attachmentSummaries={attachmentSummaries}
          storageHealth={storageHealth}
          onOpenNewTask={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          onEditTask={(task) => {
            setEditingTask(task);
            setModalOpen(true);
          }}
          onDeleteTask={handleDeleteTask}
          onToggleDone={handleToggleDone}
        />
      );
    }

    if (activeNav === 'settings') {
      return (
        <SettingsView
          settings={settings}
          isCurrentlyDark={isCurrentlyDark}
          onUpdateSettings={handleUpdateSettings}
          fieldDefs={fieldDefs}
          onSaveFieldDef={handleSaveFieldDef}
          onDeleteFieldDef={handleDeleteFieldDef}
          catalogs={catalogs}
          onAddCatalogItem={handleAddCatalogItem}
          onDeleteCatalogItem={handleDeleteCatalogItem}
          storageHealth={storageHealth}
          onRequestPersist={handleRequestPersist}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          onShowToast={showToast}
        />
      );
    }

    const navMeta = NAV_ITEMS.find((n) => n.id === activeNav);
    return (
      <div className="psp-surface p-8 sm:p-12 text-center max-w-2xl mx-auto my-6 space-y-4">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold"
          style={{
            backgroundColor: 'var(--psp-surface-2)',
            color: 'var(--psp-accent)',
            borderRadius: 'var(--psp-radius-ctrl)'
          }}
        >
          Planificado · {navMeta?.phase}
        </span>
        <h2 className="text-2xl font-bold psp-heading">{navMeta?.label}</h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--psp-text-2)' }}>
          {activeNav === 'boards' &&
            `Estilo seleccionado: ${settings.defaultBoardStyle.toUpperCase()}. En la siguiente fase activaremos los múltiples tableros con vistas Trello, Teams Planner, Google Keep y OneNote.`}
          {activeNav === 'calendar' &&
            'En la Fase 4 activaremos el Calendario completo estilo Microsoft Teams (vistas Mensual, Semanal, Semana Laboral L-V y Diaria por bloques horarios en hora española).'}
          {activeNav === 'info' &&
            `Modo configurado: "${settings.infoSectionMode}" (Opción 3 Híbrida por defecto). En la Fase 5 activaremos el almacén completo de fichas, pólizas y páginas Wiki.`}
          {activeNav === 'analytics' &&
            'En la Fase 6 activaremos el Analizador con filtros avanzados, exportación a Excel (.xlsx) y PDF profesional, y archivado comprimido en carpeta local del PC.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setActiveNav('inbox')}
            className="psp-btn-primary px-5 py-2.5 text-xs font-semibold"
          >
            Volver a Tareas Activas
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full flex psp-app-bg">
      {/* DEDICATED PC SIDEBAR */}
      {!isMobileLayout && (
        <aside className="w-64 xl:w-68 shrink-0 border-r psp-surface-flat flex flex-col justify-between p-4">
          <div className="space-y-5">
            {/* Brand */}
            <div className="flex items-center justify-between px-1.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 flex items-center justify-center font-mono font-bold text-sm"
                  style={{
                    backgroundColor: 'var(--psp-accent)',
                    color: 'var(--psp-accent-fg)',
                    borderRadius: 'var(--psp-radius-ctrl)'
                  }}
                >
                  P
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold tracking-tight text-base psp-heading">
                      PSPtask
                    </span>
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5"
                      style={{
                        backgroundColor: 'var(--psp-surface-2)',
                        color: 'var(--psp-text-muted)',
                        borderRadius: '4px'
                      }}
                    >
                      v{APP_VERSION}
                    </span>
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--psp-text-muted)' }}>
                    Local-First IndexedDB PWA
                  </p>
                </div>
              </div>
            </div>

            {/* Dual Isolated Mode Switcher */}
            <div
              className="p-1 border grid grid-cols-2 gap-1"
              style={{
                backgroundColor: 'var(--psp-surface-2)',
                borderColor: 'var(--psp-border)',
                borderRadius: 'var(--psp-radius-ctrl)'
              }}
            >
              <button
                type="button"
                onClick={() => handleSwitchMode('work')}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold transition"
                style={{
                  borderRadius: 'var(--psp-radius-ctrl)',
                  backgroundColor: isWork ? 'var(--psp-accent)' : 'transparent',
                  color: isWork ? 'var(--psp-accent-fg)' : 'var(--psp-text-2)'
                }}
              >
                <Briefcase className="w-3.5 h-3.5" />
                Trabajo
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('personal')}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold transition"
                style={{
                  borderRadius: 'var(--psp-radius-ctrl)',
                  backgroundColor: !isWork ? 'var(--psp-accent)' : 'transparent',
                  color: !isWork ? 'var(--psp-accent-fg)' : 'var(--psp-text-2)'
                }}
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                Personal
              </button>
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm transition"
                    style={{
                      borderRadius: 'var(--psp-radius-ctrl)',
                      backgroundColor: active ? 'var(--psp-accent-soft)' : 'transparent',
                      color: active ? 'var(--psp-accent)' : 'var(--psp-text-2)',
                      fontWeight: active ? 700 : 500
                    }}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {!item.ready && (
                      <span
                        className="text-[10px] font-mono px-1.5 py-0.5"
                        style={{
                          backgroundColor: 'var(--psp-surface-2)',
                          color: 'var(--psp-text-muted)',
                          borderRadius: '4px'
                        }}
                      >
                        {item.phase}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* PC Bottom Theme & Luminosity Bar */}
          <div
            className="space-y-2 pt-4 border-t"
            style={{ borderColor: 'var(--psp-border)' }}
          >
            <div className="flex items-center justify-between px-1.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveNav('settings')}
                className="inline-flex items-center gap-1.5 hover:underline"
                style={{ color: 'var(--psp-text-2)' }}
                title="Personalizar colores y tema"
              >
                <Compass className="w-3.5 h-3.5" />
                {isCrafted ? 'Tema Atelier' : 'Tema Digital'}
              </button>
              <button
                type="button"
                onClick={handleToggleLightDark}
                className="p-1.5 border transition"
                style={{
                  borderColor: 'var(--psp-border)',
                  borderRadius: 'var(--psp-radius-ctrl)'
                }}
                title="Alternar modo Claro / Oscuro"
              >
                {isCurrentlyDark ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* MAIN CONTENT AREA — Uses 100% full monitor width on PC (`max-w-none w-full`) */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b psp-surface-flat px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            {isMobileLayout ? (
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-7 h-7 shrink-0 flex items-center justify-center font-mono font-bold text-xs"
                  style={{
                    backgroundColor: 'var(--psp-accent)',
                    color: 'var(--psp-accent-fg)',
                    borderRadius: 'var(--psp-radius-ctrl)'
                  }}
                >
                  P
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-sm psp-heading truncate">PSPtask</span>
                    <span
                      className="text-[10px] font-mono"
                      style={{ color: 'var(--psp-text-muted)' }}
                    >
                      v{APP_VERSION}
                    </span>
                  </div>
                  <div
                    className="text-[10px] font-mono truncate psp-tabular"
                    style={{ color: 'var(--psp-text-muted)' }}
                  >
                    {formatSpanishLiveClock(spanishClockNow, true)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-sm sm:text-base font-bold psp-heading">
                  {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
                </h1>
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 border psp-tabular"
                  style={{
                    backgroundColor: 'var(--psp-surface-2)',
                    borderColor: 'var(--psp-border)',
                    color: 'var(--psp-text-2)',
                    borderRadius: 'var(--psp-radius-ctrl)'
                  }}
                  title="Fecha y hora oficial de España (Europe/Madrid) con cambio horario invierno/verano automático"
                >
                  <Clock className="w-3.5 h-3.5" style={{ color: 'var(--psp-accent)' }} />
                  {formatSpanishLiveClock(spanishClockNow, false)}
                </span>
              </div>
            )}

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {isMobileLayout && (
                <>
                  <div
                    className="inline-flex p-0.5 border"
                    style={{
                      backgroundColor: 'var(--psp-surface-2)',
                      borderColor: 'var(--psp-border)',
                      borderRadius: 'var(--psp-radius-ctrl)'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('work')}
                      className="px-2 py-1 text-[11px] font-bold transition"
                      style={{
                        borderRadius: 'var(--psp-radius-ctrl)',
                        backgroundColor: isWork ? 'var(--psp-accent)' : 'transparent',
                        color: isWork ? 'var(--psp-accent-fg)' : 'var(--psp-text-2)'
                      }}
                    >
                      Trabajo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchMode('personal')}
                      className="px-2 py-1 text-[11px] font-bold transition"
                      style={{
                        borderRadius: 'var(--psp-radius-ctrl)',
                        backgroundColor: !isWork ? 'var(--psp-accent)' : 'transparent',
                        color: !isWork ? 'var(--psp-accent-fg)' : 'var(--psp-text-2)'
                      }}
                    >
                      Personal
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleLightDark}
                    className="p-1.5 border"
                    style={{
                      backgroundColor: 'var(--psp-surface-2)',
                      borderColor: 'var(--psp-border)',
                      borderRadius: 'var(--psp-radius-ctrl)'
                    }}
                    aria-label="Cambiar tema claro u oscuro"
                  >
                    {isCurrentlyDark ? (
                      <Sun className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Moon className="w-4 h-4" />
                    )}
                  </button>
                </>
              )}

              {!isMobileLayout && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setModalOpen(true);
                  }}
                  className="psp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold shadow transition"
                >
                  {createBtnLabel}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* FULL SCREEN WIDTH VIEWPORT ON PC (No max-w-7xl bottleneck!) */}
        <main
          className={`flex-1 w-full max-w-none px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 ${
            isMobileLayout ? 'pb-28' : 'pb-10'
          }`}
        >
          {renderMainSection()}
        </main>
      </div>

      {/* DEDICATED MOBILE ACTION BUTTON + BOTTOM BAR */}
      {isMobileLayout && (
        <>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            aria-label={createBtnLabel}
            className="psp-btn-primary fixed right-3.5 bottom-20 z-40 inline-flex items-center gap-1.5 px-3.5 py-3 text-xs font-bold shadow-xl active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            <span>{isWork ? 'Nueva OT / Tarea' : 'Nueva Renovación'}</span>
          </button>

          <nav className="fixed bottom-0 inset-x-0 z-40 border-t psp-surface-flat px-1 py-1.5">
            <div className="grid grid-cols-6 gap-0.5 max-w-lg mx-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className="flex flex-col items-center justify-center py-1 rounded-lg transition"
                    style={{
                      color: active ? 'var(--psp-accent)' : 'var(--psp-text-muted)',
                      fontWeight: active ? 700 : 500
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] mt-0.5 truncate max-w-full px-0.5">
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}

      <QuickCaptureModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        activeMode={activeMode}
        palette={currentPalette}
        fieldDefs={fieldDefs}
        catalogs={catalogs}
        editingTask={editingTask}
        onNotify={showToast}
      />

      {toast && (
        <div
          className="fixed top-16 right-4 z-[70] max-w-xs px-4 py-2.5 text-xs font-semibold shadow-xl border"
          style={{
            backgroundColor: 'var(--psp-text)',
            color: 'var(--psp-surface)',
            borderColor: 'var(--psp-border-strong)',
            borderRadius: 'var(--psp-radius-ctrl)'
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
