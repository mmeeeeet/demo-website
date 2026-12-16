import { MENUS, type MenuKey } from '../data/content';
import { all, el } from '../lib/dom';

/** La Table: dinner and bar menus, rendered from data behind two tabs. */

export function initMenu(): void {
  const list = el<HTMLUListElement>('menuList');
  const tabs = all<HTMLButtonElement>('.menu-tabs button');

  function renderMenu(key: MenuKey): void {
    list.replaceChildren(
      ...MENUS[key].map((item) => {
        const li = document.createElement('li');

        const left = document.createElement('div');
        const name = document.createElement('h3');
        name.textContent = item.name;
        const description = document.createElement('p');
        description.textContent = item.description;
        left.append(name, description);

        const price = document.createElement('span');
        price.className = 'price';
        price.textContent = item.price;

        li.append(left, price);
        return li;
      }),
    );
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((other) => {
        other.classList.remove('active');
        other.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderMenu(tab.dataset.menu as MenuKey);
    });
  });

  renderMenu('diner');
}
