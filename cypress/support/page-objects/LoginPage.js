// ***********************************************
// Page Object: Login Page
// ***********************************************

/**
 * Page Object para la página de Login
 */
class LoginPage {
  // Selectores centralizados
  get selectors() {
    return {
      // Inputs
      emailInput: '[data-cy=email-input]',
      passwordInput: '[data-cy=password-input]',
      
      // Buttons
      loginButton: '[data-cy=login-button]',
      forgotPasswordLink: '[data-cy=forgot-password-link]',
      registerLink: '[data-cy=register-link]',
      
      // Messages
      errorMessage: '[data-cy=error-message]',
      successMessage: '[data-cy=success-message]',
      
      // Form
      loginForm: '[data-cy=login-form]',
      
      // Social login (opcional)
      googleLoginButton: '[data-cy=google-login]',
      githubLoginButton: '[data-cy=github-login]',
    };
  }

  // Navegación
  visit() {
    cy.visit('/login');
    return this;
  }

  // Acciones de formulario
  typeEmail(email) {
    cy.get(this.selectors.emailInput).type(email);
    return this;
  }

  typePassword(password) {
    cy.get(this.selectors.passwordInput).type(password);
    return this;
  }

  clickLogin() {
    cy.get(this.selectors.loginButton).click();
    return this;
  }

  submitForm() {
    cy.get(this.selectors.loginForm).submit();
    return this;
  }

  // Flujo completo de login
  login(email, password) {
    this.typeEmail(email)
      .typePassword(password)
      .clickLogin();
    return this;
  }

  loginWithEnter(email, password) {
    this.typeEmail(email)
      .typePassword(password);
    cy.get(this.selectors.passwordInput).type('{enter}');
    return this;
  }

  // Navegación
  clickForgotPassword() {
    cy.get(this.selectors.forgotPasswordLink).click();
    return this;
  }

  clickRegister() {
    cy.get(this.selectors.registerLink).click();
    return this;
  }

  // Social login
  loginWithGoogle() {
    cy.get(this.selectors.googleLoginButton).click();
    return this;
  }

  loginWithGithub() {
    cy.get(this.selectors.githubLoginButton).click();
    return this;
  }

  // Verificaciones
  shouldBeOnLoginPage() {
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

  shouldHaveEmptyEmail() {
    cy.get(this.selectors.emailInput).should('have.value', '');
    return this;
  }

  shouldHaveEmptyPassword() {
    cy.get(this.selectors.passwordInput).should('have.value', '');
    return this;
  }

  shouldDisableLoginButton() {
    cy.get(this.selectors.loginButton).should('be.disabled');
    return this;
  }

  shouldEnableLoginButton() {
    cy.get(this.selectors.loginButton).should('not.be.disabled');
    return this;
  }

  // Validaciones de campos
  verifyEmailFieldType() {
    cy.get(this.selectors.emailInput)
      .should('have.attr', 'type', 'email');
    return this;
  }

  verifyPasswordFieldType() {
    cy.get(this.selectors.passwordInput)
      .should('have.attr', 'type', 'password');
    return this;
  }

  verifyRequiredFields() {
    cy.get(this.selectors.emailInput)
      .should('have.attr', 'required');
    cy.get(this.selectors.passwordInput)
      .should('have.attr', 'required');
    return this;
  }

  // Limpiar campos
  clearEmail() {
    cy.get(this.selectors.emailInput).clear();
    return this;
  }

  clearPassword() {
    cy.get(this.selectors.passwordInput).clear();
    return this;
  }

  clearForm() {
    this.clearEmail().clearPassword();
    return this;
  }
}

export default LoginPage;