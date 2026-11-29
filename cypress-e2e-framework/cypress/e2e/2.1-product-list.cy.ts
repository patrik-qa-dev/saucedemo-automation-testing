import { productListSupport as productList } from '../support/product-list.support';
import { ALL_PRODUCTS, BUTTON_TEXT, PAGE_TITLES, URLS, USERS, formatPrice, product } from '../support/common/data';
import data from '../fixtures/product-list.json';

describe('2.1 Product List', () => {
  const first = product(data.firstProduct);
  const second = product(data.secondProduct);
  const details = product(data.detailsProduct);

  beforeEach(() => {
    // Precondition: logged in as standard_user (cached session), the Products page is displayed, the cart is empty.
    cy.loginAs(USERS.standard);
  });

  it('Case 1 - Verify if everything is displayed correctly on the Products page', () => {
    // Ensure the page title is displayed correctly.
    productList.title().should('have.text', PAGE_TITLES.products);
    // Check the number of products.
    productList.productCards().should('have.length', data.productCount);
    // Verify each product card is displayed correctly.
    ALL_PRODUCTS.forEach((item) => {
      productList.card(item).within(() => {
        cy.get('img').should('be.visible');
        cy.getByTestId('inventory-item-name').should('have.text', item.name);
        cy.getByTestId('inventory-item-desc').should('have.text', item.description);
        cy.getByTestId('inventory-item-price').should('have.text', formatPrice(item.price));
      });
      productList.productButton(item).should('have.text', BUTTON_TEXT.addToCart);
    });
    // Verify the cart icon in the header.
    productList.cartLink().should('be.visible');
    productList.cartBadge().should('not.exist');
    // Verify the default sorting.
    productList.activeSortOption().should('have.text', data.defaultSort);
    // Verify the footer.
    data.footerLinks.forEach((link) => cy.getByTestId(link.testId).should('have.attr', 'href', link.href));
    productList.footerCopy().should('contain.text', data.copyright);
  });

  it('Case 2 - Verify adding and removing products', () => {
    // Click on the "Add to cart" button of "Sauce Labs Backpack".
    productList.addToCart(first);
    productList.productButton(first).should('have.text', BUTTON_TEXT.remove);
    // Check the cart badge.
    productList.cartBadge().should('have.text', '1');
    // Click on the "Add to cart" button of "Sauce Labs Bike Light".
    productList.addToCart(second);
    productList.productButton(second).should('have.text', BUTTON_TEXT.remove);
    productList.cartBadge().should('have.text', '2');
    // Click on the "Remove" button of "Sauce Labs Backpack".
    productList.removeFromCart(first);
    productList.productButton(first).should('have.text', BUTTON_TEXT.addToCart);
    productList.cartBadge().should('have.text', '1');
    // Click on the "Remove" button of "Sauce Labs Bike Light".
    productList.removeFromCart(second);
    productList.productButton(second).should('have.text', BUTTON_TEXT.addToCart);
    productList.cartBadge().should('not.exist');
  });

  it('Case 3 - Verify the product details page', () => {
    // Click on the name "Sauce Labs Backpack".
    productList.openDetails(details);
    cy.location('pathname').should('eq', URLS.productDetails.split('?')[0]);
    // Verify the product details.
    productList.detailsImage(details).should('be.visible');
    productList.detailsName().should('have.text', details.name);
    productList.detailsDescription().should('have.text', details.description);
    productList.detailsPrice().should('have.text', formatPrice(details.price));
    // Click on the "Add to cart" button.
    productList.addToCartOnDetails();
    productList.detailsRemoveButton().should('have.text', BUTTON_TEXT.remove);
    productList.cartBadge().should('have.text', '1');
    // Click on the "Back to products" button.
    productList.backToProducts();
    cy.location('pathname').should('eq', URLS.inventory);
    productList.productButton(details).should('have.text', BUTTON_TEXT.remove);
  });
});
