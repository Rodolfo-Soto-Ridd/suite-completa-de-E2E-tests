// ***********************************************
// Utilidades y Helpers para Tests
// ***********************************************

/**
 * Genera datos de prueba aleatorios
 */
export const TestDataGenerator = {
  /**
   * Genera un email aleatorio
   * @returns {string} Email de prueba
   */
  generateEmail: () => {
    const timestamp = Date.now();
    return `test.user.${timestamp}@example.com`;
  },

  /**
   * Genera un nombre de usuario aleatorio
   * @returns {string} Nombre de usuario
   */
  generateUsername: () => {
    const adjectives = ['Happy', 'Smart', 'Quick', 'Brave', 'Wise'];
    const nouns = ['Tiger', 'Eagle', 'Lion', 'Wolf', 'Bear'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    return `${adj}${noun}${Date.now()}`;
  },

  /**
   * Genera un título de todo aleatorio
   * @returns {string} Título de todo
   */
  generateTodoTitle: () => {
    const actions = ['Comprar', 'Revisar', 'Completar', 'Organizar', 'Llamar'];
    const items = ['documentos', 'reportes', 'código', 'reunión', 'proyecto'];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const item = items[Math.floor(Math.random() * items.length)];
    return `${action} ${item} ${Date.now()}`;
  },

  /**
   * Genera contraseña segura
   * @returns {string} Contraseña
   */
  generatePassword: () => {
    return `Test${Date.now()}!`;
  },

  /**
   * Genera conjunto de todos de prueba
   * @param {number} count - Cantidad de todos a generar
   * @returns {Array} Array de todos
   */
  generateTodos: (count = 5) => {
    return Array.from({ length: count }, (_, i) => ({
      title: `Todo ${i + 1} - ${Date.now()}`,
      completed: Math.random() > 0.5,
      id: i + 1,
    }));
  },
};

/**
 * Utilidades para manejo de datos
 */
export const DataUtils = {
  /**
   * Formatea fecha para comparación
   * @param {Date} date - Fecha a formatear
   * @returns {string} Fecha formateada
   */
  formatDate: (date = new Date()) => {
    return date.toISOString().split('T')[0];
  },

  /**
   * Verifica si un string es un email válido
   * @param {string} email - Email a validar
   * @returns {boolean} True si es válido
   */
  isValidEmail: (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  /**
   * Limpia texto para comparación
   * @param {string} text - Texto a limpiar
   * @returns {string} Texto limpio
   */
  cleanText: (text) => {
    return text.trim().toLowerCase().replace(/\s+/g, ' ');
  },

  /**
   * Espera un tiempo específico
   * @param {number} ms - Milisegundos a esperar
   * @returns {Promise} Promesa que se resuelve después del tiempo
   */
  wait: (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
  },
};

/**
 * Utilidades para elementos del DOM
 */
export const DOMUtils = {
  /**
   * Verifica si un elemento está visible en el viewport
   * @param {string} selector - Selector del elemento
   * @returns {Cypress.Chainable} Comando de Cypress
   */
  isInViewport: (selector) => {
    cy.get(selector).then(($el) => {
      const rect = $el[0].getBoundingClientRect();
      expect(rect.top).to.be.greaterThan(0);
      expect(rect.bottom).to.be.lessThan(window.innerHeight);
    });
  },

  /**
   * Obtiene el texto de un elemento
   * @param {string} selector - Selector del elemento
   * @returns {Cypress.Chainable} Texto del elemento
   */
  getText: (selector) => {
    return cy.get(selector).invoke('text');
  },

  /**
   * Verifica que un elemento tenga una clase
   * @param {string} selector - Selector del elemento
   * @param {string} className - Nombre de la clase
   */
  hasClass: (selector, className) => {
    cy.get(selector).should('have.class', className);
  },
};

/**
 * Utilidades para API
 */
export const APIUtils = {
  /**
   * Verifica el estado de una respuesta API
   * @param {object} response - Respuesta de la API
   * @param {number} expectedStatus - Estado esperado
   */
  verifyStatus: (response, expectedStatus) => {
    expect(response.status).to.eq(expectedStatus);
  },

  /**
   * Extrae datos de una respuesta API
   * @param {object} response - Respuesta de la API
   * @returns {object} Datos de la respuesta
   */
  extractData: (response) => {
    return response.body.data || response.body;
  },

  /**
   * Construye URL con query params
   * @param {string} baseUrl - URL base
   * @param {object} params - Parámetros
   * @returns {string} URL completa
   */
  buildUrl: (baseUrl, params = {}) => {
    const queryString = Object.entries(params)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  },
};

/**
 * Utilidades para assertions
 */
export const AssertionUtils = {
  /**
   * Verifica que un array contenga un elemento
   * @param {Array} array - Array a verificar
   * @param {*} element - Elemento a buscar
   */
  arrayContains: (array, element) => {
    expect(array).to.include(element);
  },

  /**
   * Verifica que un array tenga una longitud específica
   * @param {Array} array - Array a verificar
   * @param {number} length - Longitud esperada
   */
  arrayHasLength: (array, length) => {
    expect(array).to.have.length(length);
  },

  /**
   * Verifica que un objeto tenga una propiedad
   * @param {object} obj - Objeto a verificar
   * @param {string} property - Propiedad a buscar
   */
  objectHasProperty: (obj, property) => {
    expect(obj).to.have.property(property);
  },
};

// Exportar todas las utilidades
export default {
  TestDataGenerator,
  DataUtils,
  DOMUtils,
  APIUtils,
  AssertionUtils,
};