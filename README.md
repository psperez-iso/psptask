# PSPtask (`v0.1.2`)

Aplicación Web Progresiva (**PWA**) **100% Local-First** (basada en **IndexedDB**, sin almacenar información en servidores externos) diseñada para operar en dos entornos estrictamente aislados:

1. **Modo Profesional (Energías Renovables):** Plantas fotovoltaicas (PFV), parques eólicos (PE), subestaciones (SET), líneas de evacuación, BESS, gestión de proveedores/contratas, clientes y órdenes de trabajo (OT).
2. **Modo Personal (Renovaciones y Día a Día):** Seguros, suscripciones, caducidades (ITV, DNI), preavisos, importes y tareas personales.

---

## Novedades incluidas en `v0.1.2` (Fase 1)

- **Despliegue automático en GitHub Pages** mediante `.github/workflows/deploy.yml` (React 18 + Vite + Tailwind CSS con rutas relativas `./`).
- **PWA Instalable Offline** en PC y Móvil (`manifest.webmanifest`, iconos `192x192` y `512x512`, y Service Worker `sw.js`).
- **Aislamiento Total Trabajo / Personal:** Cambio instantáneo de entorno con estética propia, campos propios y bases de autocompletado independientes.
- **Autocompletado con Auto-Aprendizaje:** Cada vez que escribes una nueva Planta, SET, Proveedor, Cliente o Compañía aseguradora, PSPtask la aprende en IndexedDB y te la sugiere ordenada por frecuencia al volver a escribir.
- **Campos 100% Editables y Ampliables:** En *Configuración* puedes renombrar/desactivar campos existentes o **crear campos nuevos** (con autocompletado, desplegables, numéricos o fechas).
- **4 Estilos de Color de Tarjeta + Paletas Configurables** por modo + Tema Claro/Oscuro/Sistema.
- **Modo PC y Modo Móvil Dedicados:** Detección automática sin solapamientos en móvil (barra inferior + botón flotante con margen seguro) y opción para forzar vista PC o Móvil en Ajustes.
- **Persistencia IndexedDB + Semáforo de Cuota + Backup JSON rápido.**

---

## Cómo subir a tu repositorio `psptask` desde `vscode.dev`

1. Descomprime `psptask-v0.1.2.zip` en una carpeta de tu ordenador.
2. Abre `vscode.dev` enlazado a tu repositorio `psptask` de GitHub y arrastra/sube todos los archivos y carpetas (**asegúrate de incluir la carpeta `.github`**).
3. En tu repositorio de GitHub, entra en **Settings → Pages** y en **Build and deployment → Source** selecciona **GitHub Actions**.
4. Al hacer commit/push a la rama `main` (o `master`), el workflow compilará y publicará automáticamente tu PWA en `https://<tu-usuario>.github.io/psptask/`.

---

## Changelog `v0.1.2` (Fix CI/CD GitHub Actions)

- Eliminado `cache: 'npm'` en `.github/workflows/deploy.yml` para no exigir `package-lock.json` en el repositorio (`Dependencies lock file is not found`).
- Migrado el pipeline de compilación a **Node.js 24 LTS** con checkout nativo por Git, eliminando los avisos de deprecación de Node.js 20 en `actions/checkout@v4` y `actions/setup-node@v4`.

---

## Changelog `v0.1.2` (Segundo Tema de Autor "Atelier" — Claro/Oscuro para Trabajo y Personal)

- **Nuevo Tema 2 "Atelier (Industrial & Editorial)"** seleccionable desde **Configuración → Identidad Visual y Segundo Tema**, diseñado sin degradados artificiales ni clichés visuales de IA:
  - **Trabajo (Claro y Oscuro):** Inspirado en cuadernos de ingeniería suiza y consolas SCADA (papel mineral `#EFEDE8` / carbono mate `#121312`, micro-retícula técnica de puntos, esquinas arquitectónicas de `6px`, tipografía grotesca con numeración tabular, códigos OT estampados y acento naranja señal `#C2491D` / cobre `#D96B38`).
  - **Personal (Claro y Oscuro):** Inspirado en papelería analógica y cuadernos editoriales (papel algodón `#F5EFE4` / nogal nocturno `#171412`, titulares con serifa clásica, borde táctil de papel y acentos verde oliva `#466049` / salvia `#88A886` y terracota).
- **Armonizador opcional de paleta de etiquetas:** Botón en Configuración para aplicar pigmentos minerales/editoriales a las etiquetas de tareas o volver a los colores digitales vivos en un clic.
