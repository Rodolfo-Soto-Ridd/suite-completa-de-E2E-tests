// ***********************************************
// Page Object: Todo List Page
// ***********************************************

/**
 * Page Object para la página principal de Todos
 * Implementa el patrón Page Object Model (POM)
 */
class TodoPage {
  // Selectores centralizados
  get selectors() {
    return {
      // Inputs
      newTodoInput: '[data-cy=new-todo-input]',
      
      // Todo Items
      todoItem: '[data-cy=todo-item]',
      todoCheckbox: '[data-cy=todo-checkbox]',
      todoLabel: '[data-cy=todo-label]',
      todoEditInput: '[data-cy=todo-edit-input]',
      deleteButton: '[data-cy=delete-button]',
      editButton: '[data-cy=edit-button]',
      
      // Filters
      filterAll: '[data-cy=filter-all]',
      filterActive: '[data-cy=filter-active]',
      filterCompleted: '[data-cy=filter-completed]',
      
      // Counters
      todoCount: '[data-cy=todo-count]',
      activeCount: '[data-cy=active-count]',
      completedCount: '[data-cy=completed-count]',
      
      // Actions
      clearCompletedButton: '[data-cy=clear-completed]',
      toggleAllCheckbox: '[data-cy=toggle-all]',
      
      // Messages
      emptyState: '[data-cy=empty-state]',
      errorMessage: '[data-cy=error-message]',
      successMessage: '[data-cy=success-message]',
    };
  }

  // Navegación
  visit() {
    cy.visit('/todos');
    return this;
  }

  // Acciones sobre el input principal
  typeNewTodo(text) {
    cy.get(this.selectors.newTodoInput).type(text);
    return this;
  }

  submitNewTodo() {
    cy.get(this.selectors.newTodoInput).type('{enter}');
    return this;
  }

  createTodo(text) {
    this.typeNewTodo(text).submitNewTodo();
    return this;
  }

  createMultipleTodos(todos) {
    todos.forEach(todo => this.createTodo(todo));
    return this;
  }

  clearInput() {
    cy.get(this.selectors.newTodoInput).clear();
    return this;
  }

  // Acciones sobre todos individuales
  getTodoByIndex(index) {
    return cy.get(this.selectors.todoItem).eq(index);
  }

  getTodoByText(text) {
    return cy.contains(this.selectors.todoItem, text);
  }

  getAllTodos() {
    return cy.get(this.selectors.todoItem);
  }

  toggleTodo(text) {
    this.getTodoByText(text)
      .find(this.selectors.todoCheckbox)
      .click();
    return this;
  }

  toggleTodoByIndex(index) {
    this.getTodoByIndex(index)
      .find(this.selectors.todoCheckbox)
      .click();
    return this;
  }

  deleteTodo(text) {
    this.getTodoByText(text)
      .find(this.selectors.deleteButton)
      .click({ force: true });
    return this;
  }

  deleteTodoByIndex(index) {
    this.getTodoByIndex(index)
      .find(this.selectors.deleteButton)
      .click({ force: true });
    return this;
  }

  editTodo(oldText, newText) {
    this.getTodoByText(oldText)
      .find(this.selectors.editButton)
      .click();
    
    cy.get(this.selectors.todoEditInput)
      .clear()
      .type(`${newText}{enter}`);
    
    return this;
  }

  // Filtros
  filterAll() {
    cy.get(this.selectors.filterAll).click();
    return this;
  }

  filterActive() {
    cy.get(this.selectors.filterActive).click();
    return this;
  }

  filterCompleted() {
    cy.get(this.selectors.filterCompleted).click();
    return this;
  }

  clearCompleted() {
    cy.get(this.selectors.clearCompletedButton).click();
    return this;
  }

  toggleAll() {
    cy.get(this.selectors.toggleAllCheckbox).click();
    return this;
  }

  // Verificaciones
  shouldHaveTodoCount(count) {
    cy.get(this.selectors.todoItem).should('have.length', count);
    return this;
  }

  shouldDisplayActiveCount(count) {
    cy.get(this.selectors.activeCount).should('contain', count);
    return this;
  }

  shouldDisplayCompletedCount(count) {
    cy.get(this.selectors.completedCount).should('contain', count);
    return this;
  }

  shouldHaveTodo(text) {
    this.getTodoByText(text).should('exist');
    return this;
  }

  shouldNotHaveTodo(text) {
    cy.contains(this.selectors.todoItem, text).should('not.exist');
    return this;
  }

  shouldTodoBeCompleted(text) {
    this.getTodoByText(text)
      .find(this.selectors.todoCheckbox)
      .should('be.checked');
    return this;
  }

  shouldTodoBeActive(text) {
    this.getTodoByText(text)
      .find(this.selectors.todoCheckbox)
      .should('not.be.checked');
    return this;
  }

  shouldShowEmptyState() {
    cy.get(this.selectors.emptyState).should('be.visible');
    return this;
  }

  shouldNotShowEmptyState() {
    cy.get(this.selectors.emptyState).should('not.exist');
    return this;
  }

  shouldShowSuccessMessage(message) {
    cy.get(this.selectors.successMessage)
      .should('be.visible')
      .and('contain', message);
    return this;
  }

  shouldShowErrorMessage(message) {
    cy.get(this.selectors.errorMessage)
      .should('be.visible')
      .and('contain', message);
    return this;
  }

  // Validaciones de estado
  verifyTodoOrder(expectedOrder) {
    cy.get(this.selectors.todoLabel).then(($labels) => {
      const actualOrder = [...$labels].map(el => el.textContent.trim());
      expect(actualOrder).to.deep.equal(expectedOrder);
    });
    return this;
  }

  verifyAllTodosCompleted() {
    cy.get(this.selectors.todoCheckbox).each(($checkbox) => {
      cy.wrap($checkbox).should('be.checked');
    });
    return this;
  }

  verifyNoTodosCompleted() {
    cy.get(this.selectors.todoCheckbox).each(($checkbox) => {
      cy.wrap($checkbox).should('not.be.checked');
    });
    return this;
  }

  // Helpers
  waitForTodosToLoad() {
    cy.wait('@getTodos');
    return this;
  }

  getTodoText(index) {
    return this.getTodoByIndex(index)
      .find(this.selectors.todoLabel)
      .invoke('text');
  }

  getVisibleTodoCount() {
    return cy.get(this.selectors.todoItem)
      .its('length');
  }

  // Drag and drop (si la app lo soporta)
  dragTodo(fromIndex, toIndex) {
    this.getTodoByIndex(fromIndex)
      .trigger('mousedown', { which: 1 })
      .trigger('mousemove', { clientY: toIndex * 50 })
      .trigger('mouseup');
    return this;
  }
}

export default TodoPage;