// ===== Edita aquí tus productos =====
const PRODUCTS = window.MIA_PRODUCTS;

// ===== Completa aquí tus métodos de pago y tu WhatsApp =====
// Usa el teléfono de WhatsApp en formato internacional, solo números (por ejemplo: 584121234567).
const PAYMENT_CONFIG = {
  whatsappPhone: '584128731016',
  receiptEmail: '[tu correo]',
  methods: [
    {
      name: 'Pago móvil',
      instructions: [
        'Abre la app de tu banco y entra en Pago móvil.',
        'Ingresa el monto en bolívares que te confirmemos.',
        'Coloca los datos de abajo y confirma.'
      ],
      details: [['Banco', '[Tu banco]'], ['Teléfono', '[Teléfono de Pago móvil]'], ['Cédula o RIF', '[Cédula o RIF]']]
    },
    {
      name: 'Transferencia',
      instructions: [
        'Haz una transferencia desde tu banco al número de cuenta.',
        'Usa tu nombre como referencia y guarda el comprobante.'
      ],
      details: [['Banco', '[Tu banco]'], ['Cuenta', '[Número de cuenta]'], ['Titular', '[Nombre del titular]'], ['Cédula o RIF', '[Cédula o RIF]']]
    },
    {
      name: 'Zelle',
      instructions: ['Envía el monto en dólares al correo de abajo y guarda la confirmación.'],
      details: [['Correo', '[Correo de Zelle]']]
    },
    {
      name: 'Efectivo',
      instructions: ['Elige pagar en efectivo al recibir tu pedido. Confirma con nosotros la entrega antes de pagar.'],
      details: []
    }
  ]
};

const $ = s => document.querySelector(s);
const money = n => '$' + n.toFixed(2);
let cart = [];
try {
  const saved = JSON.parse(localStorage.getItem('mia-cart'));
  if (Array.isArray(saved)) cart = saved.filter(i => PRODUCTS[i.p] && i.qty > 0);
} catch (e) {}

PAYMENT_CONFIG.methods.forEach(method => {
  const card = document.createElement('div');
  card.className = 'payment-card';
  const title = document.createElement('h3');
  title.textContent = method.name;
  card.appendChild(title);
  const instructions = document.createElement('ol');
  method.instructions.forEach(instruction => {
    const item = document.createElement('li');
    item.textContent = instruction;
    instructions.appendChild(item);
  });
  card.appendChild(instructions);
  if (method.details.length) {
    const details = document.createElement('div');
    details.className = 'payment-details';
    method.details.forEach(([label, value]) => {
      const line = document.createElement('p');
      line.textContent = `${label}: ${value}`;
      details.appendChild(line);
    });
    card.appendChild(details);
  }
  $('#payment-methods').appendChild(card);
});
$('#receipt-email').textContent = PAYMENT_CONFIG.receiptEmail;
const whatsappPhone = PAYMENT_CONFIG.whatsappPhone.replace(/\D/g, '');
const whatsappOrder = $('#whatsapp-order');
const whatsappHelp = $('#whatsapp-help');
if (/^\d{10,15}$/.test(whatsappPhone)) {
  whatsappOrder.href = `https://wa.me/${whatsappPhone}`;
  whatsappOrder.setAttribute('aria-disabled', 'false');
  whatsappHelp.textContent = 'Al continuar, se abrirá WhatsApp con el resumen del pedido para que lo envíes.';
} else {
  whatsappHelp.textContent = 'Para activar WhatsApp, reemplaza whatsappPhone en PAYMENT_CONFIG por tu número con código de país, solo números.';
}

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
    + `<div class="total"><span>Total</span><span>${money(cart.reduce((t, c) => t + c.qty * PRODUCTS[c.p].price, 0))}</span></div>`
    + '<button class="checkout" data-checkout>Continuar al pago</button>';
}
$('#cart').onclick = e => {
  if (e.target.closest('[data-checkout]')) { go('pago'); return; }
  const i = e.target.dataset.remove;
  if (i !== undefined) { cart.splice(Number(i), 1); renderCart(); }
};

$('#whatsapp-order').onclick = e => {
  if (!cart.length || !/^\d{10,15}$/.test(whatsappPhone)) {
    e.preventDefault();
    return;
  }
  const lines = cart.map((c, index) => {
    const product = PRODUCTS[c.p];
    const subtotal = c.qty * product.price;
    return `${index + 1}. ${product.name}\n   • Talla: ${c.size}\n   • Cantidad: ${c.qty}\n   • Precio unitario: ${money(product.price)}\n   • Subtotal: ${money(subtotal)}`;
  });
  const total = cart.reduce((sum, c) => sum + c.qty * PRODUCTS[c.p].price, 0);
  const message = [
    '¡Hola, Mia Streetwear! ✨',
    'Quisiera confirmar el siguiente pedido:',
    '',
    ...lines,
    '',
    `🛍️ Total de productos (sin envío): ${money(total)}`,
    '',
    'Por favor, confirmen la disponibilidad y el costo del envío.',
    '',
    'Mis datos:',
    '• Nombre: [Escribe tu nombre]',
    '• Ciudad y dirección de entrega: [Escribe tu ubicación]',
    '• Método de pago: [Indica tu método de pago]',
    '',
    '¡Muchas gracias! 💛'
  ].join('\n');
  whatsappOrder.href = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;
};

function go(target) {
  const view = target === 'carrito' ? 'inicio' : target;
  document.querySelectorAll('[data-view]').forEach(s => s.hidden = !s.dataset.view.split(' ').includes(view));
  document.querySelectorAll('nav button').forEach(b =>
    b.dataset.go === target ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('#ptitle').textContent = view === 'productos' ? 'Productos' : 'Algunos productos';
  $('#all').hidden = view !== 'inicio';
  target === 'carrito' ? $('#carrito').scrollIntoView() : scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
renderCart();
go('inicio');
