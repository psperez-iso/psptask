export const APP_VERSION = '0.2.0';

export const CLASSIC_PALETTES = {
  work: [
    { id: 'w-red', name: 'Descargo / Urgente', hex: '#ef4444' },
    { id: 'w-amber', name: 'Correctivo / Avería', hex: '#f59e0b' },
    { id: 'w-teal', name: 'O&M Preventivo', hex: '#14b8a6' },
    { id: 'w-blue', name: 'Ingeniería / SET', hex: '#3b82f6' },
    { id: 'w-violet', name: 'Proveedor / Contrata', hex: '#8b5cf6' },
    { id: 'w-emerald', name: 'Cliente / Entrega', hex: '#10b981' }
  ],
  personal: [
    { id: 'p-indigo', name: 'Seguro (Hogar/Auto)', hex: '#6366f1' },
    { id: 'p-rose', name: 'Caducidad / ITV', hex: '#f43f5e' },
    { id: 'p-amber', name: 'Suscripción / Recibo', hex: '#f59e0b' },
    { id: 'p-emerald', name: 'Compras / Hogar', hex: '#10b981' },
    { id: 'p-cyan', name: 'Salud / Citas', hex: '#06b6d4' },
    { id: 'p-purple', name: 'Ocio / Viajes', hex: '#a855f7' }
  ]
};

export const CRAFTED_PALETTES = {
  work: [
    { id: 'w-red', name: 'Descargo / Urgente', hex: '#c2491d' },
    { id: 'w-amber', name: 'Correctivo / Avería', hex: '#b87d1e' },
    { id: 'w-teal', name: 'O&M Preventivo', hex: '#286657' },
    { id: 'w-blue', name: 'Ingeniería / SET', hex: '#2e5a78' },
    { id: 'w-violet', name: 'Proveedor / Contrata', hex: '#6c546e' },
    { id: 'w-emerald', name: 'Cliente / Entrega', hex: '#486b3e' }
  ],
  personal: [
    { id: 'p-indigo', name: 'Seguro (Hogar/Auto)', hex: '#3d5a6c' },
    { id: 'p-rose', name: 'Caducidad / ITV', hex: '#b55235' },
    { id: 'p-amber', name: 'Suscripción / Recibo', hex: '#a87628' },
    { id: 'p-emerald', name: 'Compras / Hogar', hex: '#466049' },
    { id: 'p-cyan', name: 'Salud / Citas', hex: '#496e6b' },
    { id: 'p-purple', name: 'Ocio / Viajes', hex: '#7c5347' }
  ]
};

/**
 * Factory default colors for every Theme Family x Mode x Luminosity.
 * Key format: `${designTheme}_${mode}_${isDark ? 'dark' : 'light'}`
 */
