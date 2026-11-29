import { test, expect } from '@fixtures';
import { URL_PATTERNS, formatPrice } from '@data/common.data';
import { productListData as data } from '@data/product-list.data';

test.describe('2.1 Product List', () => {
  test.beforeEach(async ({ productList }) => {
    await test.step('Precondition: logged in as standard_user, the Products page is displayed, the cart is empty', async () => {
      await productList.openProducts();
    });
  });

  test('Case 1 - Verify if everything is displayed correctly on the Products page', async ({ productList }) => {
    await test.step('Ensure the page title is displayed correctly', async () => {
      await expect(productList.title).toHaveText(data.title);
    });
    await test.step('Check the number of products', async () => {
      await expect(productList.productCards).toHaveCount(data.productCount);
    });
    await test.step('Verify each product card is displayed correctly', async () => {
      for (const product of data.products) {
        const card = productList.card(product);
        await expect(card.image).toBeVisible();
        await expect(card.name).toHaveText(product.name);
        await expect(card.description).toHaveText(product.description);
        await expect(card.price).toHaveText(formatPrice(product.price));
        await expect(card.button).toHaveText(data.buttons.addToCart);
      }
    });
    await test.step('Verify the cart icon in the header', async () => {
      await expect(productList.cartLink).toBeVisible();
      await expect(productList.cartBadge).toBeHidden();
    });
    await test.step('Verify the default sorting', async () => {
      await expect(productList.activeSortOption).toHaveText(data.defaultSort);
    });
    await test.step('Verify the footer', async () => {
      for (const link of data.footer.links) {
        await expect(productList.footer.getByRole('link', { name: link.name, exact: true })).toHaveAttribute('href', link.href);
      }
      await expect(productList.footerCopy).toHaveText(data.footer.copyright);
    });
  });

  test('Case 2 - Verify adding and removing products', async ({ productList }) => {
    const first = productList.card(data.firstProduct);
    const second = productList.card(data.secondProduct);

    await test.step(`Click on the "Add to cart" button of "${data.firstProduct.name}"`, async () => {
      await productList.addToCart(data.firstProduct);
      await expect(first.button).toHaveText(data.buttons.remove);
    });
    await test.step('Check the cart badge', async () => {
      await expect(productList.cartBadge).toHaveText('1');
    });
    await test.step(`Click on the "Add to cart" button of "${data.secondProduct.name}"`, async () => {
      await productList.addToCart(data.secondProduct);
      await expect(second.button).toHaveText(data.buttons.remove);
      await expect(productList.cartBadge).toHaveText('2');
    });
    await test.step(`Click on the "Remove" button of "${data.firstProduct.name}"`, async () => {
      await productList.removeFromCart(data.firstProduct);
      await expect(first.button).toHaveText(data.buttons.addToCart);
      await expect(productList.cartBadge).toHaveText('1');
    });
    await test.step(`Click on the "Remove" button of "${data.secondProduct.name}"`, async () => {
      await productList.removeFromCart(data.secondProduct);
      await expect(second.button).toHaveText(data.buttons.addToCart);
      await expect(productList.cartBadge).toBeHidden();
    });
  });

  test('Case 3 - Verify the product details page', async ({ page, productList }) => {
    const product = data.detailsProduct;

    await test.step(`Click on the name "${product.name}"`, async () => {
      await productList.openDetails(product);
      await expect(page).toHaveURL(URL_PATTERNS.productDetails);
    });
    await test.step('Verify the product details', async () => {
      await expect(productList.detailsImage(product)).toBeVisible();
      await expect(productList.detailsName).toHaveText(product.name);
      await expect(productList.detailsDescription).toHaveText(product.description);
      await expect(productList.detailsPrice).toHaveText(product.priceText);
    });
    await test.step('Click on the "Add to cart" button', async () => {
      await productList.addToCartOnDetails();
      await expect(productList.detailsRemoveButton).toHaveText(data.buttons.remove);
      await expect(productList.cartBadge).toHaveText('1');
    });
    await test.step('Click on the "Back to products" button', async () => {
      await productList.backToProducts();
      await expect(page).toHaveURL(URL_PATTERNS.inventory);
      await expect(productList.card(product).button).toHaveText(data.buttons.remove);
    });
  });
});
