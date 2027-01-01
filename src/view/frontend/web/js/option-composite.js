/**
 * Shows only the custom options and values that fit the selected variant of a configurable product or the selected
 * products of a bundle, and adds the component for the custom options within the options of a bundle.
 *
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
(function () {
    'use strict';

    const restrictions = Array.from(document.querySelectorAll('[data-option-composite]')).map((element) => ({
            productId: element.dataset.productId,
            bundleOptionId: element.dataset.bundleOptionId,
            options: JSON.parse(element.dataset.optionComposite).allowHideProductIds || {}
        })),
        active = {};
    let prices = {};

    /**
     * Returns the fields of an option.
     *
     * @param {HTMLElement} option
     *
     * @return {HTMLElement[]}
     */
    function getFields(option) {
        return Array.from(option.querySelectorAll('[name^="options"], .product-custom-option'));
    }

    /**
     * Tells Hyvä that a field was changed.
     *
     * @param {HTMLElement} field
     */
    function sendChange(field) {
        ['input', 'change'].forEach((name) => field.dispatchEvent(new Event(name, {bubbles: true})));
    }

    /**
     * Shows or hides an element and the field or value in it. Hidden ones are disabled, so that they are neither
     * required nor added to the cart.
     *
     * @param {HTMLElement} element
     * @param {HTMLElement} field
     * @param {Boolean} isAvailable
     */
    function setAvailable(element, field, isAvailable) {
        element.classList.toggle('product-option-composite-hidden', !isAvailable);

        if (!isAvailable) {
            field.disabled = true;
            field.dataset.composite = 'true';
        } else if (field.dataset.composite) {
            field.disabled = false;
            delete field.dataset.composite;
        }
    }

    /**
     * Removes the value of a field.
     *
     * @param {HTMLElement} field
     *
     * @return {Boolean} whether it had one
     */
    function clearField(field) {
        const isCheckable = ['checkbox', 'radio'].includes(field.type),
            hadValue = isCheckable ? field.checked && field.value !== '' : field.value !== '';

        if (isCheckable) {
            field.checked = false;
        } else {
            field.value = '';
        }

        return hadValue;
    }

    /**
     * Updates the values of an option that are restricted to products.
     *
     * @param {HTMLElement} option
     * @param {Object} values
     * @param {Function} isAvailable
     *
     * @return {Boolean} whether at least one value is available
     */
    function updateValues(option, values, isAvailable) {
        const fields = getFields(option),
            changed = new Set();

        let available = 0;

        fields.forEach(function (field) {
            const isSelect = field.nodeName === 'SELECT',
                property = isSelect ? 'selected' : 'checked';

            (isSelect ? Array.from(field.options) : [field]).filter((value) => value.value).forEach(function (value) {
                const isValueAvailable = !values[value.value] || isAvailable(values[value.value]);

                if (!isValueAvailable && value[property]) {
                    value[property] = false;
                    changed.add(field);
                }

                setAvailable(
                    isSelect ? value : value.closest('.choice') || value.parentElement,
                    value,
                    isValueAvailable
                );
                available += isValueAvailable ? 1 : 0;
            });
        });
        changed.forEach(sendChange);

        return available > 0;
    }

    /**
     * Returns the element of an option.
     *
     * For bundles, the page also contains an empty one with the same ID at the position of the other options.
     *
     * @param {String} optionId
     *
     * @return {HTMLElement|undefined}
     */
    function getOption(optionId) {
        return Array.from(document.querySelectorAll('[id="product-option-' + optionId + '"]')).find(
            (element) => getFields(element).length > 0
        );
    }

    /**
     * Updates an option.
     *
     * @param {HTMLElement} option
     * @param {Object} restricted the IDs of the products of the option and of its values
     * @param {Function} isAvailable
     */
    function updateOption(option, {option: productIds, values}, isAvailable) {
        const isOptionAvailable = (!values || updateValues(option, values, isAvailable)) &&
                (!productIds || isAvailable(productIds)),
            // the restricted values of an available option are already up to date
            fields = getFields(option).filter(
                (field) => !isOptionAvailable || !values || field.nodeName === 'SELECT' || !values[field.value]
            );

        if (!isOptionAvailable) {
            fields.filter(clearField).forEach(sendChange);
        }

        option.classList.toggle('product-option-composite-hidden', !isOptionAvailable);
        fields.forEach((field) => setAvailable(option, field, isOptionAvailable));
    }

    /**
     * Updates the options of a restriction.
     *
     * @param {Object} restriction
     * @param {String[]|null} selected the IDs of the selected products, null if nothing is selected yet
     */
    function update(restriction, selected) {
        const isAvailable = (productIds) => !selected ||
            Object.values(productIds).some((productId) => selected.includes(String(productId)));

        Object.entries(restriction.options).forEach(function ([optionId, restricted]) {
            const option = getOption(optionId);

            if (option) {
                updateOption(option, restricted, isAvailable);
            }
        });
    }

    /**
     * Shows the price of the selected custom options of each bundle option.
     */
    function updateOptionPrices() {
        document.querySelectorAll('[data-option-composite-price]').forEach(function (element) {
            const ids = new Set(Array.from(element.parentElement.querySelectorAll('[id^="product-option-"]')).map(
                    (option) => option.id.replace('product-option-', '')
                )),
                price = Object.keys(active).filter((key) => active[key] && ids.has(key.split(/[_-]/)[0])).reduce(
                    (sum, key) => sum + Number(prices[key.replace('-', '_')] || 0),
                    0
                );

            // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
            element.querySelector('.price').textContent = window.hyva.formatPrice(price, true);
            element.hidden = !price;
        });
    }

    // the options of a bundle are outside the form of the product
    document.querySelectorAll('[data-option-composite-options] [name]').forEach(
        (field) => field.setAttribute('form', 'product_addtocart_form')
    );

    window.addEventListener('configurable-selection-changed', function ({detail}) {
        const isSelected = Object.values(detail.selectedValues).filter(Boolean).length > 0;

        restrictions.filter((restriction) => restriction.productId === String(detail.productId)).forEach(
            (restriction) => update(restriction, isSelected ? Object.values(detail.candidates).map(String) : null)
        );
    });
    window.addEventListener('update-bundle-option-selection', function ({detail}) {
        restrictions.forEach(function (restriction) {
            const bundleOption = detail.find((option) => String(option.optionId) === restriction.bundleOptionId);

            if (restriction.bundleOptionId) {
                update(restriction, bundleOption ? bundleOption.products.map((product) => String(product.id)) : []);
            }
        });
    });
    window.addEventListener('update-custom-option-active', function ({detail}) {
        active[detail.customOptionId] = detail.active;
        updateOptionPrices();
    });
    window.addEventListener('update-custom-option-prices', function ({detail}) {
        prices = detail;
        updateOptionPrices();
    });

    document.addEventListener('alpine:init', function () {
        // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
        window.Alpine.data('infrangibleCompositeOptions', function () {
            const component = Object.assign(window.initOptions(), window.infrangibleInitOptions());

            // Magento calculates percentages from the price of the bundle without the selected products, Hyvä with them
            component.calculateOptionPrice = ({prices: optionPrices}) => optionPrices[component.finalPriceKey].amount;
            component.calculateOptionBasePrice = ({prices: optionPrices}) => optionPrices.basePrice.amount;

            // in the CSP version of the theme, the component initializes itself
            if (!component.init) {
                component.init = function () {
                    this.refs = this.$refs;
                    this.$nextTick(() => {
                        this.calculateOptionPrices();
                        this.initSelectedOptions(this.$dispatch);
                    });
                };
            }

            return component;
        });
    });
}());