export const DEFAULT_THEME_TOKENS = {
  classic_work_light: {
    bg: '#f1f5f9',
    surface: '#ffffff',
    surface2: '#f8fafc',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    text: '#0f172a',
    text2: '#475569',
    textMuted: '#64748b',
    accent: '#0d9488',
    accentFg: '#ffffff'
  },
  classic_work_dark: {
    bg: '#020617',
    surface: '#0f172a',
    surface2: '#1e293b',
    border: '#1e293b',
    borderStrong: '#334155',
    text: '#f1f5f9',
    text2: '#94a3b8',
    textMuted: '#64748b',
    accent: '#14b8a6',
    accentFg: '#ffffff'
  },
  classic_personal_light: {
    bg: '#f1f5f9',
    surface: '#ffffff',
    surface2: '#f8fafc',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    text: '#0f172a',
    text2: '#475569',
    textMuted: '#64748b',
    accent: '#4f46e5',
    accentFg: '#ffffff'
  },
  classic_personal_dark: {
    bg: '#020617',
    surface: '#0f172a',
    surface2: '#1e293b',
    border: '#1e293b',
    borderStrong: '#334155',
    text: '#f1f5f9',
    text2: '#94a3b8',
    textMuted: '#64748b',
    accent: '#6366f1',
    accentFg: '#ffffff'
  },

  crafted_work_light: {
    bg: '#efede8',
    surface: '#faf9f5',
    surface2: '#e6e3dc',
    border: '#d5d0c5',
    borderStrong: '#b8b2a6',
    text: '#191a19',
    text2: '#4a4d4a',
    textMuted: '#70736f',
    accent: '#c2491d',
    accentFg: '#faf9f5'
  },
  crafted_work_dark: {
    bg: '#121312',
    surface: '#1a1c1a',
    surface2: '#222522',
    border: '#2e312e',
    borderStrong: '#434743',
    text: '#e8e6df',
    text2: '#a5a39b',
    textMuted: '#76756e',
    accent: '#d96b38',
    accentFg: '#121312'
  },
  crafted_personal_light: {
    bg: '#f5efe4',
    surface: '#fffdf9',
    surface2: '#ece4d5',
    border: '#dfd6c5',
    borderStrong: '#c8bca8',
    text: '#241f1b',
    text2: '#5c534a',
    textMuted: '#857a6e',
    accent: '#466049',
    accentFg: '#fffdf9'
  },
  crafted_personal_dark: {
    bg: '#171412',
    surface: '#211d1a',
    surface2: '#2a2420',
    border: '#352e29',
    borderStrong: '#4a4039',
    text: '#efe9df',
    text2: '#b0a498',
    textMuted: '#80756b',
    accent: '#88a886',
    accentFg: '#171412'
  }
};

export const THEME_TOKEN_LABELS = [
  { key: 'bg', label: 'Fondo general de pantalla' },
  { key: 'surface', label: 'Fondo de tarjetas y paneles' },
  { key: 'surface2', label: 'Superficie secundaria / cabeceras' },
  { key: 'border', label: 'Líneas y bordes suaves' },
  { key: 'borderStrong', label: 'Bordes de controles e inputs' },
  { key: 'text', label: 'Texto principal' },
  { key: 'text2', label: 'Texto secundario' },
  { key: 'accent', label: 'Color de acento / botones' },
  { key: 'accentFg', label: 'Texto sobre botón de acento' }
];

export const DEFAULT_SETTINGS = {
  id: 'global',
  activeMode: 'work', // 'work' | 'personal'
  designTheme: 'classic', // 'classic' | 'crafted'
  theme: 'dark', // 'light' | 'dark' | 'system'
  deviceLayoutMode: 'auto', // 'auto' | 'pc' | 'mobile'
  cardColorStyle: 'stripe', // 'stripe' | 'full' | 'glow' | 'minimal'
  defaultBoardStyle: 'trello',
  infoSectionMode: 'hybrid',
  colorPalettes: CLASSIC_PALETTES,
  customThemeTokens: {} // Stores user overrides per `${designTheme}_${mode}_${light|dark}`
};

