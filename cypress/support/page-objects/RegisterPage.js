// ***********************************************
// Page Object: Register Page
// ***********************************************

/**
 * Page Object para la página de Registro
 */
class RegisterPage {
  // Selectores centralizados
  get selectors() {
    return {
      // Inputs
      usernameInput: '[data-cy=username-input]',
      emailInput: '[data-cy=email-input]',
      passwordInput: '[data-cy=password-input]',
      confirmPasswordInput: '[data-cy=confirm-password-input]',
      
      // Checkboxes
      termsCheckbox: '[data-cy=terms-checkbox]',
      newsletterCheckbox: '[data-cy=newsletter-checkbox]',
      
      // Buttons
      registerButton: '[data-cy=register-button]',
      loginLink: '[data-cy=login-link]',
      
      // Messages
      errorMessage: '[data-cy=error-message]',
      successMessage: '[data-cy=success-message]',
      validationMessage: '[data-cy=validation-message]',
      
      // Form
      registerForm: '[data-cy=register-form]',
      
      // Password strength indicator
      passwordStrength: '[data-cy=password-strength]',
    };
  }

  // Navegación
  visit() {
    cy.visit('/register');
    return this;
  }

  // Acciones de formulario
  typeUsername(username) {
    cy.get(this.selectors.usernameInput).type(username);
    return this;
  }

  typeEmail(email) {
    cy.get(this.selectors.emailInput).type(email);
    return this;
  }

  typePassword(password) {
    cy.get(this.selectors.passwordInput).type(password);
    return this;
  }

  typeConfirmPassword(password) {
    cy.get(this.selectors.confirmPasswordInput).type(password);
    return this;
  }

  acceptTerms() {
    cy.get(this.selectors.termsCheckbox).check();
    return this;
  }

  subscribeNewsletter() {
    cy.get(this.selectors.newsletterCheckbox).check();
    return this;
  }

  clickRegister() {
    cy.get(this.selectors.registerButton).click();
    return this;
  }

  clickLogin() {
    cy.get(this.selectors.loginLink).click();
    return this;
  }

  // Flujo completo de registro
  register(userData) {
    const {
      username,
      email,
      password,
      confirmPassword,
      acceptTerms = true,
      newsletter = false
    } = userData;

    this.typeUsername(username)
      .typeEmail(email)
      .typePassword(password)
      .typeConfirmPassword(confirmPassword || password);

    if (acceptTerms) {
      this.acceptTerms();
    }

    if (newsletter) {
      this.subscribeNewsletter();
    }

    this.clickRegister();
    return this;
  }

  // Registro rápido con datos por defecto
  quickRegister() {
    const timestamp = Date.now();
    return this.register({
      username: `testuser${timestamp}`,
      email: `test${timestamp}@example.com`,
      password: 'Test123!',
      confirmPassword: 'Test123!',
      acceptTerms: true,
      newsletter: false,
    });
  }

  // Verificaciones
  shouldBeOnRegisterPage() {
    cy.url().should('include', '/register');
    return this;
  }

  shouldRedirectToLogin() {
    cy.url().should('include', '/login');
    return this;
  }

  shouldRedirectToTodos() {
    cy.url().should('include', '/todos');
    return this;
  }

  shouldShowErrorMessage(message) {
    cy.get(this.selectors.errorMessage)
      .should('be.visible')
      .and('contain', message);
    return this;
  }

  shouldShowSuccessMessage(message) {
    cy.get(this.selectors.successMessage)
      .should('be.visible')
      .and('contain', message);
    return this;
  }

  shouldShowValidationMessage(field, message) {
    cy.get(`${this.selectors[field]} + ${this.selectors.validationMessage}`)
      .should('be.visible')
      .and('contain', message);
    return this;
  }

  shouldDisableRegisterButton() {
    cy.get(this.selectors.registerButton).should('be.disabled');
    return this;
  }

  shouldEnableRegisterButton() {
    cy.get(this.selectors.registerButton).should('not.be.disabled');
    return this;
  }

  // Validaciones de fortaleza de contraseña
  shouldShowPasswordStrength(strength) {
    cy.get(this.selectors.passwordStrength)
      .should('be.visible')
      .and('contain', strength);
    return this;
  }

  // Verificaciones de campos
  verifyRequiredFields() {
    const requiredFields = [
      this.selectors.usernameInput,
      this.selectors.emailInput,
      this.selectors.passwordInput,
      this.selectors.confirmPasswordInput,
    ];

    requiredFields.forEach(field => {
      cy.get(field).should('have.attr', 'required');
    });

    return this;
  }

  verifyPasswordsMatch() {
    cy.get(this.selectors.passwordInput).invoke('val').then(password => {
      cy.get(this.selectors.confirmPasswordInput)
        .invoke('val')
        .should('equal', password);
    });
    return this;
  }

  // Limpiar campos
  clearUsername() {
    cy.get(this.selectors.usernameInput).clear();
    return this;
  }

  clearEmail() {
    cy.get(this.selectors.emailInput).clear();
    return this;
  }

  clearPassword() {
    cy.get(this.selectors.passwordInput).clear();
    return this;
  }

  clearConfirmPassword() {
    cy.get(this.selectors.confirmPasswordInput).clear();
    return this;
  }

  clearForm() {
    this.clearUsername()
      .clearEmail()
      .clearPassword()
      .clearConfirmPassword();
    return this;
  }
}

export default RegisterPage;