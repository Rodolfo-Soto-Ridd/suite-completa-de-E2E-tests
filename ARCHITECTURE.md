# 🏗️ Arquitectura del Proyecto Cypress E2E Suite

## 📊 Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                         APLICACIÓN WEB                          │
│                    (Express Server - app.js)                    │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  Login   │  │ Register │  │   Todos  │  │  Profile │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│                                                                 │
│  API Endpoints:                                                │
│  • POST /api/auth/login                                        │
│  • POST /api/auth/register                                     │
│  • GET /api/todos                                              │
│  • POST /api/todos                                             │
│  • PUT /api/todos/:id                                          │
│  • DELETE /api/todos/:id                                       │
└─────────────────────────────────────────────────────────────────┘
                              ↑
                              │ HTTP Requests
                              │
┌─────────────────────────────┴─────────────────────────────────┐
│                      CYPRESS TEST SUITE                        │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐  │
│  │              LAYER 1: TEST SPECS                       │  │
│  │                                                        │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │  │
│  │  │   Smoke     │  │ Integration │  │ Regression  │  │  │
│  │  │   Tests     │  │    Tests    │  │    Tests    │  │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │  │
│  │                                                        │  │
│  │  • critical-paths.cy.js                               │  │
│  │  • 01-register.cy.js                                  │  │
│  │  • 02-login-logout.cy.js                              │  │
│  │  • 03-todo-complete-flow.cy.js                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                              ↓                                 │
│  ┌────────────────────────────────────────────────────────┐  │
│  │         LAYER 2: PAGE OBJECTS (POM Pattern)            │  │
│  │                                                        │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │  │
│  │  │  TodoPage.js │  │ LoginPage.js │  │RegisterPage │ │  │
│  │  │              │  │              │  │    .js      │ │  │
│  │  │ • Selectors  │  │ • Selectors  │  │• Selectors  │ │  │
│  │  │ • Actions    │  │ • Actions    │  │• Actions    │ │  │
│  │  │ • Assertions │  │ • Assertions │  │• Assertions │ │  │
│  │  └──────────────┘  └──────────────┘  └─────────────┘ │  │
│  └────────────────────────────────────────────────────────┘  │
│                              ↓                                 │
│  ┌────────────────────────────────────────────────────────┐  │
│  │         LAYER 3: CUSTOM COMMANDS & UTILITIES           │  │
│  │                                                        │  │
│  │  Custom Commands:          Utilities:                 │  │
│  │  • cy.login()             • TestDataGenerator         │  │
│  │  • cy.createTodo()        • DataUtils                 │  │
│  │  • cy.cleanupTestData()   • DOMUtils                  │  │
│  │  • cy.seedTodos()         • APIUtils                  │  │
│  │  • cy.waitForApi()        • AssertionUtils            │  │
│  └────────────────────────────────────────────────────────┘  │
│                              ↓                                 │
│  ┌────────────────────────────────────────────────────────┐  │
│  │              LAYER 4: FIXTURES & DATA                  │  │
│  │                                                        │  │
│  │  test-data.json:                                      │  │
│  │  • validUser                                          │  │
│  │  • invalidUsers                                       │  │
│  │  • todos                                              │  │
│  │  • testScenarios                                      │  │
│  │  • errorMessages                                      │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌────────────────────────────────────────────────────────┐  │
│  │         LAYER 5: CONFIGURATION & SUPPORT               │  │
│  │                                                        │  │
│  │  cypress.config.js:       e2e.js:                     │  │
│  │  • baseUrl                • Global hooks              │  │
│  │  • viewportSize           • API intercepts            │  │
│  │  • retries                • Error handling            │  │
│  │  • timeouts               • Custom configs            │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         CI/CD PIPELINE                          │
│                     (GitHub Actions)                            │
│                                                                 │
│  1. Smoke Tests  →  2. E2E Tests  →  3. Reports  →  4. Deploy │
│                                                                 │
│  • Run on: push, PR, schedule                                  │
│  • Browsers: Chrome, Firefox, Edge                             │
│  • Parallelization: 3 containers                               │
│  • Artifacts: Videos, Screenshots, Reports                     │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Flujo de Ejecución de un Test

