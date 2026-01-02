// ***********************************************
// E2E Test: Todo List - Flujo Completo
// ***********************************************

import TodoPage from '../../support/page-objects/TodoPage';
import { TestDataGenerator } from '../../support/utils/helpers';

describe('Todo List - Flujo Completo', () => {
  const todoPage = new TodoPage();
  let testData;

  before(() => {
    // Cargar datos de prueba
    cy.fixture('test-data').then((data) => {
      testData = data;
    });
  });

  beforeEach(() => {
    // Login y limpiar datos
    cy.cleanupTestData();
    cy.loginAsDefault();
    
    // Visitar página de todos
    todoPage.visit();
  });

  describe('Crear tareas', () => {
    it('Debe permitir crear una nueva tarea', () => {
      const todoTitle = TestDataGenerator.generateTodoTitle();
      
      todoPage
        .createTodo(todoTitle)
        .shouldHaveTodo(todoTitle)
        .shouldTodoBeActive(todoTitle);
      
      // Verificar que el contador se actualiza
      todoPage.shouldDisplayActiveCount(1);
    });

    it('Debe permitir crear múltiples tareas', () => {
      const todos = testData.testScenarios.bulkTodos.slice(0, 5);
      
      todoPage.createMultipleTodos(todos);
      
      // Verificar que todas las tareas se crearon
      todos.forEach(todo => {
        todoPage.shouldHaveTodo(todo);
      });
      
      todoPage.shouldHaveTodoCount(5);
    });

    it('Debe limpiar el input después de crear una tarea', () => {
      todoPage.createTodo('Nueva tarea');
      
      cy.get(todoPage.selectors.newTodoInput)
        .should('have.value', '');
    });

    it('Debe agregar nueva tarea al inicio de la lista', () => {
      todoPage
        .createTodo('Primera tarea')
        .createTodo('Segunda tarea')
        .createTodo('Tercera tarea');
      
      // La última tarea debería estar al inicio
      todoPage.getTodoByIndex(0)
        .should('contain', 'Tercera tarea');
    });

    it('Debe rechazar tareas con título vacío', () => {
      cy.get(todoPage.selectors.newTodoInput).type('{enter}');
      
      // No debería crear ninguna tarea
      todoPage.shouldHaveTodoCount(0);
    });

    it('Debe rechazar tareas con solo espacios en blanco', () => {
      cy.get(todoPage.selectors.newTodoInput)
        .type('     {enter}');
      
      todoPage.shouldHaveTodoCount(0);
    });

    it('Debe manejar caracteres especiales en título', () => {
      const specialTodos = testData.testScenarios.specialCharacters;
      
      specialTodos.forEach(todo => {
        todoPage.createTodo(todo);
        todoPage.shouldHaveTodo(todo);
      });
    });

    it('Debe validar longitud máxima de título', () => {
      const longTitle = 'A'.repeat(300);
      
      todoPage.createTodo(longTitle);
      
      // Debería mostrar mensaje de error o truncar
      cy.get(todoPage.selectors.errorMessage)
        .should('be.visible');
    });
  });

  describe('Marcar tareas como completadas', () => {
    beforeEach(() => {
      // Crear tareas de prueba
      cy.seedTodos(testData.testScenarios.filterScenarios);
      todoPage.visit();
    });

    it('Debe permitir marcar una tarea como completada', () => {
      const todoTitle = 'Active todo 1';
      
      todoPage
        .toggleTodo(todoTitle)
        .shouldTodoBeCompleted(todoTitle);
      
      // Verificar que el contador se actualiza
      todoPage.shouldDisplayCompletedCount(3);
      todoPage.shouldDisplayActiveCount(2);
    });

    it('Debe permitir desmarcar una tarea completada', () => {
      const todoTitle = 'Completed todo 1';
      
      todoPage
        .toggleTodo(todoTitle)
        .shouldTodoBeActive(todoTitle);
      
      // Verificar contadores
      todoPage.shouldDisplayCompletedCount(1);
      todoPage.shouldDisplayActiveCount(4);
    });

    it('Debe permitir marcar todas las tareas como completadas', () => {
      todoPage
        .toggleAll()
        .verifyAllTodosCompleted();
      
      todoPage.shouldDisplayCompletedCount(5);
      todoPage.shouldDisplayActiveCount(0);
    });

    it('Debe permitir desmarcar todas las tareas', () => {
      // Primero marcar todas
      todoPage.toggleAll();
      
      // Luego desmarcar todas
      todoPage
        .toggleAll()
        .verifyNoTodosCompleted();
      
      todoPage.shouldDisplayActiveCount(5);
      todoPage.shouldDisplayCompletedCount(0);
    });

    it('Debe mostrar tachado en tareas completadas', () => {
      const todoTitle = 'Active todo 1';
      
      todoPage.toggleTodo(todoTitle);
      
      todoPage.getTodoByText(todoTitle)
        .should('have.class', 'completed');
    });

    it('Debe persistir estado de completado después de recargar', () => {
      const todoTitle = 'Active todo 1';
      
      todoPage.toggleTodo(todoTitle);
      
      cy.reload();
      
      todoPage.shouldTodoBeCompleted(todoTitle);
    });
  });

  describe('Filtrar por estado', () => {
    beforeEach(() => {
      // Crear tareas con diferentes estados
      cy.seedTodos(testData.testScenarios.filterScenarios);
      todoPage.visit();
    });

    it('Debe mostrar todas las tareas por defecto', () => {
      todoPage.shouldHaveTodoCount(5);
    });

    it('Debe filtrar y mostrar solo tareas activas', () => {
      todoPage.filterActive();
      
      // Debería mostrar 3 tareas activas
      todoPage.shouldHaveTodoCount(3);
      
      // Verificar que solo se muestran activas
      todoPage.getAllTodos().each(($todo) => {
        cy.wrap($todo)
          .find(todoPage.selectors.todoCheckbox)
          .should('not.be.checked');
      });
    });

    it('Debe filtrar y mostrar solo tareas completadas', () => {
      todoPage.filterCompleted();
      
      // Debería mostrar 2 tareas completadas
      todoPage.shouldHaveTodoCount(2);
      
      // Verificar que todas están completadas
      todoPage.getAllTodos().each(($todo) => {
        cy.wrap($todo)
          .find(todoPage.selectors.todoCheckbox)
          .should('be.checked');
      });
    });

    it('Debe volver a mostrar todas después de filtrar', () => {
      todoPage
        .filterActive()
        .shouldHaveTodoCount(3)
        .filterAll()
        .shouldHaveTodoCount(5);
    });

    it('Debe mantener filtro después de completar una tarea', () => {
      todoPage.filterActive();
      
      const activeTodoCount = 3;
      todoPage.shouldHaveTodoCount(activeTodoCount);
      
      // Completar una tarea activa
      todoPage.toggleTodoByIndex(0);
      
      // Debería mostrar una tarea menos
      todoPage.shouldHaveTodoCount(activeTodoCount - 1);
    });

    it('Debe actualizar URL al cambiar filtro', () => {
      todoPage.filterActive();
      cy.url().should('include', '#/active');
      
      todoPage.filterCompleted();
      cy.url().should('include', '#/completed');
      
      todoPage.filterAll();
      cy.url().should('include', '#/');
    });

    it('Debe respetar filtro desde URL', () => {
      cy.visit('/todos#/active');
      
      // Solo debería mostrar tareas activas
      todoPage.shouldHaveTodoCount(3);
    });
  });

  describe('Eliminar tareas', () => {
    beforeEach(() => {
      // Crear tareas de prueba
      const todos = ['Tarea 1', 'Tarea 2', 'Tarea 3'];
      todos.forEach(todo => todoPage.createTodo(todo));
    });

    it('Debe permitir eliminar una tarea', () => {
      const todoTitle = 'Tarea 1';
      
      todoPage
        .deleteTodo(todoTitle)
        .shouldNotHaveTodo(todoTitle);
      
      // Verificar que el contador se actualiza
      todoPage.shouldHaveTodoCount(2);
    });

    it('Debe permitir eliminar múltiples tareas', () => {
      todoPage
        .deleteTodo('Tarea 1')
        .deleteTodo('Tarea 2')
        .shouldHaveTodoCount(1)
        .shouldHaveTodo('Tarea 3');
    });

    it('Debe mostrar estado vacío al eliminar todas las tareas', () => {
      todoPage
        .deleteTodo('Tarea 1')
        .deleteTodo('Tarea 2')
        .deleteTodo('Tarea 3')
        .shouldShowEmptyState();
    });

    it('Debe permitir eliminar solo tareas completadas', () => {
      // Completar algunas tareas
      todoPage
        .toggleTodo('Tarea 1')
        .toggleTodo('Tarea 2');
      
      // Limpiar completadas
      todoPage.clearCompleted();
      
      // Solo debería quedar Tarea 3
      todoPage
        .shouldHaveTodoCount(1)
        .shouldHaveTodo('Tarea 3')
        .shouldNotHaveTodo('Tarea 1')
        .shouldNotHaveTodo('Tarea 2');
    });

    it('Debe ocultar botón "Clear completed" si no hay completadas', () => {
      // Todas las tareas están activas
      cy.get(todoPage.selectors.clearCompletedButton)
        .should('not.be.visible');
    });

    it('Debe mostrar botón "Clear completed" si hay completadas', () => {
      todoPage.toggleTodo('Tarea 1');
      
      cy.get(todoPage.selectors.clearCompletedButton)
        .should('be.visible');
    });

    it('Debe confirmar antes de eliminar todas las tareas', () => {
      // Completar todas
      todoPage.toggleAll();
      
      // Intentar limpiar
      cy.get(todoPage.selectors.clearCompletedButton).click();
      
      // Debería mostrar confirmación
      cy.get('[data-cy=delete-confirmation-modal]')
        .should('be.visible');
      
      // Confirmar
      cy.get('[data-cy=confirm-delete-button]').click();
      
      todoPage.shouldShowEmptyState();
    });
  });

  describe('Editar tareas', () => {
    beforeEach(() => {
      todoPage.createTodo('Tarea original');
    });

    it('Debe permitir editar el título de una tarea', () => {
      const newTitle = 'Tarea editada';
      
      todoPage
        .editTodo('Tarea original', newTitle)
        .shouldHaveTodo(newTitle)
        .shouldNotHaveTodo('Tarea original');
    });

    it('Debe cancelar edición con tecla Escape', () => {
      todoPage.getTodoByText('Tarea original')
        .find(todoPage.selectors.editButton)
        .click();
      
      cy.get(todoPage.selectors.todoEditInput)
        .clear()
        .type('Cambio cancelado{esc}');
      
      // Debería mantener el título original
      todoPage.shouldHaveTodo('Tarea original');
    });

    it('Debe eliminar tarea si se deja el título vacío', () => {
      todoPage.getTodoByText('Tarea original')
        .find(todoPage.selectors.editButton)
        .click();
      
      cy.get(todoPage.selectors.todoEditInput)
        .clear()
        .type('{enter}');
      
      // La tarea debería eliminarse
      todoPage.shouldNotHaveTodo('Tarea original');
      todoPage.shouldShowEmptyState();
    });

    it('Debe activar modo edición con doble click', () => {
      todoPage.getTodoByText('Tarea original')
        .find(todoPage.selectors.todoLabel)
        .dblclick();
      
      cy.get(todoPage.selectors.todoEditInput)
        .should('be.visible')
        .and('be.focused');
    });
  });

  describe('Contadores y estadísticas', () => {
    beforeEach(() => {
      cy.seedTodos(testData.testScenarios.filterScenarios);
      todoPage.visit();
    });

    it('Debe mostrar contador de tareas activas correctamente', () => {
      todoPage.shouldDisplayActiveCount(3);
    });

    it('Debe mostrar contador de tareas completadas', () => {
      todoPage.shouldDisplayCompletedCount(2);
    });

    it('Debe actualizar contadores al completar tarea', () => {
      todoPage.toggleTodo('Active todo 1');
      
      todoPage.shouldDisplayActiveCount(2);
      todoPage.shouldDisplayCompletedCount(3);
    });

    it('Debe mostrar texto singular/plural correctamente', () => {
      // Crear solo una tarea
      cy.cleanupTestData();
      todoPage.visit();
      todoPage.createTodo('Única tarea');
      
      cy.get(todoPage.selectors.activeCount)
        .should('contain', '1 tarea pendiente');
      
      // Crear otra tarea
      todoPage.createTodo('Segunda tarea');
      
      cy.get(todoPage.selectors.activeCount)
        .should('contain', '2 tareas pendientes');
    });
  });

  describe('Persistencia de datos', () => {
    it('Debe guardar tareas en localStorage', () => {
      const todoTitle = TestDataGenerator.generateTodoTitle();
      
      todoPage.createTodo(todoTitle);
      
      // Verificar localStorage
      cy.window().then((win) => {
        const todos = JSON.parse(win.localStorage.getItem('todos') || '[]');
        expect(todos).to.have.length.greaterThan(0);
        expect(todos[0].title).to.equal(todoTitle);
      });
    });

    it('Debe cargar tareas desde localStorage al recargar', () => {
      const todoTitle = TestDataGenerator.generateTodoTitle();
      
      todoPage.createTodo(todoTitle);
      
      cy.reload();
      
      todoPage.shouldHaveTodo(todoTitle);
    });

    it('Debe mantener orden de tareas después de recargar', () => {
      const todos = ['Primera', 'Segunda', 'Tercera'];
      
      todoPage.createMultipleTodos(todos);
      
      cy.reload();
      
      todoPage.verifyTodoOrder(todos.reverse());
    });
  });

  describe('Rendimiento y UX', () => {
    it('Debe manejar lista con muchas tareas', () => {
      const manyTodos = Array.from({ length: 50 }, (_, i) => `Tarea ${i + 1}`);
      
      cy.seedTodos(manyTodos.map(title => ({ title, completed: false })));
      todoPage.visit();
      
      todoPage.shouldHaveTodoCount(50);
      
      // Verificar que la página es responsiva
      cy.get(todoPage.selectors.newTodoInput).should('be.visible');
    });

    it('Debe tener animaciones suaves', () => {
      todoPage.createTodo('Tarea con animación');
      
      // Verificar que el elemento tiene clase de animación
      todoPage.getTodoByText('Tarea con animación')
        .should('have.class', 'fade-in');
    });

    it('Debe mostrar feedback visual al completar tarea', () => {
      todoPage.createTodo('Tarea para completar');
      
      todoPage.toggleTodo('Tarea para completar');
      
      // Verificar cambio visual
      todoPage.getTodoByText('Tarea para completar')
        .should('have.class', 'completed');
    });
  });

  afterEach(() => {
    cy.takeScreenshot('todo-test');
  });
});