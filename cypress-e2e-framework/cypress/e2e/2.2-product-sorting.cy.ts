import { productSortingSupport as sorting } from '../support/product-sorting.support';
import { USERS } from '../support/common/data';
import data from '../fixtures/product-sorting.json';

describe('2.2 Product Sorting', () => {
  beforeEach(() => {
    // Precondition: logged in as standard_user, the Products page is displayed.
    cy.loginAs(USERS.standard);
  });

  it('Case 1 - Verify the sorting options', () => {
    // Click on the sort dropdown.
    sorting.sortDropdown().should('be.visible');
    sorting.sortOptionLabels().should('deep.equal', data.options);
  });

  it('Case 2.1 - Verify sorting by Name (A to Z)', () => {
    const sort = data.nameAToZ;
    sorting.selectSort(sort.option);
    sorting.displayedNames().should('deep.equal', sort.names);
    // Check the first and the last product.
    sorting.firstProductName().should('have.text', sort.first);
    sorting.lastProductName().should('have.text', sort.last);
  });

  it('Case 2.2 - Verify sorting by Name (Z to A)', () => {
    const sort = data.nameZToA;
    sorting.selectSort(sort.option);
    sorting.displayedNames().should('deep.equal', sort.names);
    sorting.firstProductName().should('have.text', sort.first);
    sorting.lastProductName().should('have.text', sort.last);
  });

  it('Case 3.1 - Verify sorting by Price (low to high)', () => {
    const sort = data.priceLowToHigh;
    sorting.selectSort(sort.option);
    sorting.displayedPrices().should('deep.equal', sort.prices);
    sorting.firstProductName().should('have.text', sort.first.name);
    sorting.firstProductPrice().should('have.text', sort.first.price);
    sorting.lastProductName().should('have.text', sort.last.name);
    sorting.lastProductPrice().should('have.text', sort.last.price);
  });

  it('Case 3.2 - Verify sorting by Price (high to low)', () => {
    const sort = data.priceHighToLow;
    sorting.selectSort(sort.option);
    sorting.displayedPrices().should('deep.equal', sort.prices);
    sorting.firstProductName().should('have.text', sort.first.name);
    sorting.firstProductPrice().should('have.text', sort.first.price);
    sorting.lastProductName().should('have.text', sort.last.name);
    sorting.lastProductPrice().should('have.text', sort.last.price);
  });
});
