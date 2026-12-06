/*
 * This file is part of Molly Maclachlan's website
 * Copyright (C) 2021-2026 Molly Maclachlan
 * Authors: Molly Maclachlan, et al.
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or (at
 * your option) any later version.
 *
 * This program is distributed in the hope that it will be useful, but
 * WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU Affero
 * General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */


/**
 * This solution for a functional navbar burger menu was taken directly from the Bulma documentation
 * at https://bulma.io/documentation/components/navbar/#navbarJsExample.
 * 
 * Formatting and variable names have been modified, but the core method remains almost entirely
 * unchanged.
 */
function addBurgerEventListeners() {
    // Get all "navbar-burger" elements
    let burger = document.getElementById('navbar-burger');

    // Add a click event on each of them
    burger.addEventListener('click', () => {
        // Get the target from the "data-target" attribute
        const data_target = burger.dataset.menu;
        const target_element = document.getElementById(data_target);

        // Toggle the "is-active" class on both the "navbar-burger" and the "navbar-menu"
        burger.classList.toggle('is-active');
        target_element.classList.toggle('is-active');
    });
}

/**
 * For some GODFORSAKEN reason, even WITH the load listener, a document.readyState query, a
 * DOMContentLoaded listener, or some combination of the above, the document.getElementById in
 * addBurgerEventListener WILL return null if I don't add a delay here.
 */
window.addEventListener('load', function() {
    setTimeout(() => { addBurgerEventListeners(); }, 250)
});
