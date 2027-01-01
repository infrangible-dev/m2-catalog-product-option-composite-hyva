/**
 * Shows the price of the selected options of each product on the page for the products of a bundle in the cart.
 *
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
(function () {
    'use strict';

    /**
     * Returns the selected values of a field.
     *
     * @param {HTMLElement} field
     *
     * @return {String[]}
     */
    function getValues(field) {
        const isCheckable = ['checkbox', 'radio'].includes(field.type),
            values = field.nodeName === 'SELECT' ? Array.from(field.selectedOptions) : [field];

        // "0" is the value of an option with a product that is not selected
        return values.filter((value) => !isCheckable || value.checked).map((value) => value.value).filter(
            (value) => value && value !== '0'
        );
    }

    /**
     * Returns the price of the selected options.
     *
     * @param {HTMLElement} options
     * @param {Object} config the prices by option ID and value ID
     *
     * @return {Number}
     */
    function getPrice(options, config) {
        let price = 0;

        options.querySelectorAll('[name^="cart["]').forEach(function (field) {
            const match = /\[options]\[(\d+)]/.exec(field.name),
                option = match ? config[match[1]] || {} : {};

            getValues(field).forEach(function (value) {
                const {prices} = option.prices ? option : option[value] || {};

                price += prices ? Number(prices.finalPrice.amount) : 0;
            });
        });

        return price;
    }

    document.querySelectorAll('[data-quote-item-options]').forEach(function (element) {
        const config = JSON.parse(element.dataset.quoteItemOptions),
            total = element.querySelector('.product-options-price');

        /**
         * Shows the price.
         */
        function update() {
            const price = getPrice(element, config);

            // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
            total.querySelector('.price').textContent = window.hyva.formatPrice(price, true);
            total.hidden = !price;
        }

        element.addEventListener('change', update);
        update();
    });
}());
