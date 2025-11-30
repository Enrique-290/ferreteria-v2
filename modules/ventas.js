// modules/ventas.js

window.initModule = function (ctx) {
  const { state, saveState, nextTicketFolio, openPrintWindow } = ctx;

  let carrito = []; // {productoId, cantidad, precio}

  const inputBusqueda = document.getElementById("ventasBusqueda");
  const selectCategoria = document.getElementById("ventasCategoria");
  const catalogoCont = document.getElementById("ventasCatalogo");
  const selectCliente = document.getElementById("ventasCliente");
  const selectFormaPago = document.getElementById("ventasFormaPago");
  const tbodyCarrito = document.getElementById("ventasCarritoBody");
  const spanSubtotal = document.getElementById("ventasSubtotal");
  const spanIva = document.getElementById("ventasIva");
  const spanTotal = document.getElementById("ventasTotal");
  const btnVender = document.getElementById("ventasVender");
  const btnCancelar = document.getElementById("ventasCancelar");

  // Cargar combos
  cargarCategorias();
  cargarClientes();
  renderCatalogo();
  renderCarrito();

  inputBusqueda.addEventListener("input", renderCatalogo);
  selectCategoria.addEventListener("change", renderCatalogo);

  btnCancelar.addEventListener("click", () => {
    if (!carrito.length) return;
    if (confirm("¿Cancelar venta actual?")) {
      carrito = [];
      renderCarrito();
    }
  });

  btnVender.addEventListener("click", () => {
    if (!carrito.length) {
      alert("No hay productos en el carrito.");
      return;
    }
    const clienteId = parseInt(selectCliente.value, 10) || null;
    const cliente = state.clientes.find(c => c.id === clienteId) || state.clientes[0] || null;
    const formaPago = selectFormaPago.value || "Efectivo";

    const ivaPct = (state.config.ivaDefault || 0) / 100;
    let subtotal = 0;
    carrito.forEach(item => {
      subtotal += item.precio * item.cantidad;
    });
    const iva = subtotal * ivaPct;
    const total = subtotal + iva;

    // Actualizar stock
    carrito.forEach(item => {
      const p = state.productos.find(pr => pr.id === item.productoId);
      if (p) {
        p.stock = (p.stock || 0) - item.cantidad;
        if (p.stock < 0) p.stock = 0;
      }
    });

    const folio = nextTicketFolio();
    const fecha = new Date().toISOString();

    const venta = {
      id: folio,
      folio,
      fecha,
      clienteId: cliente ? cliente.id : null,
      clienteNombre: cliente ? cliente.nombre : "Mostrador",
      formaPago,
      subtotal,
      iva,
      total,
      items: carrito.map(item => {
        const p = state.productos.find(pr => pr.id === item.productoId);
        return {
          productoId: item.productoId,
          sku: p ? p.sku : "",
          nombre: p ? p.nombre : "Producto",
          cantidad: item.cantidad,
          precio: item.precio,
          importe: item.precio * item.cantidad
        };
      })
    };

    state.ventas.push(venta);
    saveState();

    // Ticket
    const htmlTicket = generarHtmlTicket(venta, state.config);
    openPrintWindow(htmlTicket);

    // Reiniciar carrito y recargar catálogo
    carrito = [];
    renderCarrito();
    renderCatalogo();
    alert("Venta registrada con folio " + folio);
  });

  function cargarCategorias() {
    selectCategoria.innerHTML = '<option value="">Todas</option>';
    state.categorias.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      selectCategoria.appendChild(opt);
    });
  }

  function cargarClientes() {
    selectCliente.innerHTML = "";
    state.clientes.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.nombre || "Cliente";
      selectCliente.appendChild(opt);
    });
  }

  function renderCatalogo() {
    const q = (inputBusqueda.value || "").toLowerCase();
    const cat = selectCategoria.value || "";

    catalogoCont.innerHTML = "";
    const productosFiltrados = state.productos.filter(p => {
      const texto = (p.sku + " " + p.nombre + " " + p.categoria).toLowerCase();
      const okTexto = !q || texto.includes(q);
      const okCat = !cat || p.categoria === cat;
      return okTexto && okCat;
    });

    if (!productosFiltrados.length) {
      catalogoCont.innerHTML = "<p class='muted'>No hay productos que coincidan con la búsqueda.</p>";
      return;
    }

    productosFiltrados.forEach(p => {
      const card = document.createElement("div");
      card.className = "card catalog-card";

      const img = document.createElement("img");
      img.src = p.imagenDataUrl || "https://via.placeholder.com/300x200?text=Producto";
      img.alt = p.nombre;
      card.appendChild(img);

      const nombre = document.createElement("div");
      nombre.textContent = p.nombre;
      nombre.style.fontSize = "0.9rem";
      nombre.style.fontWeight = "600";
      card.appendChild(nombre);

      const sku = document.createElement("div");
      sku.textContent = p.sku;
      sku.className = "muted";
      card.appendChild(sku);

      const stock = document.createElement("div");
      stock.className = "muted";
      stock.textContent = "Stock: " + (p.stock ?? 0);
      card.appendChild(stock);

      const footer = document.createElement("div");
      footer.className = "catalog-card-footer";

      const precio = document.createElement("span");
      precio.className = "precio";
      precio.textContent = "$ " + (p.precio ?? 0).toFixed(2);
      footer.appendChild(precio);

      const btn = document.createElement("button");
      btn.className = "btn btn-primary";
      btn.textContent = "Agregar";
      btn.addEventListener("click", () => {
        agregarAlCarrito(p.id);
      });
      footer.appendChild(btn);

      card.appendChild(footer);

      catalogoCont.appendChild(card);
    });
  }

  function agregarAlCarrito(productoId) {
    const p = state.productos.find(pr => pr.id === productoId);
    if (!p) return;
    if ((p.stock ?? 0) <= 0) {
      alert("Sin stock disponible de este producto.");
      return;
    }

    const idx = carrito.findIndex(i => i.productoId === productoId);
    if (idx >= 0) {
      if (carrito[idx].cantidad + 1 > (p.stock ?? 0)) {
        alert("No hay suficiente stock.");
        return;
      }
      carrito[idx].cantidad += 1;
    } else {
      carrito.push({
        productoId,
        cantidad: 1,
        precio: p.precio ?? 0
      });
    }
    renderCarrito();
  }

  function renderCarrito() {
    tbodyCarrito.innerHTML = "";
    let subtotal = 0;
    carrito.forEach((item, idx) => {
      const p = state.productos.find(pr => pr.id === item.productoId);
      const tr = document.createElement("tr");

      const tdNombre = document.createElement("td");
      tdNombre.textContent = p ? p.nombre : "Producto";
      tr.appendChild(tdNombre);

      const tdCant = document.createElement("td");
      const inputCant = document.createElement("input");
      inputCant.type = "number";
      inputCant.min = "1";
      inputCant.value = item.cantidad;
      inputCant.style.width = "3rem";
      inputCant.addEventListener("change", () => {
        let val = parseInt(inputCant.value, 10);
        if (isNaN(val) || val <= 0) val = 1;
        const stock = p ? (p.stock ?? 0) : 0;
        if (val > stock) {
          alert("No hay suficiente stock.");
          val = stock || 1;
          inputCant.value = val;
        }
        item.cantidad = val;
        renderCarrito();
      });
      tdCant.appendChild(inputCant);
      tr.appendChild(tdCant);

      const tdPrecio = document.createElement("td");
      tdPrecio.textContent = "$ " + (item.precio ?? 0).toFixed(2);
      tr.appendChild(tdPrecio);

      const importe = item.cantidad * (item.precio ?? 0);
      subtotal += importe;

      const tdImporte = document.createElement("td");
      tdImporte.className = "text-right";
      tdImporte.textContent = "$ " + importe.toFixed(2);
      tr.appendChild(tdImporte);

      const tdAcc = document.createElement("td");
      const btnDel = document.createElement("button");
      btnDel.textContent = "🗑️";
      btnDel.className = "btn btn-outline";
      btnDel.addEventListener("click", () => {
        carrito.splice(idx, 1);
        renderCarrito();
      });
      tdAcc.appendChild(btnDel);
      tr.appendChild(tdAcc);

      tbodyCarrito.appendChild(tr);
    });

    const ivaPct = (state.config.ivaDefault || 0) / 100;
    const iva = subtotal * ivaPct;
    const total = subtotal + iva;
    spanSubtotal.textContent = "$ " + subtotal.toFixed(2);
    spanIva.textContent = "$ " + iva.toFixed(2);
    spanTotal.textContent = "$ " + total.toFixed(2);
  }
};

