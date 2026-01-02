# 🎯 Guía de Uso en Visual Studio Code

Esta guía te ayudará a ejecutar y debuggear los tests E2E de Cypress directamente desde VSCode.

## 🚀 Configuración Inicial

### 1. Abrir el Proyecto en VSCode

```bash
code .
```

O desde VSCode: `File → Open Folder` → Seleccionar `cypress-e2e-suite`

### 2. Instalar Extensiones Recomendadas

VSCode te preguntará automáticamente si quieres instalar las extensiones recomendadas. Haz click en "Install All".

Extensiones incluidas:
- **ESLint**: Linting de JavaScript
- **Prettier**: Formateo de código
- **Cypress Helper**: Ayudas para escribir tests
- **Cucumber Auto Complete**: Autocompletado (opcional)

### 3. Instalar Dependencias

Abre la terminal integrada (`Ctrl + ~` o `Cmd + ~`) y ejecuta:

```bash
npm install
```

## 🎮 Ejecutar Tests desde VSCode

### Método 1: Usando Tasks (Recomendado)

1. Presiona `Ctrl + Shift + P` (o `Cmd + Shift + P` en Mac)
2. Escribe "Tasks: Run Task"
3. Selecciona una de estas opciones:

```
📋 Tareas Disponibles:

✅ Start Server
   → Inicia el servidor en http://localhost:3000

✅ Open Cypress
   → Abre Cypress Test Runner UI

✅ Run All E2E Tests
   → Ejecuta todos los tests en modo headless

✅ Run Smoke Tests
   → Ejecuta solo los smoke tests (rápido)

✅ Run Tests in Chrome
   → Ejecuta tests en Chrome

✅ Run Tests Headed
   → Ejecuta tests con navegador visible

✅ Start Server and Open Cypress
   → Inicia servidor + abre Cypress (ideal para desarrollo)

✅ Run CI Tests
   → Ejecuta tests como en CI (servidor + tests automático)
```

### Método 2: Usando la Terminal Integrada

Abre la terminal (`Ctrl + ~`) y ejecuta:

```bash
# Opción 1: Modo Interactivo
npm run cypress:open

# Opción 2: Todos los tests
npm run test:e2e

# Opción 3: Solo smoke tests
npm run test:e2e:smoke
```

### Método 3: Usando el Menu de Ejecución

1. Click derecho en cualquier archivo `.cy.js`
2. Selecciona "Run Task"
3. Elige la tarea que deseas ejecutar

## 🐛 Debugging en VSCode

### Debug de Tests con Breakpoints

1. Abre un archivo de test (ej: `cypress/e2e/integration/03-todo-complete-flow.cy.js`)
2. Haz click en el margen izquierdo para agregar un breakpoint (círculo rojo)
3. Presiona `F5` o ve a `Run → Start Debugging`
4. Selecciona "Debug Current Test File"

El debugger se detendrá en tus breakpoints y podrás:
- Inspeccionar variables
- Ver el call stack
- Ejecutar paso a paso

### Debug del Servidor

1. Presiona `F5`
2. Selecciona "Start Server"
3. El servidor se ejecutará en modo debug

### Debug Completo (Servidor + Tests)

1. Presiona `F5`
2. Selecciona "Server + Debug Tests"
3. Ambos se ejecutarán juntos en modo debug

## 📝 Escribir Tests en VSCode

### Autocompletado y IntelliSense

VSCode proporciona autocompletado automático para:

```javascript
// Cypress commands
cy.|  // ← Presiona Ctrl+Space para ver comandos disponibles

// Page Objects
todoPage.|  // ← Ver métodos del Page Object

// Custom commands
cy.create|  // ← Ver custom commands
```

### Snippets Útiles

Escribe estos prefijos y presiona `Tab`:

```javascript
// describe
desc → describe('', () => {})

// it
it → it('should', () => {})

// beforeEach
bef → beforeEach(() => {})

// cy.get
cyg → cy.get('')
```

### Navegar Rápidamente

```
Ctrl + P → Buscar archivo
Ctrl + Shift + F → Buscar en todos los archivos
F12 → Ir a definición
Ctrl + Click → Ir a definición
Alt + ← → Volver atrás
```

## 📂 Explorador de Archivos

```
cypress-e2e-suite/
├── 📁 cypress/
│   ├── 📁 e2e/
│   │   ├── 📁 smoke/
│   │   │   └── 📄 critical-paths.cy.js       ← Click para abrir
│   │   └── 📁 integration/
│   │       ├── 📄 01-register.cy.js
│   │       ├── 📄 02-login-logout.cy.js
│   │       └── 📄 03-todo-complete-flow.cy.js
│   ├── 📁 support/
│   │   ├── 📁 page-objects/
│   │   │   ├── 📄 TodoPage.js                ← Page Objects
│   │   │   ├── 📄 LoginPage.js
│   │   │   └── 📄 RegisterPage.js
│   │   └── 📁 commands/
│   │       └── 📄 todo-commands.js           ← Custom commands
│   └── 📁 fixtures/
│       └── 📄 test-data.json                 ← Datos de prueba
├── 📄 cypress.config.js                      ← Configuración
└── 📄 package.json                           ← Scripts npm
```

## 🎨 Personalización

### Cambiar Tema

1. `Ctrl + Shift + P`
2. "Preferences: Color Theme"
3. Selecciona tu tema favorito

Temas recomendados para Cypress:
- **One Dark Pro**: Tema oscuro popular
- **Material Theme**: Tema con buenos colores
- **Night Owl**: Diseñado para trabajo nocturno

### Configurar Formateo Automático

El proyecto ya viene con Prettier configurado. Para formatear:

```
Shift + Alt + F → Formatear documento
Ctrl + S → Formatear al guardar (automático)
```

