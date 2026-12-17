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
  FolderArchive,
  Compass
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

  useEffect(() => {
    const onResize = () => setIsViewportMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Sync Dark/Light + Design Skin ('classic' | 'crafted') + Isolated Mode ('work' | 'personal') to <html>
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyVisualAttributes = () => {
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldBeDark);
      root.setAttribute('data-skin', settings.designTheme || 'classic');
      root.setAttribute('data-mode', settings.activeMode || 'work');

      // Update mobile browser status bar theme-color dynamically
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        if ((settings.designTheme || 'classic') === 'crafted') {
          if (settings.activeMode === 'personal') {
            metaTheme.setAttribute('content', shouldBeDark ? '#171412' : '#f5efe4');
          } else {
            metaTheme.setAttribute('content', shouldBeDark ? '#121312' : '#efede8');
          }
        } else {
          metaTheme.setAttribute('content', shouldBeDark ? '#0f172a' : '#f8fafc');
        }
      }
    };

    applyVisualAttributes();
    mediaQuery.addEventListener?.('change', applyVisualAttributes);
    return () => mediaQuery.removeEventListener?.('change', applyVisualAttributes);
  }, [settings.theme, settings.designTheme, settings.activeMode]);

  const isMobileLayout =
    settings.deviceLayoutMode === 'mobile' ||
    (settings.deviceLayoutMode === 'auto' && isViewportMobile);

  const activeMode = settings.activeMode || 'work';
  const designTheme = settings.designTheme || 'classic';
  const isCrafted = designTheme === 'crafted';
  const isWork = activeMode === 'work';
  const currentPalette = settings.colorPalettes?.[activeMode] || [];

  const isCurrentlyDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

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
        ? 'Entorno Profesional (Renovables) · Datos aislados'
        : 'Entorno Personal (Renovaciones y Vida) · Datos aislados'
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
      <div className="min-h-screen flex items-center justify-center psp-app-bg">
        <div className="text-center space-y-2">
          <p className="text-xs font-mono uppercase tracking-widest opacity-60">
            PSPtask · IndexedDB
          </p>
        </div>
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
          onShowToast={showToast}
        />
      );
    }

    const navMeta = NAV_ITEMS.find((n) => n.id === activeNav);
    return (
      <div
        className={
          isCrafted
            ? 'psp-surface border p-8 sm:p-12 text-center max-w-2xl mx-auto my-6 space-y-4'
            : 'rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 sm:p-12 text-center max-w-2xl mx-auto my-6 space-y-4'
        }
        style={isCrafted ? { borderColor: 'var(--psp-border)' } : undefined}
      >
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold"
          style={
            isCrafted
              ? {
                  backgroundColor: 'var(--psp-surface-2)',
                  color: 'var(--psp-accent)',
                  borderRadius: 'var(--psp-radius-ctrl)'
                }
              : undefined
          }
        >
          {!isCrafted && <Sparkles className="w-3.5 h-3.5 text-teal-500" />}
          Planificado · {navMeta?.phase}
        </span>
        <h2 className="text-2xl font-bold psp-heading">{navMeta?.label}</h2>
        <p className="text-sm opacity-75 leading-relaxed">
          {activeNav === 'boards' &&
            `Estilo seleccionado: ${settings.defaultBoardStyle.toUpperCase()}. En la Fase 2 activaremos los múltiples tableros con vistas Trello, Teams Planner, Google Keep y OneNote.`}
          {activeNav === 'calendar' &&
            'En la Fase 4 activaremos el Calendario completo estilo Microsoft Teams (vistas Mensual, Semanal, Semana Laboral L-V y Diaria por bloques horarios).'}
          {activeNav === 'info' &&
            `Modo configurado: "${settings.infoSectionMode}" (Opción 3 Híbrida por defecto). En la Fase 5 activaremos el almacén completo de fichas, pólizas y páginas Wiki.`}
          {activeNav === 'analytics' &&
            'En la Fase 6 activaremos el Analizador con filtros avanzados, exportación a Excel (.xlsx) y PDF con diseño editorial/ejecutivo, y archivado comprimido en carpeta local del PC.'}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setActiveNav('inbox')}
            className={
              isCrafted
                ? 'psp-btn-primary px-5 py-2.5 text-xs font-semibold'
                : 'px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold'
            }
          >
            Volver a Bandeja Activa
          </button>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // RENDER SHELL (Adapts cleanly between Crafted & Classic, PC & Mobile)
  // ==========================================================================
  return (
    <div
      className={`min-h-screen flex ${
        isCrafted
          ? 'psp-app-bg'
          : 'bg-slate-100/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100'
      }`}
    >
      {/* DEDICATED PC SIDEBAR */}
      {!isMobileLayout && (
        <aside
          className={`w-68 shrink-0 border-r flex flex-col justify-between p-4 ${
            isCrafted
              ? 'psp-surface-flat'
              : 'border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900'
          }`}
        >
          <div className="space-y-6">
            {/* Brand */}
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2.5">
                {isCrafted ? (
                  <div
                    className="w-8 h-8 flex items-center justify-center font-mono font-bold text-sm border"
                    style={{
                      backgroundColor: 'var(--psp-text)',
                      color: 'var(--psp-surface)',
                      borderColor: 'var(--psp-text)',
                      borderRadius: isWork ? '4px' : '8px'
                    }}
                  >
                    P
                  </div>
                ) : (
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-black shadow-md ${
                      isWork
                        ? 'bg-gradient-to-br from-teal-600 to-sky-600'
                        : 'bg-gradient-to-br from-indigo-600 to-purple-600'
                    }`}
                  >
                    P
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold tracking-tight text-base psp-heading">
                      PSPtask
                    </span>
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5"
                      style={
                        isCrafted
                          ? {
                              backgroundColor: 'var(--psp-surface-2)',
                              color: 'var(--psp-text-muted)',
                              borderRadius: '3px'
                            }
                          : undefined
                      }
                    >
                      v{APP_VERSION}
                    </span>
                  </div>
                  <p
                    className="text-[11px]"
                    style={{ color: isCrafted ? 'var(--psp-text-muted)' : '#94a3b8' }}
                  >
                    {isCrafted
                      ? isWork
                        ? 'Ingeniería · Local DB'
                        : 'Cuaderno · Local DB'
                      : 'Local-First IndexedDB PWA'}
                  </p>
                </div>
              </div>
            </div>

            {/* Dual Isolated Mode Switcher */}
            <div
              className={`p-1 border grid grid-cols-2 gap-1 ${
                isCrafted
                  ? ''
                  : 'rounded-2xl bg-slate-100 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800'
              }`}
              style={
                isCrafted
                  ? {
                      backgroundColor: 'var(--psp-surface-2)',
                      borderColor: 'var(--psp-border)',
                      borderRadius: 'var(--psp-radius-ctrl)'
                    }
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() => handleSwitchMode('work')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold transition ${
                  !isCrafted
                    ? isWork
                      ? 'rounded-xl bg-teal-600 text-white shadow'
                      : 'rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    : ''
                }`}
                style={
                  isCrafted
                    ? {
                        borderRadius: '4px',
                        backgroundColor: isWork ? 'var(--psp-surface)' : 'transparent',
                        color: isWork ? 'var(--psp-text)' : 'var(--psp-text-muted)',
                        boxShadow: isWork ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
                      }
                    : undefined
                }
              >
                <Briefcase className="w-3.5 h-3.5" />
                Trabajo
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('personal')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold transition ${
                  !isCrafted
                    ? !isWork
                      ? 'rounded-xl bg-indigo-600 text-white shadow'
                      : 'rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    : ''
                }`}
                style={
                  isCrafted
                    ? {
                        borderRadius: '4px',
                        backgroundColor: !isWork ? 'var(--psp-surface)' : 'transparent',
                        color: !isWork ? 'var(--psp-text)' : 'var(--psp-text-muted)',
                        boxShadow: !isWork ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
                      }
                    : undefined
                }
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

                if (isCrafted) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNav(item.id)}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium transition"
                      style={{
                        borderRadius: 'var(--psp-radius-ctrl)',
                        backgroundColor: active ? 'var(--psp-accent-soft)' : 'transparent',
                        color: active ? 'var(--psp-accent)' : 'var(--psp-text-2)',
                        fontWeight: active ? 600 : 500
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
                            borderRadius: '3px'
                          }}
                        >
                          {item.phase}
                        </span>
                      )}
                    </button>
                  );
                }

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

          {/* PC Bottom Quick Status + Active Theme Indicator */}
          <div
            className="space-y-2 pt-4 border-t"
            style={{ borderColor: isCrafted ? 'var(--psp-border)' : undefined }}
          >
            <div className="flex items-center justify-between px-2 text-xs opacity-75">
              <button
                type="button"
                onClick={() => setActiveNav('settings')}
                className="inline-flex items-center gap-1.5 hover:underline"
                title="Cambiar familia de tema en Configuración"
              >
                {isCrafted ? <Compass className="w-3.5 h-3.5" /> : <FolderArchive className="w-3.5 h-3.5" />}
                {isCrafted ? 'Tema Atelier' : 'Tema Digital'}
              </button>
              <button
                type="button"
                onClick={handleToggleLightDark}
                className="p-1.5 rounded-lg hover:black/5 dark:hover:bg-white/5"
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

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header
          className={`sticky top-0 z-30 border-b px-4 sm:px-6 py-3 ${
            isCrafted
              ? 'psp-surface-flat'
              : 'backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-slate-200/80 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            {isMobileLayout ? (
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-7 h-7 shrink-0 flex items-center justify-center font-bold text-xs ${
                    isCrafted
                      ? 'font-mono'
                      : `rounded-xl text-white font-black ${isWork ? 'bg-teal-600' : 'bg-indigo-600'}`
                  }`}
                  style={
                    isCrafted
                      ? {
                          backgroundColor: 'var(--psp-text)',
                          color: 'var(--psp-surface)',
                          borderRadius: isWork ? '4px' : '7px'
                        }
                      : undefined
                  }
                >
                  P
                </div>
                <div className="truncate">
                  <span className="font-bold text-sm psp-heading">PSPtask</span>
                  <span className="ml-1.5 text-[10px] font-mono opacity-60">v{APP_VERSION}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold psp-heading">
                  {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
                </h2>
                {isCrafted && (
                  <span
                    className="text-[10px] font-mono uppercase px-2 py-0.5 border"
                    style={{
                      borderColor: 'var(--psp-border)',
                      color: 'var(--psp-text-muted)',
                      borderRadius: '3px'
                    }}
                  >
                    {isWork ? 'Modo Ingeniería' : 'Modo Editorial'} · {isCurrentlyDark ? 'Oscuro' : 'Claro'}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {isMobileLayout && (
                <div
                  className={`inline-flex p-0.5 border ${
                    isCrafted
                      ? ''
                      : 'rounded-xl bg-slate-100 dark:bg-slate-800 border-slate-200/70 dark:border-slate-700'
                  }`}
                  style={
                    isCrafted
                      ? {
                          backgroundColor: 'var(--psp-surface-2)',
                          borderColor: 'var(--psp-border)',
                          borderRadius: 'var(--psp-radius-ctrl)'
                        }
                      : undefined
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('work')}
                    className={`px-2.5 py-1 text-[11px] font-bold transition ${
                      !isCrafted
                        ? isWork
                          ? 'rounded-lg bg-teal-600 text-white'
                          : 'rounded-lg text-slate-500 dark:text-slate-400'
                        : ''
                    }`}
                    style={
                      isCrafted
                        ? {
                            borderRadius: '3px',
                            backgroundColor: isWork ? 'var(--psp-surface)' : 'transparent',
                            color: isWork ? 'var(--psp-text)' : 'var(--psp-text-muted)'
                          }
                        : undefined
                    }
                  >
                    Trabajo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('personal')}
                    className={`px-2.5 py-1 text-[11px] font-bold transition ${
                      !isCrafted
                        ? !isWork
                          ? 'rounded-lg bg-indigo-600 text-white'
                          : 'rounded-lg text-slate-500 dark:text-slate-400'
                        : ''
                    }`}
                    style={
                      isCrafted
                        ? {
                            borderRadius: '3px',
                            backgroundColor: !isWork ? 'var(--psp-surface)' : 'transparent',
                            color: !isWork ? 'var(--psp-text)' : 'var(--psp-text-muted)'
                          }
                        : undefined
                    }
                  >
                    Personal
                  </button>
                </div>
              )}

              {isMobileLayout && (
                <button
                  type="button"
                  onClick={handleToggleLightDark}
                  className="p-2 border"
                  style={
                    isCrafted
                      ? {
                          backgroundColor: 'var(--psp-surface-2)',
                          borderColor: 'var(--psp-border)',
                          borderRadius: 'var(--psp-radius-ctrl)'
                        }
                      : { borderRadius: '0.75rem' }
                  }
                  aria-label="Cambiar tema claro u oscuro"
                >
                  {isCurrentlyDark ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              )}

              {!isMobileLayout && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setModalOpen(true);
                  }}
                  className={
                    isCrafted
                      ? 'psp-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition'
                      : `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow transition ${
                          isWork ? 'bg-teal-600 hover:bg-teal-500' : 'bg-indigo-600 hover:bg-indigo-500'
                        }`
                  }
                >
                  <Plus className="w-4 h-4" />
                  Captura Rápida
                </button>
              )}
            </div>
          </div>
        </header>

        <main
          className={`flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto ${
            isMobileLayout ? 'pb-28' : 'pb-10'
          }`}
        >
          {renderMainSection()}
        </main>
      </div>

      {/* DEDICATED MOBILE FAB + BOTTOM BAR */}
      {isMobileLayout && (
        <>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            aria-label="Nueva tarea rápida"
            className={
              isCrafted
                ? 'psp-btn-primary fixed right-4 bottom-20 z-40 p-3.5 shadow-lg active:scale-95 transition'
                : `fixed right-4 bottom-20 z-40 p-3.5 rounded-2xl text-white shadow-xl active:scale-95 transition ${
                    isWork
                      ? 'bg-teal-600 shadow-teal-600/35'
                      : 'bg-indigo-600 shadow-indigo-600/35'
                  }`
            }
          >
            <Plus className="w-6 h-6" />
          </button>

          <nav
            className={`fixed bottom-0 inset-x-0 z-40 border-t px-1 py-1.5 ${
              isCrafted
                ? 'psp-surface-flat'
                : 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-slate-200 dark:border-slate-800'
            }`}
          >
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
                    style={
                      isCrafted
                        ? {
                            color: active ? 'var(--psp-accent)' : 'var(--psp-text-muted)',
                            fontWeight: active ? 700 : 500
                          }
                        : undefined
                    }
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        !isCrafted
                          ? active
                            ? isWork
                              ? 'text-teal-600 dark:text-teal-400'
                              : 'text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-400 dark:text-slate-500'
                          : ''
                      }`}
                    />
                    <span
                      className={`text-[10px] mt-0.5 truncate max-w-full px-0.5 ${
                        !isCrafted
                          ? active
                            ? isWork
                              ? 'text-teal-600 dark:text-teal-400 font-bold'
                              : 'text-indigo-600 dark:text-indigo-400 font-bold'
                            : 'text-slate-400 dark:text-slate-500'
                          : ''
                      }`}
                    >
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
        designTheme={designTheme}
        palette={currentPalette}
        fieldDefs={fieldDefs}
        catalogs={catalogs}
        editingTask={editingTask}
      />

      {toast && (
        <div
          className="fixed top-16 right-4 z-50 max-w-xs px-4 py-2.5 text-xs font-semibold shadow-xl border"
          style={
            isCrafted
              ? {
                  backgroundColor: 'var(--psp-text)',
                  color: 'var(--psp-surface)',
                  borderColor: 'var(--psp-border-strong)',
                  borderRadius: 'var(--psp-radius-ctrl)'
                }
              : {
                  borderRadius: '1rem',
                  backgroundColor: '#0f172a',
                  color: '#ffffff'
                }
          }
        >
          {toast}
        </div>
      )}
    </div>
  );
}
