describe("Job applications", () => {
  // A unique name keeps the test independent of whatever data already exists.
  const company = `Cypress Co ${Date.now()}`;

  it("adds, updates, filters and deletes an application", () => {
    cy.visit("/");
    cy.contains("h1", "Job Tracker");

    // Add
    cy.contains("button", "Add application").click();
    cy.get("[role=dialog]").within(() => {
      cy.focused().should("have.attr", "name", "company");
      cy.get("[name=company]").type(company);
      cy.get("[name=role]").type("Frontend Developer");
      cy.get("[name=location]").type("Vancouver, BC");
      cy.contains("button", "Add application").click();
    });
    cy.get("[role=dialog]").should("not.exist");
    cy.contains("th", company).should("be.visible");
    cy.get("[role=status]").should("contain.text", `Added ${company}`);

    // Change status inline
    cy.contains("tr", company).find("select").select("Interviewing");
    cy.get("[role=status]").should("contain.text", "moved to Interviewing");

    // Filter
    cy.contains("button", /^Interviewing/).click();
    cy.contains("th", company).should("be.visible");
    cy.contains("button", /^Rejected/).click();
    cy.contains("th", company).should("not.exist");
    cy.contains("button", /^All/).click();

    // Search
    cy.get("input[type=search]").type(company);
    cy.contains("Showing 1 of");

    // Delete
    cy.contains("tr", company).contains("button", "Delete").click();
    cy.contains("th", company).should("not.exist");
  });

  it("shows validation errors for missing fields", () => {
    cy.visit("/");
    cy.contains("button", "Add application").click();
    cy.get("[role=dialog]").contains("button", "Add application").click();
    cy.get("[name=company]")
      .should("have.attr", "aria-invalid", "true")
      .and("be.focused");
    cy.contains("Company is required");
  });
});
