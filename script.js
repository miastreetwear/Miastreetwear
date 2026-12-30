// ===== Edita aquí tus productos =====
const PRODUCTS = [
  {name:'Body de manga larga', desc:'Color vino tinto. Algodón elástico, cuello redondo y broche inferior.', price:35, sizes:['11-12','12-13','13-14'], img:'body.jpg'},
  {name:'Camiseta Low Battery Mood', desc:'Corte amplio a rayas con estampado frontal.', price:35, sizes:['11-12','12-13','13-14'], img:'camiseta.jpg'},
  {name:'Falda de volados', desc:'Tres capas de volantes y cintura ancha.', price:40, sizes:['11-12','13-14'], img:'falda.jpg'},
  {name:'Suéter London 80', desc:'Cuello en V con franjas en las mangas y mensaje en el pecho.', price:55, sizes:['11-12','12-13','13-14'], img:'sueter.jpg'}
];

const $ = s => document.querySelector(s);
const money = n => '$' + n.toFixed(2);
let cart = [];
try {
  const saved = JSON.parse(localStorage.getItem('mia-cart'));
  if (Array.isArray(saved)) cart = saved.filter(i => PRODUCTS[i.p] && i.qty > 0);
} catch (e) {}

PRODUCTS.forEach((p, i) => {
  const card = document.createElement('article');
  card.innerHTML = `<img src="${p.img}" alt="${p.name}">
    <div class="info"><h3>${p.name}</h3><p>${p.desc}</p><div class="price">${money(p.price)}</div>
    <div class="sizes">${p.sizes.map(s => `<button aria-pressed="false">${s}</button>`).join('')}</div>
    <button class="add">Añadir al carrito</button><div class="msg" role="status"></div></div>`;
  let size = null;
  const msg = card.querySelector('.msg');
  const sizeButtons = card.querySelectorAll('.sizes button');
  sizeButtons.forEach(b => b.onclick = () => {
    size = b.textContent;
    sizeButtons.forEach(x => x.setAttribute('aria-pressed', x === b));
    msg.textContent = '';
  });
  card.querySelector('.add').onclick = () => {
    if (!size) { msg.textContent = 'Elige una talla primero.'; return; }
    const found = cart.find(c => c.p === i && c.size === size);
    found ? found.qty++ : cart.push({p:i, size, qty:1});
    msg.textContent = `Añadido (talla ${size}).`;
    renderCart();
  };
  $('#grid').appendChild(card);
});

function renderCart() {
  const box = $('#cart');
  $('#count').textContent = cart.reduce((t, c) => t + c.qty, 0);
  try { localStorage.setItem('mia-cart', JSON.stringify(cart)); } catch (e) {}
  if (!cart.length) {
    box.textContent = 'Todavía no has añadido nada. Elige una talla y pulsa “Añadir al carrito”.';
    return;
  }
  box.innerHTML = cart.map((c, i) => `<div class="item"><div><b>${PRODUCTS[c.p].name}</b><br>Talla ${c.size} · ${c.qty} × ${money(PRODUCTS[c.p].price)}</div><button data-remove="${i}">Quitar</button></div>`).join('')
    + `<div class="total"><span>Total</span><span>${money(cart.reduce((t, c) => t + c.qty * PRODUCTS[c.p].price, 0))}</span></div>`;
}
$('#cart').onclick = e => {
  const i = e.target.dataset.remove;
  if (i !== undefined) { cart.splice(Number(i), 1); renderCart(); }
};

function go(target) {
  const view = target === 'carrito' ? 'inicio' : target;
  document.querySelectorAll('[data-view]').forEach(s => s.hidden = !s.dataset.view.split(' ').includes(view));
  document.querySelectorAll('nav button').forEach(b =>
    b.dataset.go === target ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('#ptitle').textContent = view === 'productos' ? 'Productos' : 'Algunos productos';
  $('#all').hidden = view === 'productos';
  target === 'carrito' ? $('#carrito').scrollIntoView() : scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
renderCart();
go('inicio');
