// ***********************************************
// Smoke Tests: Verificaciones básicas críticas
// ***********************************************

import TodoPage from '../../support/page-objects/TodoPage';
import LoginPage from '../../support/page-objects/LoginPage';
import RegisterPage from '../../support/page-objects/RegisterPage';

describe('Smoke Tests - Funcionalidad Crítica', () => {
  const todoPage = new TodoPage();
  const loginPage = new LoginPage();
  const registerPage = new RegisterPage();

  describe('Disponibilidad de la aplicación', () => {
    it('La página principal debe cargar correctamente', () => {
      cy.visit('/');
      cy.get('body').should('be.visible');
    });

    it('La página de login debe estar disponible', () => {
      loginPage.visit();
      cy.get(loginPage.selectors.loginForm).should('be.visible');
    });

    it('La página de registro debe estar disponible', () => {
      registerPage.visit();
      cy.get(registerPage.selectors.registerForm).should('be.visible');
    });

    it('La página de todos debe requerir autenticación', () => {
      cy.visit('/todos');
      cy.url().should('include', '/login');
    });
  });

  describe('Flujo básico de usuario', () => {
    it('Debe completar flujo: registro → login → crear todo', () => {
      const timestamp = Date.now();
      const userData = {
        username: `user${timestamp}`,
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
      };

      // Registro
      registerPage
        .visit()
        .register({
          ...userData,
          confirmPassword: userData.password,
        });

      // Verificar redirección a todos
      cy.url().should('include', '/todos');

      // Crear un todo
      todoPage.createTodo('Mi primer todo');
      todoPage.shouldHaveTodo('Mi primer todo');
    });

    it('Debe permitir login con usuario existente', () => {
      // Crear usuario
      cy.request('POST', '/api/test/seed-user', {
        email: 'smoke@test.com',
        password: 'Test123!',
      });

      // Login
      loginPage
        .visit()
        .login('smoke@test.com', 'Test123!');

      cy.url().should('include', '/todos');
    });

    it('Debe permitir crear y completar una tarea', () => {
      cy.cleanupTestData();
      cy.loginAsDefault();
      todoPage.visit();

      // Crear tarea
      todoPage.createTodo('Tarea smoke test');
      
      // Completar tarea
      todoPage.toggleTodo('Tarea smoke test');
      
      // Verificar completada
      todoPage.shouldTodoBeCompleted('Tarea smoke test');
    });
  });

  describe('Funcionalidades principales de Todo', () => {
    beforeEach(() => {
      cy.cleanupTestData();
      cy.loginAsDefault();
      todoPage.visit();
    });

    it('Debe crear una tarea', () => {
      todoPage.createTodo('Test smoke');
      todoPage.shouldHaveTodo('Test smoke');
    });

    it('Debe completar una tarea', () => {
      todoPage.createTodo('Test completar');
      todoPage.toggleTodo('Test completar');
      todoPage.shouldTodoBeCompleted('Test completar');
    });

    it('Debe eliminar una tarea', () => {
      todoPage.createTodo('Test eliminar');
      todoPage.deleteTodo('Test eliminar');
      todoPage.shouldNotHaveTodo('Test eliminar');
    });

    it('Debe filtrar tareas', () => {
      // Crear tareas mixtas
      todoPage.createTodo('Activa');
      todoPage.createTodo('Para completar');
      todoPage.toggleTodo('Para completar');

      // Filtrar activas
      todoPage.filterActive();
      todoPage.shouldHaveTodoCount(1);

      // Filtrar completadas
      todoPage.filterCompleted();
      todoPage.shouldHaveTodoCount(1);
    });
  });

  describe('Verificación de API', () => {
    it('El endpoint de login debe estar disponible', () => {
      cy.request('POST', '/api/auth/login', {
        email: 'test@example.com',
        password: 'Test123!',
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 401]);
      });
    });

    it('El endpoint de todos debe estar disponible', () => {
      cy.request({
        method: 'GET',
        url: '/api/todos',
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 401]);
      });
    });
  });

  describe('Navegación básica', () => {
    it('Debe poder navegar entre páginas principales', () => {
      const pages = ['/', '/login', '/register'];
      
      pages.forEach(page => {
        cy.visit(page);
        cy.url().should('include', page);
      });
    });

    it('Los links de navegación deben funcionar', () => {
      loginPage.visit();
      
      cy.get(loginPage.selectors.registerLink).click();
      cy.url().should('include', '/register');
      
      cy.get(registerPage.selectors.loginLink).click();
      cy.url().should('include', '/login');
    });
  });

  describe('Seguridad básica', () => {
    it('Debe requerir autenticación para rutas protegidas', () => {
      const protectedRoutes = ['/todos', '/profile', '/settings'];
      
      protectedRoutes.forEach(route => {
        cy.visit(route);
        cy.url().should('include', '/login');
      });
    });

    it('Debe limpiar sesión al hacer logout', () => {
      cy.loginAsDefault();
      cy.visit('/todos');
      
      cy.get('[data-cy=logout-button]').click();
      
      cy.url().should('include', '/login');
      
      // Intentar acceder a todos
      cy.visit('/todos');
      cy.url().should('include', '/login');
    });
  });
});