```
1. TEST SPEC (e.g., 03-todo-complete-flow.cy.js)
   │
   ├─→ Importa Page Objects
   │   └─→ import TodoPage from '../../support/page-objects/TodoPage'
   │
   ├─→ Usa Custom Commands
   │   └─→ cy.loginAsDefault()
   │   └─→ cy.cleanupTestData()
   │
   ├─→ Ejecuta Acciones con Page Objects
   │   └─→ todoPage.visit()
   │   └─→ todoPage.createTodo('Nueva tarea')
   │
   ├─→ Page Object usa Selectores Centralizados
   │   └─→ get selectors() { return { newTodoInput: '[data-cy=...]' }}
   │
   ├─→ Realiza Assertions
   │   └─→ todoPage.shouldHaveTodo('Nueva tarea')
   │
   └─→ Genera Resultados
       ├─→ ✅ Pass: Screenshot (opcional)
       └─→ ❌ Fail: Screenshot + Video
```

## 📂 Mapa de Archivos por Responsabilidad

### Tests (¿QUÉ probar?)
```
cypress/e2e/
├── smoke/                    # Tests críticos rápidos
│   └── critical-paths.cy.js  # Flujos principales
├── integration/              # Tests completos
│   ├── 01-register.cy.js    # Registro de usuario
│   ├── 02-login-logout.cy.js # Autenticación
│   └── 03-todo-complete-flow.cy.js # CRUD de todos
└── regression/               # Tests de regresión
```

### Page Objects (¿CÓMO interactuar?)
```
cypress/support/page-objects/
├── TodoPage.js      # Página principal de todos
├── LoginPage.js     # Página de login
└── RegisterPage.js  # Página de registro

Cada Page Object contiene:
• Selectores: get selectors() { ... }
• Acciones: createTodo(), toggleTodo(), ...
• Assertions: shouldHaveTodo(), ...
• Navegación: visit(), ...
```

### Custom Commands (OPERACIONES comunes)
```
cypress/support/commands/
└── todo-commands.js

Comandos disponibles:
• cy.login(email, password)
• cy.loginAsDefault()
• cy.createTodo(text)
• cy.createMultipleTodos(array)
• cy.completeTodo(text)
• cy.deleteTodo(text)
• cy.cleanupTestData()
• cy.seedTodos(array)
```

### Utilities (HELPERS y generadores)
```
cypress/support/utils/
└── helpers.js

Utilidades:
• TestDataGenerator: generateEmail(), generateTodoTitle()
• DataUtils: formatDate(), isValidEmail()
• DOMUtils: isInViewport(), getText()
• APIUtils: verifyStatus(), buildUrl()
• AssertionUtils: arrayContains(), objectHasProperty()
```

### Fixtures (DATOS de prueba)
```
cypress/fixtures/
└── test-data.json

Contiene:
• validUser: Usuario de prueba
• invalidUsers: Casos de error
• todos: Lista de todos de ejemplo
• testScenarios: Escenarios específicos
• errorMessages: Mensajes de error esperados
```

### Configuration (CONFIGURACIÓN)
```
├── cypress.config.js         # Config principal de Cypress
├── cypress/support/e2e.js    # Setup global, hooks
└── package.json              # Scripts npm
```

## 🎯 Patrones de Diseño Implementados

### 1. Page Object Model (POM)
```javascript
// ✅ Con POM
const todoPage = new TodoPage();
todoPage.createTodo('Nueva tarea');

// ❌ Sin POM
cy.get('[data-cy=new-todo-input]').type('Nueva tarea{enter}');
```