export const DEFAULT_FIELD_DEFS = [
  {
    id: 'wf-plant',
    mode: 'work',
    key: 'plantName',
    label: 'Planta / Instalación (PFV, PE, SET)',
    type: 'autocomplete',
    catalogCategory: 'plant',
    placeholder: 'Ej. PFV Los Montes 50MW, SET Norte 220kV...',
    builtIn: true,
    enabled: true
  },
  {
    id: 'wf-tech',
    mode: 'work',
    key: 'technology',
    label: 'Tecnología / Activo',
    type: 'select',
    options: ['Solar FV', 'Eólica', 'SET / Subestación', 'Línea Evacuación', 'BESS / Baterías', 'Híbrido / Otros'],
    builtIn: true,
    enabled: true
  },
  {
    id: 'wf-intervention',
    mode: 'work',
    key: 'interventionType',
    label: 'Tipo de Trabajo',
    type: 'select',
    options: ['O&M Preventivo', 'Correctivo / Avería', 'Descargo / Maniobra', 'Ingeniería / Obra', 'Inspección / Auditoría', 'Gestión Proveedor'],
    builtIn: true,
    enabled: true
  },
  {
    id: 'wf-supplier',
    mode: 'work',
    key: 'supplier',
    label: 'Proveedor / Contrata',
    type: 'autocomplete',
    catalogCategory: 'supplier',
    placeholder: 'Escribe para autocompletar o guardar nuevo proveedor...',
    builtIn: true,
    enabled: true
  },
  {
    id: 'wf-client',
    mode: 'work',
    key: 'client',
    label: 'Cliente / Promotor',
    type: 'autocomplete',
    catalogCategory: 'client',
    placeholder: 'Escribe cliente o propiedad del activo...',
    builtIn: true,
    enabled: true
  },
  {
    id: 'wf-ot',
    mode: 'work',
    key: 'ticketCode',
    label: 'Código OT / Pedido / Ticket',
    type: 'text',
    placeholder: 'Ej. OT-2026-0412',
    builtIn: true,
    enabled: true
  },

  {
    id: 'pf-category',
    mode: 'personal',
    key: 'lifeCategory',
    label: 'Tipo de Registro',
    type: 'select',
    options: ['Seguro', 'Suscripción', 'Caducidad / ITV / DNI', 'Tarea Hogar', 'Salud / Personal', 'Compras / Garantía'],
    builtIn: true,
    enabled: true
  },
  {
    id: 'pf-company',
    mode: 'personal',
    key: 'providerCompany',
    label: 'Compañía / Entidad',
    type: 'autocomplete',
    catalogCategory: 'company',
    placeholder: 'Ej. Mapfre, Allianz, Netflix, ITV...',
    builtIn: true,
    enabled: true
  },
  {
    id: 'pf-cost',
    mode: 'personal',
    key: 'amountEur',
    label: 'Importe (€)',
    type: 'number',
    placeholder: 'Ej. 385.50',
    builtIn: true,
    enabled: true
  },
  {
    id: 'pf-cycle',
    mode: 'personal',
    key: 'renewalCycle',
    label: 'Periodicidad Renovación',
    type: 'select',
    options: ['Puntual (Sin renovación)', 'Anual', 'Semestral', 'Trimestral', 'Mensual', 'Cada 2 años'],
    builtIn: true,
    enabled: true
  },
  {
    id: 'pf-notice',
    mode: 'personal',
    key: 'noticeDays',
    label: 'Preaviso (días antes)',
    type: 'number',
    placeholder: 'Ej. 30',
    builtIn: true,
    enabled: true
  }
];

export const INITIAL_SEED_CATALOGS = [
  { id: 'cat-w-1', mode: 'work', category: 'plant', value: 'PFV Sol de Levante 45MW', usageCount: 3, updatedAt: Date.now() },
  { id: 'cat-w-2', mode: 'work', category: 'plant', value: 'PE Sierra Alta 36MW', usageCount: 2, updatedAt: Date.now() },
  { id: 'cat-w-3', mode: 'work', category: 'plant', value: 'SET Valdecaballeros 220/30kV', usageCount: 4, updatedAt: Date.now() },
  { id: 'cat-w-4', mode: 'work', category: 'supplier', value: 'Ingeteam O&M', usageCount: 3, updatedAt: Date.now() },
  { id: 'cat-w-5', mode: 'work', category: 'supplier', value: 'Elecnor Servicios AT', usageCount: 2, updatedAt: Date.now() },
  { id: 'cat-p-1', mode: 'personal', category: 'company', value: 'Mapfre Seguros', usageCount: 2, updatedAt: Date.now() },
  { id: 'cat-p-2', mode: 'personal', category: 'company', value: 'Mutua Madrileña', usageCount: 1, updatedAt: Date.now() }
];

