// ***********************************************
// E2E Test: Registro de Usuario Completo
// ***********************************************

import RegisterPage from '../../support/page-objects/RegisterPage';
import TodoPage from '../../support/page-objects/TodoPage';
import { TestDataGenerator } from '../../support/utils/helpers';

describe('Registro de Usuario Completo', () => {
  const registerPage = new RegisterPage();
  const todoPage = new TodoPage();
  let testData;

  beforeEach(() => {
    // Cargar datos de prueba
    cy.fixture('test-data').then((data) => {
      testData = data;
    });

    // Limpiar datos previos
    cy.cleanupTestData();
    
    // Visitar página de registro
    registerPage.visit();
  });

  describe('Registro exitoso', () => {
    it('Debe permitir registro con datos válidos', () => {
      const userData = {
        username: TestDataGenerator.generateUsername(),
        email: TestDataGenerator.generateEmail(),
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage
        .register(userData)
        .shouldRedirectToTodos();

      // Verificar que el usuario está logueado
      cy.url().should('include', '/todos');
      
      // Verificar que puede crear un todo
      todoPage
        .createTodo('Mi primera tarea')
        .shouldHaveTodo('Mi primera tarea');
    });

    it('Debe permitir registro y suscripción a newsletter', () => {
      const userData = {
        username: TestDataGenerator.generateUsername(),
        email: TestDataGenerator.generateEmail(),
        password: 'Test123!',
        confirmPassword: 'Test123!',
        newsletter: true,
      };

      registerPage
        .register(userData)
        .shouldRedirectToTodos();

      cy.url().should('include', '/todos');
    });

    it('Debe validar campos requeridos', () => {
      registerPage
        .verifyRequiredFields()
        .clickRegister()
        .shouldBeOnRegisterPage();
    });
  });

  describe('Validaciones de formulario', () => {
    it('Debe rechazar email inválido', () => {
      const userData = {
        username: TestDataGenerator.generateUsername(),
        email: 'email-invalido',
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage
        .register(userData)
        .shouldShowErrorMessage(testData.errorMessages.invalidEmail);
    });

    it('Debe rechazar contraseña débil', () => {
      const userData = {
        username: TestDataGenerator.generateUsername(),
        email: TestDataGenerator.generateEmail(),
        password: '123',
        confirmPassword: '123',
      };

      registerPage
        .register(userData)
        .shouldShowErrorMessage(testData.errorMessages.weakPassword);
    });

    it('Debe validar que las contraseñas coincidan', () => {
      registerPage
        .typeUsername(TestDataGenerator.generateUsername())
        .typeEmail(TestDataGenerator.generateEmail())
        .typePassword('Test123!')
        .typeConfirmPassword('Test456!')
        .acceptTerms()
        .clickRegister()
        .shouldShowErrorMessage('Las contraseñas no coinciden');
    });

    it('Debe validar longitud mínima del nombre de usuario', () => {
      const userData = {
        username: 'ab',
        email: TestDataGenerator.generateEmail(),
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage
        .register(userData)
        .shouldShowErrorMessage('El nombre de usuario debe tener al menos 3 caracteres');
    });

    it('Debe mostrar indicador de fortaleza de contraseña', () => {
      registerPage
        .typeUsername(TestDataGenerator.generateUsername())
        .typeEmail(TestDataGenerator.generateEmail())
        .typePassword('Test123!')
        .shouldShowPasswordStrength('Fuerte');
    });
  });

  describe('Navegación', () => {
    it('Debe permitir navegar a login desde registro', () => {
      registerPage
        .clickLogin()
        .shouldRedirectToLogin();

      cy.url().should('include', '/login');
    });

    it('Debe mantener datos ingresados al navegar', () => {
      const username = TestDataGenerator.generateUsername();
      const email = TestDataGenerator.generateEmail();

      registerPage
        .typeUsername(username)
        .typeEmail(email);

      // Los datos deberían persistir
      cy.get(registerPage.selectors.usernameInput)
        .should('have.value', username);
      cy.get(registerPage.selectors.emailInput)
        .should('have.value', email);
    });
  });

  describe('Casos extremos', () => {
    it('Debe manejar caracteres especiales en username', () => {
      const userData = {
        username: 'user_test-123',
        email: TestDataGenerator.generateEmail(),
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage
        .register(userData)
        .shouldRedirectToTodos();
    });

    it('Debe rechazar email duplicado', () => {
      const email = TestDataGenerator.generateEmail();
      
      // Primer registro
      const userData1 = {
        username: TestDataGenerator.generateUsername(),
        email: email,
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage.register(userData1);
      cy.wait(1000);

      // Intentar registro con mismo email
      registerPage.visit();
      
      const userData2 = {
        username: TestDataGenerator.generateUsername(),
        email: email,
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage
        .register(userData2)
        .shouldShowErrorMessage('Este email ya está registrado');
    });

    it('Debe limpiar formulario después de error', () => {
      registerPage
        .typeUsername('test')
        .typeEmail('invalid')
        .typePassword('123')
        .acceptTerms()
        .clickRegister()
        .shouldShowErrorMessage(testData.errorMessages.invalidEmail)
        .clearForm();

      cy.get(registerPage.selectors.usernameInput).should('have.value', '');
      cy.get(registerPage.selectors.emailInput).should('have.value', '');
    });
  });

  describe('Accesibilidad y UX', () => {
    it('Debe permitir registro usando tecla Enter', () => {
      const userData = {
        username: TestDataGenerator.generateUsername(),
        email: TestDataGenerator.generateEmail(),
        password: 'Test123!',
      };

      registerPage
        .typeUsername(userData.username)
        .typeEmail(userData.email)
        .typePassword(userData.password)
        .typeConfirmPassword(userData.password)
        .acceptTerms();

      cy.get(registerPage.selectors.confirmPasswordInput).type('{enter}');

      cy.url().should('include', '/todos');
    });

    it('Debe deshabilitar botón durante el proceso de registro', () => {
      const userData = {
        username: TestDataGenerator.generateUsername(),
        email: TestDataGenerator.generateEmail(),
        password: 'Test123!',
        confirmPassword: 'Test123!',
      };

      registerPage
        .typeUsername(userData.username)
        .typeEmail(userData.email)
        .typePassword(userData.password)
        .typeConfirmPassword(userData.confirmPassword)
        .acceptTerms();

      // Interceptar la llamada para hacerla más lenta
      cy.intercept('POST', testData.apiEndpoints.register, (req) => {
        req.reply((res) => {
          res.delay = 1000;
        });
      });

      cy.get(registerPage.selectors.registerButton).click();
      
      // El botón debería estar deshabilitado durante la petición
      cy.get(registerPage.selectors.registerButton)
        .should('be.disabled');
    });

    it('Debe tener focus en el primer campo al cargar', () => {
      cy.focused()
        .should('have.attr', 'data-cy', 'username-input');
    });
  });

  afterEach(() => {
    // Capturar screenshot si el test falla
    cy.takeScreenshot('register-test');
  });
});