import { test, expect } from '@fixtures';
import { productSortingData as data } from '@data/product-sorting.data';

test.describe('2.2 Product Sorting', () => {
  test.beforeEach(async ({ productSorting }) => {
    await test.step('Precondition: logged in as standard_user, the Products page is displayed', async () => {
      await productSorting.openProducts();
    });
  });

  test('Case 1 - Verify the sorting options', async ({ productSorting }) => {
    await test.step('Click on the sort dropdown', async () => {
      await expect(productSorting.sortDropdown).toBeVisible();
      expect(await productSorting.sortOptionLabels()).toEqual(data.options);
    });
  });

  test('Case 2.1 - Verify sorting by Name (A to Z)', async ({ productSorting }) => {
    const sort = data.nameAToZ;
    await test.step(`Select "${sort.option}"`, async () => {
      await productSorting.selectSort(sort.option);
      await expect(productSorting.productNames).toHaveText(sort.names);
    });
    await test.step('Check the first and the last product', async () => {
      await expect(productSorting.firstProductName).toHaveText(sort.first);
      await expect(productSorting.lastProductName).toHaveText(sort.last);
    });
  });

  test('Case 2.2 - Verify sorting by Name (Z to A)', async ({ productSorting }) => {
    const sort = data.nameZToA;
    await test.step(`Select "${sort.option}"`, async () => {
      await productSorting.selectSort(sort.option);
      await expect(productSorting.productNames).toHaveText(sort.names);
    });
    await test.step('Check the first and the last product', async () => {
      await expect(productSorting.firstProductName).toHaveText(sort.first);
      await expect(productSorting.lastProductName).toHaveText(sort.last);
    });
  });

  test('Case 3.1 - Verify sorting by Price (low to high)', async ({ productSorting }) => {
    const sort = data.priceLowToHigh;
    await test.step(`Select "${sort.option}"`, async () => {
      await productSorting.selectSort(sort.option);
      expect(await productSorting.displayedPrices()).toEqual(sort.prices);
    });
    await test.step('Check the first and the last product', async () => {
      await expect(productSorting.firstProductName).toHaveText(sort.first.name);
      await expect(productSorting.firstProductPrice).toHaveText(sort.first.price);
      await expect(productSorting.lastProductName).toHaveText(sort.last.name);
      await expect(productSorting.lastProductPrice).toHaveText(sort.last.price);
    });
  });

  test('Case 3.2 - Verify sorting by Price (high to low)', async ({ productSorting }) => {
    const sort = data.priceHighToLow;
    await test.step(`Select "${sort.option}"`, async () => {
      await productSorting.selectSort(sort.option);
      expect(await productSorting.displayedPrices()).toEqual(sort.prices);
    });
    await test.step('Check the first and the last product', async () => {
      await expect(productSorting.firstProductName).toHaveText(sort.first.name);
      await expect(productSorting.firstProductPrice).toHaveText(sort.first.price);
      await expect(productSorting.lastProductName).toHaveText(sort.last.name);
      await expect(productSorting.lastProductPrice).toHaveText(sort.last.price);
    });
  });
});
