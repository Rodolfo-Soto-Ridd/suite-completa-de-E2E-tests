// ***********************************************
// E2E Test: Login y Logout Funcional
// ***********************************************

import LoginPage from '../../support/page-objects/LoginPage';
import TodoPage from '../../support/page-objects/TodoPage';
import { TestDataGenerator } from '../../support/utils/helpers';

describe('Login y Logout Funcional', () => {
  const loginPage = new LoginPage();
  const todoPage = new TodoPage();
  let testData;
  let validUser;

  before(() => {
    // Cargar datos de prueba
    cy.fixture('test-data').then((data) => {
      testData = data;
      validUser = data.validUser;
    });
  });

  beforeEach(() => {
    // Limpiar datos previos
    cy.cleanupTestData();
    
    // Crear usuario de prueba para login
    cy.request('POST', '/api/test/seed-user', {
      username: validUser.username,
      email: validUser.email,
      password: validUser.password,
    });

    // Visitar página de login
    loginPage.visit();
  });

  describe('Login exitoso', () => {
    it('Debe permitir login con credenciales válidas', () => {
      loginPage
        .login(validUser.email, validUser.password)
        .shouldRedirectToTodos();

      // Verificar que estamos en la página de todos
      cy.url().should('include', '/todos');
      
      // Verificar que podemos interactuar con la app
      todoPage.createTodo('Tarea después de login');
      todoPage.shouldHaveTodo('Tarea después de login');
    });

    it('Debe permitir login usando tecla Enter', () => {
      loginPage
        .loginWithEnter(validUser.email, validUser.password)
        .shouldRedirectToTodos();

      cy.url().should('include', '/todos');
    });

    it('Debe persistir sesión después de recargar página', () => {
      loginPage.login(validUser.email, validUser.password);
      
      cy.wait(1000);
      
      // Recargar página
      cy.reload();
      
      // Verificar que seguimos logueados
      cy.url().should('include', '/todos');
      todoPage.shouldNotShowEmptyState();
    });

    it('Debe recordar usuario en múltiples tabs', () => {
      loginPage.login(validUser.email, validUser.password);
      
      // Guardar localStorage
      cy.saveLocalStorage();
      
      // Abrir en nueva pestaña (simular)
      cy.visit('/todos');
      
      // Restaurar localStorage
      cy.restoreLocalStorage();
      
      // Verificar que seguimos logueados
      cy.url().should('include', '/todos');
    });
  });

  describe('Login fallido', () => {
    it('Debe rechazar credenciales inválidas', () => {
      loginPage
        .login('wrong@example.com', 'WrongPassword123!')
        .shouldShowErrorMessage('Email o contraseña incorrectos')
        .shouldBeOnLoginPage();
    });

    it('Debe rechazar email no registrado', () => {
      loginPage
        .login(TestDataGenerator.generateEmail(), 'SomePassword123!')
        .shouldShowErrorMessage('Usuario no encontrado');
    });

    it('Debe rechazar contraseña incorrecta', () => {
      loginPage
        .login(validUser.email, 'WrongPassword123!')
        .shouldShowErrorMessage('Email o contraseña incorrectos');
    });

    it('Debe rechazar campos vacíos', () => {
      loginPage
        .clickLogin()
        .shouldBeOnLoginPage();

      // Los campos requeridos deberían mostrar validación
      cy.get(loginPage.selectors.emailInput)
        .should('have.attr', 'required');
      cy.get(loginPage.selectors.passwordInput)
        .should('have.attr', 'required');
    });

    it('Debe rechazar email inválido', () => {
      loginPage
        .login('not-an-email', 'Password123!')
        .shouldShowErrorMessage(testData.errorMessages.invalidEmail);
    });
  });

  describe('Logout funcional', () => {
    beforeEach(() => {
      // Login antes de cada test de logout
      loginPage.login(validUser.email, validUser.password);
      cy.url().should('include', '/todos');
    });

    it('Debe permitir logout exitoso', () => {
      // Click en botón de logout
      cy.get('[data-cy=logout-button]').click();
      
      // Verificar redirección a login
      cy.url().should('include', '/login');
      
      // Verificar que no podemos acceder a /todos
      cy.visit('/todos');
      cy.url().should('include', '/login');
    });

    it('Debe limpiar datos de sesión al hacer logout', () => {
      // Crear un todo
      todoPage.createTodo('Tarea antes de logout');
      
      // Logout
      cy.get('[data-cy=logout-button]').click();
      
      // Verificar que localStorage está limpio
      cy.window().then((win) => {
        expect(win.localStorage.getItem('token')).to.be.null;
        expect(win.localStorage.getItem('user')).to.be.null;
      });
    });

    it('Debe mostrar confirmación antes de logout si hay cambios sin guardar', () => {
      // Crear un todo pero no guardarlo (si aplica)
      todoPage.typeNewTodo('Tarea sin guardar');
      
      // Intentar logout
      cy.get('[data-cy=logout-button]').click();
      
      // Debería mostrar modal de confirmación
      cy.get('[data-cy=logout-confirmation-modal]')
        .should('be.visible');
      
      // Confirmar logout
      cy.get('[data-cy=confirm-logout-button]').click();
      
      cy.url().should('include', '/login');
    });

    it('Debe redirigir a login después de logout', () => {
      cy.get('[data-cy=logout-button]').click();
      
      loginPage.shouldBeOnLoginPage();
      
      // Los campos deben estar vacíos
      loginPage
        .shouldHaveEmptyEmail()
        .shouldHaveEmptyPassword();
    });
  });

  describe('Seguridad de sesión', () => {
    it('Debe expirar sesión después de inactividad', () => {
      loginPage.login(validUser.email, validUser.password);
      
      // Simular expiración de token
      cy.window().then((win) => {
        win.localStorage.setItem('tokenExpiry', Date.now() - 1000);
      });
      
      // Intentar acceder a la app
      cy.reload();
      
      // Debería redirigir a login
      cy.url().should('include', '/login');
    });

    it('Debe invalidar token al cambiar contraseña', () => {
      loginPage.login(validUser.email, validUser.password);
      
      // Simular cambio de contraseña (API call)
      cy.request('POST', '/api/user/change-password', {
        oldPassword: validUser.password,
        newPassword: 'NewPassword123!',
      });
      
      // Intentar acceder sin re-login
      cy.visit('/todos');
      
      // Debería redirigir a login
      cy.url().should('include', '/login');
    });

    it('Debe prevenir acceso a rutas protegidas sin login', () => {
      const protectedRoutes = ['/todos', '/profile', '/settings'];
      
      protectedRoutes.forEach(route => {
        cy.visit(route);
        cy.url().should('include', '/login');
      });
    });

    it('Debe limpiar todos los tokens al hacer logout', () => {
      loginPage.login(validUser.email, validUser.password);
      
      // Verificar que hay tokens
      cy.window().then((win) => {
        expect(win.localStorage.getItem('token')).to.not.be.null;
      });
      
      // Logout
      cy.get('[data-cy=logout-button]').click();
      
      // Verificar que tokens están limpios
      cy.window().then((win) => {
        expect(win.localStorage.getItem('token')).to.be.null;
        expect(win.localStorage.getItem('refreshToken')).to.be.null;
      });
    });
  });

  describe('Navegación y UX', () => {
    it('Debe permitir navegar a registro desde login', () => {
      loginPage
        .clickRegister();

      cy.url().should('include', '/register');
    });

    it('Debe permitir navegar a recuperar contraseña', () => {
      loginPage
        .clickForgotPassword();

      cy.url().should('include', '/forgot-password');
    });

    it('Debe mostrar indicador de carga durante login', () => {
      // Interceptar para hacer la respuesta más lenta
      cy.intercept('POST', testData.apiEndpoints.login, (req) => {
        req.reply((res) => {
          res.delay = 1000;
        });
      }).as('loginRequest');

      loginPage
        .typeEmail(validUser.email)
        .typePassword(validUser.password);

      cy.get(loginPage.selectors.loginButton).click();
      
      // Verificar spinner o estado de carga
      cy.get('[data-cy=loading-spinner]').should('be.visible');
      
      cy.wait('@loginRequest');
      
      cy.get('[data-cy=loading-spinner]').should('not.exist');
    });

    it('Debe mantener campos llenos después de error', () => {
      loginPage
        .login(validUser.email, 'WrongPassword')
        .shouldShowErrorMessage('Email o contraseña incorrectos');

      // Los campos deberían mantener los valores
      cy.get(loginPage.selectors.emailInput)
        .should('have.value', validUser.email);
      cy.get(loginPage.selectors.passwordInput)
        .should('have.value', 'WrongPassword');
    });

    it('Debe tener focus en email al cargar', () => {
      cy.focused()
        .should('have.attr', 'data-cy', 'email-input');
    });

    it('Debe validar tipos de campos', () => {
      loginPage
        .verifyEmailFieldType()
        .verifyPasswordFieldType();
    });
  });

  describe('Recuperación de contraseña', () => {
    it('Debe permitir solicitar recuperación de contraseña', () => {
      loginPage.clickForgotPassword();
      
      cy.url().should('include', '/forgot-password');
      
      // Ingresar email
      cy.get('[data-cy=email-input]').type(validUser.email);
      cy.get('[data-cy=submit-button]').click();
      
      // Verificar mensaje de éxito
      cy.get('[data-cy=success-message]')
        .should('contain', 'Se ha enviado un correo de recuperación');
    });
  });

  afterEach(() => {
    // Capturar screenshot si el test falla
    cy.takeScreenshot('login-test');
  });
});