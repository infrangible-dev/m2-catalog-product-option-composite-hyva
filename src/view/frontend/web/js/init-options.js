/**
 * In the CSP version of the theme, the templates for texts, dates and files extend the component for the custom
 * options. The options of a bundle are rendered before this component exists, so this script is loaded before and after
 * them: it provides an empty component, and keeps the extended one.
 */
(function () {
    'use strict';

    if (!window.initOptions) {
        window.initOptions = () => ({});
    }

    window.infrangibleInitOptions = window.initOptions;
}());
