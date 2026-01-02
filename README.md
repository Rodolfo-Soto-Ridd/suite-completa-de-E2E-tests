# 🧪 Suite Completa de E2E Tests con Cypress

Suite completa de tests End-to-End para aplicación Todo List implementada con Cypress, siguiendo las mejores prácticas y patrones de diseño.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Ejecución de Tests](#ejecución-de-tests)
- [Configuración](#configuración)
- [Page Objects](#page-objects)
- [Custom Commands](#custom-commands)
- [CI/CD](#cicd)
- [Mejores Prácticas](#mejores-prácticas)

## ✨ Características

- ✅ **Page Object Pattern**: Implementación completa del patrón POM
- ✅ **Custom Commands**: Comandos reutilizables para operaciones comunes
- ✅ **Fixtures**: Datos de prueba centralizados
- ✅ **Smoke Tests**: Tests críticos para validación rápida
- ✅ **Integration Tests**: Tests completos de flujos de usuario
- ✅ **CI/CD**: Integración completa con GitHub Actions
- ✅ **Reportes**: Screenshots y videos automáticos
- ✅ **Multi-browser**: Soporte para Chrome, Firefox y Edge

## 📦 Requisitos Previos

- Node.js 16.x o superior
- npm 8.x o superior

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd cypress-e2e-suite

# Instalar dependencias
npm install

# Verificar instalación de Cypress
npx cypress verify
```

## 📁 Estructura del Proyecto

```
cypress-e2e-suite/
├── .github/
│   └── workflows/
│       └── cypress-tests.yml          # GitHub Actions CI/CD
├── cypress/
│   ├── e2e/                          # Tests E2E
│   │   ├── smoke/                    # Tests de smoke (críticos)
│   │   │   └── critical-paths.cy.js
│   │   ├── integration/              # Tests de integración
│   │   │   ├── 01-register.cy.js
│   │   │   ├── 02-login-logout.cy.js
│   │   │   └── 03-todo-complete-flow.cy.js
│   │   └── regression/               # Tests de regresión
│   ├── fixtures/                     # Datos de prueba
│   │   └── test-data.json
│   ├── support/                      # Archivos de soporte
│   │   ├── commands/                 # Custom commands
│   │   │   └── todo-commands.js
│   │   ├── page-objects/             # Page Objects
│   │   │   ├── TodoPage.js
│   │   │   ├── LoginPage.js
│   │   │   └── RegisterPage.js
│   │   ├── utils/                    # Utilidades
│   │   │   └── helpers.js
│   │   └── e2e.js                    # Configuración global
│   ├── videos/                       # Videos de tests (generados)
│   └── screenshots/                  # Screenshots (generados)
├── server/                           # Servidor de prueba
│   └── app.js
├── cypress.config.js                 # Configuración de Cypress
├── package.json
└── README.md
```

## 🎯 Ejecución de Tests

### Modo Interactivo (Development)

```bash
# Abrir Cypress Test Runner
npm run cypress:open

# Iniciar servidor y abrir Cypress
npm run dev  # En una terminal
npm run cypress:open  # En otra terminal
```

### Modo Headless (CI/CD)

```bash
# Ejecutar todos los tests
npm run test:e2e

# Ejecutar solo smoke tests
npm run test:e2e:smoke

# Ejecutar en un navegador específico
npm run test:e2e:chrome

# Ejecutar con interfaz visible
npm run test:e2e:headed

# Ejecutar servidor + tests automáticamente
npm run test:ci
```

### Ejecutar Tests Específicos

```bash
# Ejecutar un archivo específico
npx cypress run --spec "cypress/e2e/integration/01-register.cy.js"

# Ejecutar múltiples archivos
npx cypress run --spec "cypress/e2e/integration/*.cy.js"

# Ejecutar con un navegador específico
npx cypress run --browser firefox
```

## ⚙️ Configuración

### cypress.config.js

Configuración principal de Cypress:

```javascript
{
  baseUrl: 'http://localhost:3000',
  viewportWidth: 1280,
  viewportHeight: 720,
  video: true,
  screenshotOnRunFailure: true,
  retries: {
    runMode: 2,
    openMode: 0
  }
}
```

### Variables de Entorno

Crear archivo `cypress.env.json`:

```json
{
  "defaultEmail": "test@example.com",
  "defaultPassword": "Test123!",
  "apiUrl": "http://localhost:3000/api"
}
```

## 📄 Page Objects

Los Page Objects centralizan los selectores y acciones de cada página.

### Ejemplo: TodoPage

```javascript
import TodoPage from '../../support/page-objects/TodoPage';

const todoPage = new TodoPage();

todoPage
  .visit()
  .createTodo('Mi nueva tarea')
  .toggleTodo('Mi nueva tarea')
  .shouldTodoBeCompleted('Mi nueva tarea');
```

### Ventajas del Pattern

- ✅ Mantenibilidad: Cambios en UI solo afectan Page Objects
- ✅ Reutilización: Métodos compartidos entre tests
- ✅ Legibilidad: Tests más descriptivos y claros
- ✅ DRY: No repetir selectores en cada test

## 🔧 Custom Commands

### Comandos Disponibles

```javascript
// Login
cy.login('email@example.com', 'password');
cy.loginAsDefault();

// Todos
cy.createTodo('Nueva tarea');
cy.createMultipleTodos(['Tarea 1', 'Tarea 2']);
cy.completeTodo('Tarea 1');
cy.deleteTodo('Tarea 1');

// Utilidades
cy.cleanupTestData();
cy.seedTodos([{title: 'Todo 1', completed: false}]);
cy.waitForApiResponse('GET', '/api/todos');
cy.takeScreenshot('test-name');
```

### Crear Custom Command

Agregar en `cypress/support/commands/todo-commands.js`:

```javascript
Cypress.Commands.add('myCustomCommand', (param) => {
  // Implementación
});
```

## 🚀 CI/CD

### GitHub Actions

El pipeline de CI/CD ejecuta:

1. **Smoke Tests**: Tests críticos rápidos
2. **E2E Tests**: Suite completa en paralelo
3. **Multi-browser**: Chrome, Firefox, Edge
4. **Reportes**: Generación automática de reportes
5. **Notificaciones**: Slack/Email en caso de fallo

### Configurar Secrets

En GitHub Settings → Secrets:

```
CYPRESS_RECORD_KEY: your-record-key
SLACK_WEBHOOK_URL: your-webhook-url
```

### Ejecución Local del CI

```bash
# Simular CI localmente
npm run test:ci
```

## 📊 Reportes

### Videos

Los videos se generan automáticamente en `cypress/videos/`:

```bash
# Habilitar/deshabilitar videos
cypress.config.js → video: true/false
```

### Screenshots

Screenshots automáticos en fallos:

```bash
# Ubicación
cypress/screenshots/
```

### Custom Screenshots

```javascript
cy.takeScreenshot('mi-screenshot');
```

## 🎓 Mejores Prácticas

### 1. Organización de Tests

```javascript
describe('Feature', () => {
  beforeEach(() => {
    // Setup común
  });

  describe('Escenario específico', () => {
    it('Debe hacer algo específico', () => {
      // Test atómico y descriptivo
    });
  });
});
```

### 2. Selectores

```javascript
// ✅ BUENO: Data attributes
cy.get('[data-cy=submit-button]')

// ❌ MALO: Clases CSS
cy.get('.btn-primary')
```

### 3. Assertions

```javascript
// ✅ BUENO: Assertions específicas
cy.get('[data-cy=todo-item]').should('have.length', 5);

// ❌ MALO: Assertions genéricas
cy.get('[data-cy=todo-item]').should('exist');
```

### 4. Esperas

```javascript
// ✅ BUENO: Esperas implícitas
cy.get('[data-cy=loading]').should('not.exist');

// ❌ MALO: Esperas fijas
cy.wait(3000);
```

### 5. Datos de Prueba

```javascript
// ✅ BUENO: Fixtures y generators
cy.fixture('test-data').then(data => {
  cy.seedTodos(data.todos);
});

// ❌ MALO: Datos hardcodeados
cy.createTodo('Tarea 1');
```

## 🐛 Debugging

### Modo Debug

```javascript
// Pausar ejecución
cy.debug();

// Logs detallados
cy.log('Estado actual:', estado);

// Inspeccionar elemento
cy.get('[data-cy=todo]').then($el => {
  debugger;
});
```

### Cypress Studio

Grabar interacciones automáticamente:

```bash
# Habilitar en cypress.config.js
experimentalStudio: true
```

## 📚 Recursos

- [Documentación Cypress](https://docs.cypress.io)
- [Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Ejemplos](https://github.com/cypress-io/cypress-example-recipes)

## 🤝 Contribución

1. Fork el proyecto
2. Crear feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📝 Licencia

Este proyecto está bajo licencia MIT.

## 👥 Autores

- Tu Nombre - Trabajo Inicial

## 🙏 Agradecimientos

- Cypress.io por su increíble herramienta
- Comunidad open source