function generarHtmlTicket(venta, config) {
  const negocio = config.nombreNegocio || "Ferretería Local";
  const rfc = config.rfc || "";
  const dir = config.direccion || "";
  const tel = config.telefono || "";
  const horario = config.horario || "";
  const mensaje = config.mensajeTicket || "¡Gracias por su compra!";
  const ivaPct = (config.ivaDefault || 0);

  const fecha = new Date(venta.fecha || Date.now());
  const fechaStr = fecha.toLocaleDateString() + " " + fecha.toLocaleTimeString();

  const filas = venta.items.map(i => {
    return `
      <tr>
        <td>${i.cantidad} x ${i.nombre}</td>
      </tr>
      <tr>
        <td class="text-right">$ ${i.importe.toFixed(2)}</td>
      </tr>
    `;
  }).join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Ticket ${venta.folio}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      margin: 0;
      padding: 0;
    }
    .ticket {
      width: 58mm;
      padding: 4px 8px;
      font-size: 11px;
    }
    .ticket h1 {
      font-size: 13px;
      text-align: center;
      margin: 2px 0;
    }
    .ticket p {
      margin: 1px 0;
      text-align: center;
    }
    .ticket table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 4px;
    }
    .ticket td {
      padding: 1px 0;
    }
    .ticket .text-right {
      text-align: right;
    }
    .ticket .totales {
      margin-top: 4px;
      border-top: 1px dashed #000;
      padding-top: 2px;
    }
    .ticket .totales div {
      display: flex;
      justify-content: space-between;
    }
    .ticket .footer {
      margin-top: 4px;
      border-top: 1px dashed #000;
      padding-top: 2px;
      text-align: center;
    }
    @media print {
      @page {
        margin: 0;
      }
      body {
        margin: 0;
      }
    }
  </style>
</head>
<body>
  <div class="ticket">
    <h1>${negocio}</h1>
    ${rfc ? `<p>RFC: ${rfc}</p>` : ""}
    ${dir ? `<p>${dir}</p>` : ""}
    ${tel ? `<p>Tel: ${tel}</p>` : ""}
    ${horario ? `<p>Horario: ${horario}</p>` : ""}
    <p>------------------------------</p>
    <p>Folio: ${venta.folio}</p>
    <p>Fecha: ${fechaStr}</p>
    <p>Cliente: ${venta.clienteNombre}</p>
    <p>Pago: ${venta.formaPago}</p>
    <p>------------------------------</p>

    <table>
      <tbody>
        ${filas}
      </tbody>
    </table>

    <div class="totales">
      <div><span>Subtotal</span><span>$ ${venta.subtotal.toFixed(2)}</span></div>
      <div><span>IVA ${ivaPct}%</span><span>$ ${venta.iva.toFixed(2)}</span></div>
      <div><strong>Total</strong><strong>$ ${venta.total.toFixed(2)}</strong></div>
    </div>

    <div class="footer">
      <p>${mensaje}</p>
    </div>
  </div>
</body>
</html>
`;
  return html;
}