### 2. Command Pattern
```javascript
// ✅ Custom Command
cy.login('user@example.com', 'password');

// ❌ Código repetido
cy.visit('/login');
cy.get('[data-cy=email]').type('user@example.com');
cy.get('[data-cy=password]').type('password');
cy.get('[data-cy=submit]').click();
```

### 3. Fixture Pattern
```javascript
// ✅ Con Fixtures
cy.fixture('test-data').then(data => {
  cy.createTodo(data.todos[0].title);
});

// ❌ Datos hardcodeados
cy.createTodo('Hardcoded todo');
```

### 4. Builder Pattern (en helpers)
```javascript
// Generar datos de prueba dinámicos
const user = TestDataGenerator.generateUser();
const todos = TestDataGenerator.generateTodos(5);
```

## 🔐 Flujo de Autenticación

```
┌──────────┐
│  Test    │
│  Starts  │
└────┬─────┘
     │
     ├─→ cy.loginAsDefault()
     │   └─→ Custom Command
     │       └─→ cy.session([email, password], () => {
     │           ├─→ visit('/login')
     │           ├─→ type credentials
     │           └─→ click submit
     │       })
     │
     ├─→ Token stored in localStorage
     │
     ├─→ Navigate to /todos
     │
     └─→ API calls include token
         └─→ Authorization: Bearer {token}
```

## 📊 Flujo de Datos en un Test

```
1. SETUP (beforeEach)
   ├─→ cy.cleanupTestData()      # Limpiar BD
   ├─→ cy.loginAsDefault()        # Autenticar
   └─→ todoPage.visit()           # Navegar

2. ACTION (it block)
   ├─→ todoPage.createTodo('Task') # Crear
   └─→ API: POST /api/todos       # Backend

3. ASSERTION
   ├─→ todoPage.shouldHaveTodo()  # Verificar
   └─→ DOM: querySelector check   # Frontend

4. TEARDOWN (afterEach)
   └─→ cy.takeScreenshot()        # Evidencia
```

## 🚀 Integración CI/CD

```
GitHub Push/PR
     │
     ├─→ Trigger GitHub Action
     │
     ├─→ Install Dependencies
     │   └─→ npm ci
     │
     ├─→ Start Application
     │   └─→ npm run dev &
     │
     ├─→ Smoke Tests (Job 1)
     │   └─→ Quick validation
     │
     ├─→ E2E Tests (Job 2)
     │   ├─→ Chrome (parallel)
     │   ├─→ Firefox (parallel)
     │   └─→ Edge (parallel)
     │
     ├─→ Generate Reports (Job 3)
     │   ├─→ Merge results
     │   ├─→ Generate HTML
     │   └─→ Deploy to GH Pages
     │
     └─→ Notify (Job 4)
         ├─→ Slack message
         └─→ Create GitHub Issue (if fail)
```

## 🎨 Principios SOLID Aplicados

1. **Single Responsibility**: Cada Page Object maneja UNA página
2. **Open/Closed**: Extender comandos sin modificar los existentes
3. **Liskov Substitution**: Page Objects intercambiables
4. **Interface Segregation**: Métodos específicos por página
5. **Dependency Inversion**: Tests dependen de abstracciones (Page Objects)

## 📈 Escalabilidad

El proyecto está diseñado para escalar fácilmente:

```
Agregar nuevo test:
└─→ cypress/e2e/integration/04-mi-nuevo-test.cy.js

Agregar nueva página:
└─→ cypress/support/page-objects/MiNuevaPagina.js

Agregar comando personalizado:
└─→ cypress/support/commands/mi-comando.js

Agregar datos de prueba:
└─→ cypress/fixtures/mi-data.json
```

## 🔍 Debugging y Observabilidad

```
Test Execution
     │
     ├─→ Logs: cy.log()
     ├─→ Screenshots: Auto on fail
     ├─→ Videos: Every test
     ├─→ Network: cy.intercept()
     └─→ DOM Snapshots: Time travel
```

¡Esta arquitectura sigue las mejores prácticas de la industria para testing E2E! 🎉