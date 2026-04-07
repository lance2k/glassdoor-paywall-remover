// ==UserScript==
// @name           Glassdoor Paywall Remover
// @description    Bypasses visual overlays, blur paywalls, and restrictive styles on Glassdoor review pages. Uses partial CSS class matching to survive Glassdoor's CSS module hash rotations.
// @author         Honey Lance Morales
// @namespace      https://github.com/lance2k
// @version        2.0.1
// @license        MIT
// @match          *://*.glassdoor.com/*
// @match          *://*.glassdoor.co.uk/*
// @match          *://*.glassdoor.ca/*
// @match          *://*.glassdoor.com.au/*
// @match          *://*.glassdoor.co.in/*
// @icon           https://www.glassdoor.com/favicon.ico
// @grant          none
// @homepageURL    https://github.com/lance2k/glassdoor-paywall-remover
// @supportURL     https://github.com/lance2k/glassdoor-paywall-remover/issues
// @downloadURL https://update.greasyfork.org/scripts/572692/Glassdoor%20Paywall%20Remover.user.js
// @updateURL https://update.greasyfork.org/scripts/572692/Glassdoor%20Paywall%20Remover.meta.js
//
// @credits        Originally derived from work by Percio Andrade (https://github.com/percioandrade)
//                 and Jason Axley (https://greasyfork.org/scripts/531857)
// ==/UserScript==

(function() {
    'use strict';

    function addGlobalStyle(css) {
        const style = document.createElement('style');
        style.type = 'text/css';
        style.textContent = css;
        document.head.appendChild(style);
    }

    function removeElementById(id) {
        const element = document.getElementById(id);
        if (element) {
            element.remove();
        }
    }

    function cleanMainStyles(element) {
        if (!element) return;

        // Remove inline styles que travam o layout
        element.style.removeProperty('height');
        element.style.removeProperty('width');
        element.style.removeProperty('position');
        element.style.overflow = 'auto';
    }

    function observeStyleChanges(target) {
        const observer = new MutationObserver(() => {
            cleanMainStyles(target);
        });

        observer.observe(target, {
            attributes: true,
            attributeFilter: ['style']
        });
    }

    window.addEventListener('load', function() {
        // Esconde overlays
        addGlobalStyle("#HardsellOverlay { display: none !important; }");

        // Permite scroll no main
        addGlobalStyle("main { overflow: auto !important; }");

        // Nuke blur and fixed height on review/interview content via CSS as a safety net
        addGlobalStyle('[class*="ReviewDetail_blurred"], [class*="review-details_blurred"], [class*="InterviewDetail_blurred"] { filter: none !important; -webkit-filter: none !important; }');
        addGlobalStyle('[class*="blurredWrapper"] { height: auto !important; overflow: visible !important; }');
        addGlobalStyle('[class*="BlurredOverlay_overlay"], [data-test="blurred-review-overlay"] { display: none !important; }');

        // Alvo: body.main
        const mainElement = document.querySelector('body.main');
        if (mainElement) {
            cleanMainStyles(mainElement);
            observeStyleChanges(mainElement);
        }

        // Libera scroll no body também
        document.body.onscroll = null;
    });

    function removeClassByPartial(el, partial) {
        [...el.classList].forEach(cls => {
            if (cls.includes(partial)) el.classList.remove(cls);
        });
    }

    function remove() {
        let overlay = document.getElementById('ContentHardsellOverlay');
        if (overlay) {
            overlay.remove();
        }

        // Uncollapse review text (partial match survives CSS module hash changes)
        document.querySelectorAll('p[class*="isCollapsed"]').forEach(el => {
            removeClassByPartial(el, 'isCollapsed');
        });

        // Remove "Show more" expand buttons
        document.querySelectorAll('[class*="ExpandButton"], [class*="showMoreButton"]').forEach(el => {
            el.remove();
        });

        // Remove blur from review/interview content
        document.querySelectorAll('[class*="ReviewDetail_blurred"], [class*="review-details_blurred"], [class*="InterviewDetail_blurred"]').forEach(el => {
            removeClassByPartial(el, '_blurred');
            el.style.filter = 'none';
            el.style.webkitFilter = 'none';
        });

        // Remove fixed height on blurred wrapper so full content is visible
        document.querySelectorAll('[class*="blurredWrapper"]').forEach(el => {
            el.style.height = 'auto';
            el.style.overflow = 'visible';
        });

        // Remove "Share your experience to get access" overlays
        document.querySelectorAll(
            '[data-test="blurred-review-overlay"], [class*="BlurredOverlay_overlay"], [class*="unlockCtaOverlay"]'
        ).forEach(el => {
            el.remove();
        });
    };

    const observer = new MutationObserver((one, two) => remove());
    observer.observe(document.querySelector('body'), {
        childList: true,
        subtree: true,
    });
})();