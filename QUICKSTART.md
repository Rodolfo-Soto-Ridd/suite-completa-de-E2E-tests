# 🚀 Guía de Inicio Rápido - Cypress E2E Suite

Esta guía te ayudará a ejecutar los tests en menos de 5 minutos.

## ⚡ Inicio Rápido (5 minutos)

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Iniciar el Servidor

```bash
npm run dev
```

El servidor estará disponible en: http://localhost:3000

### 3. Ejecutar Tests

#### Opción A: Modo Interactivo (Recomendado para desarrollo)

En otra terminal:

```bash
npm run cypress:open
```

Luego:
1. Click en "E2E Testing"
2. Seleccionar un navegador (Chrome recomendado)
3. Click en cualquier archivo `.cy.js` para ejecutarlo

#### Opción B: Modo Headless (Recomendado para CI)

```bash
npm run test:e2e
```

## 📝 Primeros Pasos

### Ejecutar un Test Específico

```bash
# Solo smoke tests (más rápidos)
npm run test:e2e:smoke

# Un archivo específico
npx cypress run --spec "cypress/e2e/integration/03-todo-complete-flow.cy.js"
```

### Ver la Aplicación

Abre tu navegador en:
- **Home**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Register**: http://localhost:3000/register
- **Todos**: http://localhost:3000/todos (requiere login)

Credenciales de prueba:
- Email: `test@example.com`
- Password: `Test123!`

## 🎯 Flujos de Test Disponibles

### 1. Smoke Tests (`cypress/e2e/smoke/`)
Tests críticos rápidos (~2 minutos):
- Disponibilidad de páginas
- Flujo básico de registro
- Login funcional
- CRUD básico de todos

### 2. Integration Tests (`cypress/e2e/integration/`)
Tests completos de flujos (~10 minutos):
- **01-register.cy.js**: Registro de usuario completo
- **02-login-logout.cy.js**: Login y logout funcional
- **03-todo-complete-flow.cy.js**: Flujo completo de TODO list

## 🛠️ Comandos Útiles

```bash
# Ejecutar todos los tests
npm run test:e2e

# Solo smoke tests
npm run test:e2e:smoke

# Con navegador visible
npm run test:e2e:headed

# En Chrome específicamente
npm run test:e2e:chrome

# Ejecutar y servidor juntos
npm run test:ci

# Abrir Cypress UI
npm run cypress:open
```

## 📖 Estructura de un Test

```javascript
import TodoPage from '../../support/page-objects/TodoPage';

describe('Mi Test Suite', () => {
  const todoPage = new TodoPage();

  beforeEach(() => {
    // Setup: ejecuta antes de cada test
    cy.cleanupTestData();
    cy.loginAsDefault();
    todoPage.visit();
  });

  it('Debe crear una nueva tarea', () => {
    // Arrange: preparar datos
    const todoTitle = 'Mi nueva tarea';
    
    // Act: ejecutar acción
    todoPage.createTodo(todoTitle);
    
    // Assert: verificar resultado
    todoPage.shouldHaveTodo(todoTitle);
  });
});
```

## 🎨 Escribir tu Primer Test

1. Crear archivo en `cypress/e2e/integration/mi-test.cy.js`

```javascript
import TodoPage from '../../support/page-objects/TodoPage';

describe('Mi Primer Test', () => {
  const todoPage = new TodoPage();

  it('Debe crear 3 tareas', () => {
    cy.cleanupTestData();
    cy.loginAsDefault();
    todoPage.visit();

    // Crear 3 tareas
    todoPage.createTodo('Tarea 1');
    todoPage.createTodo('Tarea 2');
    todoPage.createTodo('Tarea 3');

    // Verificar que se crearon
    todoPage.shouldHaveTodoCount(3);
  });
});
```

2. Ejecutar:

```bash
npx cypress run --spec "cypress/e2e/integration/mi-test.cy.js"
```

## 🔍 Debugging

### Ver lo que está pasando

```javascript
// Agregar logs
cy.log('Estado actual:', estado);

// Pausar ejecución
cy.pause();

// Ver elemento en consola
cy.get('[data-cy=todo]').then(console.log);
```

### Modo Debug Visual

```bash
# Ejecutar con navegador visible
npm run test:e2e:headed

# O usar Cypress UI
npm run cypress:open
```

## 🐛 Solución de Problemas Comunes

### El servidor no inicia

```bash
# Verificar que el puerto 3000 está libre
lsof -ti:3000 | xargs kill -9

# Reiniciar servidor
npm run dev
```

### Tests fallan aleatoriamente

```bash
# Limpiar caché de Cypress
npx cypress cache clear
npm install
```

### No se generan videos

Verificar en `cypress.config.js`:
```javascript
video: true,
```

## 📚 Recursos para Aprender Más

### Page Objects
```javascript
// Ubicación: cypress/support/page-objects/
- TodoPage.js    // Página principal de todos
- LoginPage.js   // Página de login
- RegisterPage.js // Página de registro
```

### Custom Commands
```javascript
// Ubicación: cypress/support/commands/todo-commands.js
cy.login('email', 'password')
cy.createTodo('título')
cy.cleanupTestData()
```

### Fixtures (Datos de Prueba)
```javascript
// Ubicación: cypress/fixtures/test-data.json
cy.fixture('test-data').then(data => {
  // Usar datos de prueba
});
```

## 🎯 Próximos Pasos

1. ✅ Ejecutar todos los smoke tests
2. ✅ Explorar los Page Objects existentes
3. ✅ Crear tu primer test personalizado
4. ✅ Agregar custom commands para tu app
5. ✅ Configurar CI/CD con GitHub Actions

## 💡 Tips Pro

### 1. Usar el Test Runner Interactivo

```bash
npm run cypress:open
```
- Ver tests en tiempo real
- Time travel entre comandos
- Inspeccionar DOM fácilmente

### 2. Selector Playground

En Cypress UI:
1. Click en el ícono de "target"
2. Click en elementos de la página
3. Copia el selector automáticamente

### 3. Comandos Encadenados

```javascript
todoPage
  .visit()
  .createTodo('Tarea 1')
  .toggleTodo('Tarea 1')
  .shouldTodoBeCompleted('Tarea 1');
```

### 4. Usar Fixtures para Datos

```javascript
cy.fixture('test-data').then(data => {
  todoPage.createMultipleTodos(data.todos);
});
```

## 🤔 ¿Necesitas Ayuda?

- 📖 Lee el [README completo](./README.md)
- 💬 Revisa los [ejemplos en los tests](./cypress/e2e/)
- 🔍 Consulta la [documentación de Cypress](https://docs.cypress.io)

## 🎉 ¡Listo!

Ya puedes empezar a escribir y ejecutar tests E2E. 

**Comando más útil para empezar:**
```bash
npm run cypress:open
```

¡Feliz testing! 🚀