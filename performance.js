/* LUXE catalogue performance: render a bounded product batch instead of all 200 cards. */
let catalogPage = 1;
let luxeLastCategory = null;
const luxeOriginalCard = card;
card = function(product) {
  return luxeOriginalCard(product).replace('<img loading="lazy"', '<img loading="lazy" decoding="async" fetchpriority="low" width="600" height="600"');
};
shop = function(cat) {
  if (luxeLastCategory !== cat) { catalogPage = 1; luxeLastCategory = cat; }
  let list = products.filter(p =>
    (!cat || p.cat === cat || p.dept === cat) &&
    (!catalogSearch || (p.name + " " + p.brand + " " + p.subcat).toLowerCase().includes(catalogSearch.toLowerCase())) &&
    (!brandFilter || p.brand === brandFilter) &&
    (!subcatFilter || p.subcat === subcatFilter)
  );
  if (sortMode === "low") list.sort((a,b) => a.price-b.price);
  if (sortMode === "high") list.sort((a,b) => b.price-a.price);
  if (sortMode === "az") list.sort((a,b) => a.name.localeCompare(b.name));
  const cats = ["All","Mobile Phones","Laptops","Tablets","Televisions","Audio","Cameras","Furniture","Home Appliances","Fashion","Beauty","Accessories"];
  const brands = [...new Set(products.map(p=>p.brand))].sort();
  const subs = [...new Set(products.filter(p=>!cat||p.cat===cat||p.dept===cat).map(p=>p.subcat))].sort();
  const pageSize = window.matchMedia("(max-width: 640px)").matches ? 24 : 100;
  const totalPages = Math.max(1, Math.ceil(list.length/pageSize));
  catalogPage = Math.min(Math.max(1,catalogPage),totalPages);
  const visible = list.slice((catalogPage-1)*pageSize,catalogPage*pageSize);
  return `<div class="wrap page">
    <div class="kicker">THE COMPLETE COLLECTION</div><h1 class="page-title">${cat||"Shop all"}</h1>
    <p class="muted">Real brand names and distinct model listings across multiple departments.</p>
    <div class="toolbar"><div class="filters">${cats.map(c=>`<button class="chip ${(cat||"All")===c?"active":""}" onclick="catalogSearch='';brandFilter='';subcatFilter='';catalogPage=1;go('shop${c==="All"?"":"/"+c}')">${c}</button>`).join("")}</div>
    <input placeholder="Search brand or model" value="${catalogSearch}" onchange="catalogSearch=this.value;catalogPage=1;render()">
    <select onchange="brandFilter=this.value;catalogPage=1;render()"><option value="">All brands</option>${brands.map(b=>`<option ${brandFilter===b?'selected':''}>${b}</option>`).join('')}</select>
    <select onchange="subcatFilter=this.value;catalogPage=1;render()"><option value="">All product types</option>${subs.map(x=>`<option ${subcatFilter===x?'selected':''}>${x}</option>`).join('')}</select>
    <select onchange="sortMode=this.value;catalogPage=1;render()"><option value="featured">Sort: Featured</option><option value="low">Price: Low to high</option><option value="high">Price: High to low</option><option value="az">Name: A to Z</option></select></div>
    <p class="muted" style="font-size:11px;margin:16px 0">Showing ${list.length?((catalogPage-1)*pageSize+1):0}–${Math.min(catalogPage*pageSize,list.length)} of ${list.length} products · 200 unique brand/model listings</p>
    <div class="product-grid">${visible.map(card).join('')}</div>
    ${totalPages>1?`<nav class="catalog-pagination" aria-label="Product pages"><button class="page-btn" ${catalogPage===1?'disabled':''} onclick="catalogPage--;render()">Previous</button><span class="page-status">Page ${catalogPage} of ${totalPages}</span><button class="page-btn" ${catalogPage===totalPages?'disabled':''} onclick="catalogPage++;render()">Next</button></nav>`:''}
    <p class="muted" style="font-size:11px;margin-top:24px">Prices are illustrative demo values, not live seller prices. Product images are representative category imagery, not verified manufacturer SKU photos. Stock is not connected.</p>
  </div>`;
};


/* Apply consistent image loading to every storefront route after each render. */
const luxeOriginalRender = render;
render = function(...args) {
  luxeOriginalRender.apply(this, args);
  const route = decodeURIComponent(location.hash.slice(1) || "home").split("/")[0];
  const images = document.querySelectorAll("#app img");
  images.forEach((image, index) => {
    image.decoding = "async";
    if (!image.alt) image.alt = "LUXE product image";
    const isPrimaryImage = index === 0 && (route === "product" || route === "cart");
    image.loading = isPrimaryImage ? "eager" : "lazy";
    image.fetchPriority = isPrimaryImage ? "high" : "low";
  });
};
