export const APP_VERSION = '0.1.2';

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

// Natural, non-neon mineral & stationery pigments tailored for the Crafted theme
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

export const DEFAULT_SETTINGS = {
  id: 'global',
  activeMode: 'work', // 'work' | 'personal' — strictly isolated
  designTheme: 'classic', // 'classic' (Tema 1 Digital) | 'crafted' (Tema 2 Autor: Industrial & Editorial)
  theme: 'dark', // 'light' | 'dark' | 'system'
  deviceLayoutMode: 'auto', // 'auto' | 'pc' | 'mobile'
  cardColorStyle: 'stripe', // 'stripe' | 'full' | 'glow' | 'minimal'
  defaultBoardStyle: 'trello', // 'trello' | 'planner' | 'keep' | 'onenote'
  infoSectionMode: 'hybrid', // 'hybrid' (Opción 3 defecto) | 'wiki' (Opción 1) | 'cards' (Opción 2)
  colorPalettes: CLASSIC_PALETTES
};

export const DEFAULT_FIELD_DEFS = [
  // Modo Trabajo (Energías Renovables) — todos editables y ampliables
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

  // Modo Personal (Renovaciones, Seguros, Suscripciones, Vida)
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
    colorId: 'w-red',
    priority: 'alta',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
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
    colorId: 'w-amber',
    priority: 'media',
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().slice(0, 10),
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
    colorId: 'p-indigo',
    priority: 'alta',
    dueDate: new Date(Date.now() + 86400000 * 24).toISOString().slice(0, 10),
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