export const INITIAL_SEED_TASKS = [
  {
    id: 'seed-work-1',
    mode: 'work',
    status: 'inbox',
    title: 'Revisión termográfica celdas MT y trafo principal',
    description: 'Coordinar ventana de descargo con operador y verificar pares de apriete con contrata.',
    descriptionHtml: '<p>Coordinar <strong>ventana de descargo</strong> con operador y verificar <span style="text-decoration: underline; text-decoration-color: #ef4444; text-decoration-thickness: 2px;">pares de apriete en celdas MT</span> con contrata.</p>',
    colorId: 'w-red',
    priority: 'alta',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    emails: [
      {
        id: 'em-1',
        addressOrSubject: 'descargos.red@operador-at.es — Solicitud Ventana SET Valdecaballeros',
        note: 'Hilo con autorización de maniobra y teléfonos de jefe de descargo'
      }
    ],
    checklist: [
      { id: 'chk-1', text: 'Solicitar permiso de trabajo y descargo AT', done: true, completedAt: '16/12/2026, 10:20' },
      { id: 'chk-2', text: 'Confirmar equipo termográfico calibrado con Elecnor', done: false, completedAt: null }
    ],
    quickNotes: 'Llamar a jefe de planta 24h antes para llaves de sala celdas.',
    comments: [
      { id: 'cm-1', text: 'Contrata confirma disponibilidad de 2 oficiales AT.', createdAt: '16/12/2026, 12:15' }
    ],
    customValues: {
      plantName: 'SET Valdecaballeros 220/30kV',
      technology: 'SET / Subestación',
      interventionType: 'Descargo / Maniobra',
      supplier: 'Elecnor Servicios AT',
      client: 'IberRenovables Gen',
      ticketCode: 'OT-2026-108'
    },
    createdAt: Date.now() - 3600000
  },
  {
    id: 'seed-work-2',
    mode: 'work',
    status: 'inbox',
    title: 'Sustitución ventiladores inversor central #04',
    description: 'Repuesto recibido en almacén de planta. Confirmar asistencia técnico.',
    descriptionHtml: '<p>Repuesto recibido en almacén de planta. Confirmar asistencia técnico a primera hora.</p>',
    colorId: 'w-amber',
    priority: 'media',
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().slice(0, 10),
    emails: [],
    checklist: [
      { id: 'chk-3', text: 'Verificar albarán repuesto en caseta O&M', done: false, completedAt: null }
    ],
    quickNotes: '',
    comments: [],
    customValues: {
      plantName: 'PFV Sol de Levante 45MW',
      technology: 'Solar FV',
      interventionType: 'Correctivo / Avería',
      supplier: 'Ingeteam O&M',
      client: 'GreenPower Assets',
      ticketCode: 'OT-2026-114'
    },
    createdAt: Date.now() - 1800000
  },
  {
    id: 'seed-pers-1',
    mode: 'personal',
    status: 'inbox',
    title: 'Renovación Seguro Todo Riesgo Coche',
    description: 'Comparar prima antes del preaviso legal de 30 días para negociar bajada.',
    descriptionHtml: '<p>Comparar prima antes del <strong>preaviso legal de 30 días</strong> para negociar bajada o cambio.</p>',
    colorId: 'p-indigo',
    priority: 'alta',
    dueDate: new Date(Date.now() + 86400000 * 24).toISOString().slice(0, 10),
    emails: [],
    checklist: [
      { id: 'chk-p1', text: 'Revisar recibo bancario del año anterior', done: false, completedAt: null }
    ],
    quickNotes: 'Teléfono retenciones: pedir descuento fidelidad.',
    comments: [],
    customValues: {
      lifeCategory: 'Seguro',
      providerCompany: 'Mapfre Seguros',
      amountEur: '460',
      renewalCycle: 'Anual',
      noticeDays: '30'
    },
    createdAt: Date.now() - 2400000
  }
];
