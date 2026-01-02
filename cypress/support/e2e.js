// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands
import './commands/todo-commands';

// Import utilities
import './utils/helpers';

// Import cypress-file-upload (si está instalado)
// import 'cypress-file-upload';

// Configuración global antes de cada test
beforeEach(() => {
  // Limpiar cookies y localStorage antes de cada test
  cy.clearCookies();
  cy.clearLocalStorage();
  
  // Interceptar llamadas API para mejor control
  cy.intercept('GET', '/api/todos*').as('getTodos');
  cy.intercept('POST', '/api/todos').as('createTodo');
  cy.intercept('PUT', '/api/todos/*').as('updateTodo');
  cy.intercept('DELETE', '/api/todos/*').as('deleteTodo');
});

// Manejo global de excepciones no capturadas
Cypress.on('uncaught:exception', (err, runnable) => {
  // Evitar que Cypress falle en ciertos errores conocidos
  if (err.message.includes('ResizeObserver')) {
    return false;
  }
  
  // Permitir que otros errores fallen el test
  return true;
});

// Configuración de viewport para tests responsive (opcional)
const sizes = {
  mobile: [375, 667],
  tablet: [768, 1024],
  desktop: [1280, 720],
};

Cypress.Commands.add('setViewport', (device) => {
  if (sizes[device]) {
    cy.viewport(sizes[device][0], sizes[device][1]);
  }
});

// Logging mejorado para debugging
Cypress.on('log:added', (options) => {
  if (options.instrument === 'command') {
    cy.task('log', `Command: ${options.name}`);
  }
});

// Configuración de timeouts personalizados
Cypress.config('defaultCommandTimeout', 10000);
Cypress.config('pageLoadTimeout', 30000);

// Helper para debugging
Cypress.Commands.add('debug', () => {
  cy.pause();
  debugger; // eslint-disable-line no-debugger
});

// Configurar reportes (si se usa un plugin de reportes)
// after(() => {
//   cy.task('log', 'Test suite completed');
// });