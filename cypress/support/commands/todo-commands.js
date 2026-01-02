// ***********************************************
// Custom Commands para Todo List App
// ***********************************************

/**
 * Comando personalizado para login
 * @example cy.login('user@example.com', 'password123')
 */
Cypress.Commands.add('login', (email, password) => {
  cy.session([email, password], () => {
    cy.visit('/login');
    cy.get('[data-cy=email-input]').type(email);
    cy.get('[data-cy=password-input]').type(password);
    cy.get('[data-cy=login-button]').click();
    cy.url().should('include', '/todos');
  });
});

/**
 * Comando para login con credenciales por defecto
 * @example cy.loginAsDefault()
 */
Cypress.Commands.add('loginAsDefault', () => {
  const email = Cypress.env('defaultEmail') || 'test@example.com';
  const password = Cypress.env('defaultPassword') || 'Test123!';
  cy.login(email, password);
});

/**
 * Comando para limpiar todos los datos de prueba
 * @example cy.cleanupTestData()
 */
Cypress.Commands.add('cleanupTestData', () => {
  cy.request('POST', '/api/test/cleanup').then((response) => {
    expect(response.status).to.eq(200);
  });
});

/**
 * Comando para crear un nuevo todo
 * @example cy.createTodo('Comprar leche')
 */
Cypress.Commands.add('createTodo', (todoText) => {
  cy.get('[data-cy=new-todo-input]').type(`${todoText}{enter}`);
  cy.contains('[data-cy=todo-item]', todoText).should('be.visible');
});

/**
 * Comando para crear múltiples todos
 * @example cy.createMultipleTodos(['Todo 1', 'Todo 2', 'Todo 3'])
 */
Cypress.Commands.add('createMultipleTodos', (todos) => {
  todos.forEach(todo => {
    cy.createTodo(todo);
  });
});

/**
 * Comando para obtener un todo por su texto
 * @example cy.getTodoByText('Comprar leche')
 */
Cypress.Commands.add('getTodoByText', (text) => {
  return cy.contains('[data-cy=todo-item]', text);
});

/**
 * Comando para verificar el conteo de todos
 * @example cy.checkTodoCount(5)
 */
Cypress.Commands.add('checkTodoCount', (count) => {
  cy.get('[data-cy=todo-item]').should('have.length', count);
});

/**
 * Comando para completar un todo
 * @example cy.completeTodo('Comprar leche')
 */
Cypress.Commands.add('completeTodo', (todoText) => {
  cy.getTodoByText(todoText)
    .find('[data-cy=todo-checkbox]')
    .check();
});

/**
 * Comando para eliminar un todo
 * @example cy.deleteTodo('Comprar leche')
 */
Cypress.Commands.add('deleteTodo', (todoText) => {
  cy.getTodoByText(todoText)
    .find('[data-cy=delete-button]')
    .click();
});

/**
 * Comando para seedear datos de prueba
 * @example cy.seedTodos([{title: 'Todo 1', completed: false}])
 */
Cypress.Commands.add('seedTodos', (todos) => {
  cy.request('POST', '/api/test/seed', { todos }).then((response) => {
    expect(response.status).to.eq(201);
  });
});

/**
 * Comando para verificar estado de un todo
 * @example cy.verifyTodoCompleted('Comprar leche', true)
 */
Cypress.Commands.add('verifyTodoCompleted', (todoText, shouldBeCompleted) => {
  cy.getTodoByText(todoText)
    .find('[data-cy=todo-checkbox]')
    .should(shouldBeCompleted ? 'be.checked' : 'not.be.checked');
});

/**
 * Comando para esperar a que la API responda
 * @example cy.waitForApiResponse('GET', '/api/todos')
 */
Cypress.Commands.add('waitForApiResponse', (method, url) => {
  cy.intercept(method, url).as('apiCall');
  cy.wait('@apiCall');
});

/**
 * Comando para tomar screenshot con nombre personalizado
 * @example cy.takeScreenshot('login-success')
 */
Cypress.Commands.add('takeScreenshot', (name) => {
  const timestamp = new Date().getTime();
  cy.screenshot(`${name}-${timestamp}`);
});

/**
 * Comando para verificar accesibilidad básica
 * @example cy.checkA11y()
 */
Cypress.Commands.add('checkA11y', () => {
  cy.get('button, a, input, select, textarea').each(($el) => {
    cy.wrap($el).should('be.visible');
  });
});

// Comando para manejar localStorage
Cypress.Commands.add('saveLocalStorage', () => {
  Object.keys(localStorage).forEach(key => {
    Cypress.env(key, localStorage.getItem(key));
  });
});

Cypress.Commands.add('restoreLocalStorage', () => {
  Object.keys(Cypress.env()).forEach(key => {
    if (key !== 'defaultEmail' && key !== 'defaultPassword') {
      localStorage.setItem(key, Cypress.env(key));
    }
  });
});

// Override del comando type para mejorar estabilidad
Cypress.Commands.overwrite('type', (originalFn, element, text, options) => {
  return originalFn(element, text, { delay: 50, ...options });
});