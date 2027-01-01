# Infrangible Catalog Product Option Composite Hyvä

Shows only the custom options and values that fit the selected variant of a configurable product or the selected products of
a bundle in stores with a Hyvä theme, like
[Catalog Product Option Composite](https://www.infrangible.dev/modules/catalog-product-option-composite) in Luma.

## Features

- Configurable products: options and values that are restricted to variants appear when a matching variant is selected. As
  long as several variants are possible, everything that fits one of them is visible.
- Bundle products: the options appear below the bundle option they belong to, with the price of the selected ones.
- Hidden options lose their value and are not added to the cart. Like in Luma, an option that is restricted to some products
  should not be required, because Magento then requires it for the other products, too.
- The link "Edit Options" in the cart, and the page on which the options of the products of a bundle are changed.

## How it works

The restrictions and the checks in the cart are in the base module. This module replaces its templates, and adds a script that
reacts to the selection in the product page of Hyvä. The custom options within a bundle use the same component of Hyvä as
all other custom options. It works with the CSP version of the theme, too.

## Configuration

The products are selected at each custom option and each value of a product, see the base module.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-catalog-product-option-composite` 6.0

## Installation

```bash
composer require infrangible/m2-catalog-product-option-composite-hyva
bin/magento module:enable Infrangible_CatalogProductOptionCompositeHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

Generate the styles of the Hyvä theme again afterwards (`bin/magento hyva:config:generate`, then `npm run build` in the
folder `web/tailwind` of the theme).

## License

Infrangible Catalog Product Option Composite Hyvä is licensed under the MIT License - see the LICENSE file for details.
