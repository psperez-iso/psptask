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
  Sparkles,
  FolderArchive
} from 'lucide-react';
import {
  initializeDatabaseIfNeeded,
  getAllFromStore,
  putInStore,
  deleteFromStore,
  learnCatalogEntries,
  getStorageHealth,
  requestPersistentStorage,
  exportFullDatabaseJSON,
  importFullDatabaseJSON
} from './db/indexedDB';
import { APP_VERSION, DEFAULT_SETTINGS } from './constants/defaults';
import InboxDashboardView from './components/InboxDashboardView';
import SettingsView from './components/SettingsView';
import QuickCaptureModal from './components/QuickCaptureModal';

const NAV_ITEMS = [
  { id: 'inbox', label: 'Inicio & Bandeja', shortLabel: 'Inicio', icon: Inbox, ready: true },
  { id: 'boards', label: 'Tableros Multi-Vista', shortLabel: 'Tableros', icon: Kanban, ready: false, phase: 'Fase 2' },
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
  const [storageHealth, setStorageHealth] = useState(null);

  const [activeNav, setActiveNav] = useState('inbox');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isViewportMobile, setIsViewportMobile] = useState(() => window.innerWidth < 768);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const reloadAll = useCallback(async () => {
    await initializeDatabaseIfNeeded();
    const [allSettings, allTasks, allFields, allCatalogs, health] = await Promise.all([
      getAllFromStore('settings'),
      getAllFromStore('tasks'),
      getAllFromStore('fieldDefs'),
      getAllFromStore('catalogs'),
      getStorageHealth()
    ]);

    const globalSet = allSettings.find((s) => s.id === 'global') || DEFAULT_SETTINGS;
    setSettings({ ...DEFAULT_SETTINGS, ...globalSet });
    setTasks(allTasks);
    setFieldDefs(allFields);
    setCatalogs(allCatalogs);
    setStorageHealth(health);
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadAll();
  }, [reloadAll]);

  // Responsive listener for dedicated PC vs Mobile layout
  useEffect(() => {
    const onResize = () => setIsViewportMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Apply Dark / Light theme
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark =
      settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
    root.classList.toggle('dark', shouldBeDark);
  }, [settings.theme]);

  const isMobileLayout =
    settings.deviceLayoutMode === 'mobile' ||
    (settings.deviceLayoutMode === 'auto' && isViewportMobile);

  const activeMode = settings.activeMode || 'work';
  const isWork = activeMode === 'work';
  const currentPalette = settings.colorPalettes?.[activeMode] || [];

  const handleUpdateSettings = async (nextSettings) => {
    setSettings(nextSettings);
    await putInStore('settings', nextSettings);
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

  const handleSaveTask = async (taskPayload, learnedEntries) => {
    await putInStore('tasks', taskPayload);
    if (learnedEntries?.length) {
      await learnCatalogEntries(activeMode, learnedEntries);
    }
    setModalOpen(false);
    setEditingTask(null);
    await reloadAll();
    showToast('Guardado en IndexedDB local');
  };

  const handleDeleteTask = async (id) => {
    await deleteFromStore('tasks', id);
    await reloadAll();
    showToast('Registro eliminado');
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
    showToast(`Añadido "${value}" al autocompletado`);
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
    a.download = `psptask-backup-v${APP_VERSION}-${new Date().toISOString().slice(0, 10)}.json`;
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
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-teal-500 animate-pulse mx-auto" />
          <p className="text-sm text-slate-400">Iniciando motor IndexedDB de PSPtask...</p>
        </div>
      </div>
    );
  }

  const renderMainSection = () => {
    if (activeNav === 'inbox') {
      return (
        <InboxDashboardView
          activeMode={activeMode}
          tasks={tasks}
          palette={currentPalette}
          cardColorStyle={settings.cardColorStyle}
          catalogs={catalogs}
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
        />
      );
    }

    // Preview card for upcoming phases (Phase 2 - 7)
    const navMeta = NAV_ITEMS.find((n) => n.id === activeNav);
    return (
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 sm:p-12 text-center max-w-2xl mx-auto my-6 space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-600 dark:text-teal-400">
          <Sparkles className="w-3.5 h-3.5" />
          Arquitectura preparada · {navMeta?.phase}
        </span>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {navMeta?.label}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {activeNav === 'boards' &&
            `Ya tienes configurado el estilo preferido (${settings.defaultBoardStyle.toUpperCase()}) en Ajustes. En la Fase 2 activaremos los múltiples tableros con vistas intercambiables Trello, Teams Planner, Google Keep y OneNote, junto con adjuntos e imágenes en Fase 3.`}
          {activeNav === 'calendar' &&
            'En la Fase 4 activaremos el Calendario completo estilo Microsoft Teams (vistas Mensual, Semanal, Semana Laboral L-V y Diaria por bloques horarios) conectado a tus tareas y renovaciones.'}
          {activeNav === 'info' &&
            `Ya tienes seleccionado el modo "${settings.infoSectionMode}" (Opción 3 Híbrida por defecto, cambiable en Configuración). En la Fase 5 activaremos el almacén completo de fichas, pólizas y páginas Wiki.`}
          {activeNav === 'analytics' &&
            'En la Fase 6 activaremos el Analizador con filtros avanzados por planta, proveedor, etiqueta, fechas o gastos anuales de seguros, con exportación directa a Excel (.xlsx) y PDF con diseño ejecutivo moderno, además del archivado comprimido en carpeta local del PC.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setActiveNav('inbox')}
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
          >
            Volver a Bandeja Activa
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-100/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* DEDICATED PC SIDEBAR (Hidden in Mobile Layout) */}
      {!isMobileLayout && (
        <aside className="w-68 shrink-0 border-r border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900 flex flex-col justify-between p-4">
          <div className="space-y-6">
            {/* Brand */}
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-black shadow-md ${
                    isWork
                      ? 'bg-gradient-to-br from-teal-600 to-sky-600'
                      : 'bg-gradient-to-br from-indigo-600 to-purple-600'
                  }`}
                >
                  P
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold tracking-tight text-base">PSPtask</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      v{APP_VERSION}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Local-First IndexedDB PWA</p>
                </div>
              </div>
            </div>

            {/* Dual Isolated Mode Switcher */}
            <div className="p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => handleSwitchMode('work')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold transition ${
                  isWork
                    ? 'bg-teal-600 text-white shadow'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                Trabajo
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('personal')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold transition ${
                  !isWork
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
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
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? isWork
                          ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300'
                          : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {!item.ready && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400">
                        {item.phase}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* PC Bottom Quick Status */}
          <div className="space-y-2 pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between px-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <FolderArchive className="w-3.5 h-3.5" />
                Modo PC Activo
              </span>
              <button
                type="button"
                onClick={() =>
                  handleUpdateSettings({
                    ...settings,
                    theme: settings.theme === 'dark' ? 'light' : 'dark'
                  })
                }
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Cambiar tema claro/oscuro"
              >
                {settings.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header (Compact & non-overlapping on Mobile, Rich on PC) */}
        <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-2">
            {isMobileLayout ? (
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-white font-black text-sm ${
                    isWork ? 'bg-teal-600' : 'bg-indigo-600'
                  }`}
                >
                  P
                </div>
                <div className="truncate">
                  <span className="font-extrabold text-sm">PSPtask</span>
                  <span className="ml-1.5 text-[10px] font-mono text-slate-400">v{APP_VERSION}</span>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
                </h2>
              </div>
            )}

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {isMobileLayout && (
                <div className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('work')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      isWork ? 'bg-teal-600 text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Trabajo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('personal')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      !isWork ? 'bg-indigo-600 text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Personal
                  </button>
                </div>
              )}

              {isMobileLayout && (
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateSettings({
                      ...settings,
                      theme: settings.theme === 'dark' ? 'light' : 'dark'
                    })
                  }
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  aria-label="Tema"
                >
                  {settings.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                </button>
              )}

              {!isMobileLayout && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setModalOpen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow transition ${
                    isWork ? 'bg-teal-600 hover:bg-teal-500' : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  Captura Rápida
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Viewport — generous bottom padding on mobile so nothing overlaps */}
        <main
          className={`flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto ${
            isMobileLayout ? 'pb-28' : 'pb-10'
          }`}
        >
          {renderMainSection()}
        </main>
      </div>

      {/* DEDICATED MOBILE FLOATING ACTION BUTTON + BOTTOM BAR (Zero overlap) */}
      {isMobileLayout && (
        <>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            aria-label="Nueva tarea rápida"
            className={`fixed right-4 bottom-20 z-40 w-13 h-13 p-3.5 rounded-2xl text-white shadow-xl active:scale-95 transition ${
              isWork
                ? 'bg-teal-600 shadow-teal-600/35'
                : 'bg-indigo-600 shadow-indigo-600/35'
            }`}
          >
            <Plus className="w-6 h-6" />
          </button>

          <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1 py-1.5">
            <div className="grid grid-cols-6 gap-0.5 max-w-lg mx-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                      active
                        ? isWork
                          ? 'text-teal-600 dark:text-teal-400 font-bold'
                          : 'text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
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

      {/* Quick Capture / Edit Modal */}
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
      />

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 max-w-xs px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
