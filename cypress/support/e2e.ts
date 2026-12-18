// Cypress accepts confirm dialogs (used before deleting) by default;
// this makes that explicit for anyone reading the tests.
beforeEach(() => {
  cy.on("window:confirm", () => undefined);
});

export {};