### Atajos de Teclado Personalizados

Agregar en `File → Preferences → Keyboard Shortcuts`:

```json
{
  "key": "ctrl+shift+t",
  "command": "workbench.action.tasks.runTask",
  "args": "Open Cypress"
}
```

## 📊 Ver Resultados de Tests

### Terminal Integrada

Los resultados aparecen en la terminal:

```
✓ Debe permitir crear una nueva tarea (234ms)
✓ Debe permitir marcar como completada (156ms)
✗ Debe permitir eliminar una tarea (89ms)

2 passing (390ms)
1 failing
```

### Panel de Problemas

Los errores aparecen en el panel de problemas:

1. `Ctrl + Shift + M` para abrir el panel
2. Ver errores de ESLint y tests fallidos

### Videos y Screenshots

Después de ejecutar tests, navega a:

```
cypress/
├── videos/          ← Videos de tests
└── screenshots/     ← Screenshots de fallos
```

Haz click derecho → "Reveal in File Explorer" para ver los archivos.

## 🔍 Buscar en el Proyecto

### Buscar Texto

```
Ctrl + F → Buscar en archivo actual
Ctrl + Shift + F → Buscar en todos los archivos
Ctrl + H → Buscar y reemplazar
```

### Buscar Archivos

```
Ctrl + P → Buscar archivo por nombre
Ctrl + P → @ → Buscar símbolos en archivo
```

### Filtros Útiles

En la búsqueda global:
```
*.cy.js → Solo archivos de test
*.js → Solo archivos JavaScript
cypress/e2e/ → Solo en carpeta e2e
```

## 🚦 Indicadores de Estado

### Barra de Estado (Abajo)

```
📊 ESLint: 0 errors, 0 warnings
🔧 Prettier: Formatting enabled
📝 Spaces: 2
📄 JavaScript
```

### Iconos de Archivos

```
✓ → Sin cambios
M → Modificado
U → Sin seguimiento (nuevo)
```

## 🎯 Tips Pro para VSCode

### 1. Multi-Cursor

```
Alt + Click → Agregar cursor
Ctrl + Alt + ↑/↓ → Agregar cursor arriba/abajo
Ctrl + D → Seleccionar siguiente ocurrencia
```

### 2. Renombrar Símbolo

```
F2 → Renombrar variable/función en todo el proyecto
```

### 3. Comentar/Descomentar

```
Ctrl + / → Comentar línea
Ctrl + Shift + / → Comentar bloque
```

### 4. Mover Líneas

```
Alt + ↑/↓ → Mover línea arriba/abajo
Shift + Alt + ↑/↓ → Duplicar línea
```

### 5. Zen Mode

```
Ctrl + K Z → Modo concentración (sin distracciones)
Esc Esc → Salir del modo zen
```

### 6. Split Editor

```
Ctrl + \ → Dividir editor
Ctrl + 1/2/3 → Cambiar entre editores
```

## 📋 Checklist de Desarrollo

### Antes de empezar a escribir tests:

- [ ] Servidor corriendo (`npm run dev`)
- [ ] Terminal integrada abierta
- [ ] Extensiones instaladas
- [ ] Cypress Test Runner abierto (opcional)

### Al escribir tests:

- [ ] Usar Page Objects para interacciones
- [ ] Usar Custom Commands para operaciones comunes
- [ ] Agregar data-cy attributes en elementos
- [ ] Escribir assertions claras
- [ ] Documentar tests complejos

### Antes de commit:

- [ ] Ejecutar smoke tests (`npm run test:e2e:smoke`)
- [ ] Formatear código (`Shift + Alt + F`)
- [ ] Verificar que no hay errores de ESLint
- [ ] Revisar cambios en Git panel

## 🆘 Solución de Problemas en VSCode

### IntelliSense no funciona

```bash
# Reinstalar type definitions
npm install --save-dev @types/node
```

### Terminal no muestra colores

1. `Ctrl + Shift + P`
2. "Terminal: Select Default Profile"
3. Selecciona "Git Bash" o "PowerShell"

### Tasks no aparecen

1. Cierra VSCode completamente
2. Elimina carpeta `.vscode` si existe
3. Reabre VSCode
4. Las tasks deberían regenerarse

### Tests no se ejecutan

```bash
# Verificar Node.js
node --version  # Debe ser 16+

# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

## 🎓 Recursos Adicionales

- **Command Palette**: `Ctrl + Shift + P` → Acceso a todos los comandos
- **Settings**: `Ctrl + ,` → Configuración de VSCode
- **Extensions**: `Ctrl + Shift + X` → Marketplace de extensiones
- **Integrated Terminal**: `Ctrl + ~` → Terminal integrada
- **Source Control**: `Ctrl + Shift + G` → Panel de Git

## 🔥 Workflow Recomendado

```
1. Abrir VSCode
   └─→ code .

2. Abrir terminal integrada
   └─→ Ctrl + ~

3. Iniciar servidor
   └─→ npm run dev

4. Abrir Cypress (en otra terminal)
   └─→ Ctrl + Shift + ~ (nueva terminal)
   └─→ npm run cypress:open

5. Escribir test en VSCode
   └─→ Ver cambios en vivo en Cypress

6. Guardar y ver resultados
   └─→ Ctrl + S (formateo automático)

7. Commit cambios
   └─→ Source Control panel (Ctrl + Shift + G)
```

## 🎉 ¡Listo para Desarrollar!

Ahora estás preparado para escribir y ejecutar tests E2E de Cypress directamente desde VSCode con todas las herramientas y atajos a tu disposición.

**Comando más útil**: `Ctrl + Shift + P` → "Tasks: Run Task" → "Start Server and Open Cypress"

¡Feliz testing! 🚀