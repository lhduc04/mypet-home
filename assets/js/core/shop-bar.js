/* Petshop bar: the shop's own product search, in the same place on every shop page (petshop, petshop-list,
   product, cart, checkout). Loads after shop-data.js (SHOP_Q_MAX, listSearchUrl), before the page script.
   Enter goes to petshop-list.html?q=…; the list page filters in place instead (it sets data-live on the form).
   The header search is separate and stays site-wide. Wrapped in a block so nothing leaks into the shared scope. */
{
  const form = $('#shop-search');
  if (form) {
    const input = $('#shop-q');
    input.maxLength = SHOP_Q_MAX;
    form.addEventListener('submit', (e) => {
      if (form.dataset.live) return;   // petshop-list.html with products: petshop.js handles it
      e.preventDefault();
      const q = input.value.trim().slice(0, SHOP_Q_MAX);
      if (q) location.href = listSearchUrl(q); else input.focus();
    });
  }
}
