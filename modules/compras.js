// modules/compras.js

window.initModule = function (ctx) {
  const { state, saveState, nextOrdenFolio, openPrintWindow } = ctx;

  const inputProveedor = document.getElementById("ocProveedor");
  const inputTelefono = document.getElementById("ocTelefono");
  const inputCondPago = document.getElementById("ocCondPago");
  const inputCondEntrega = document.getElementById("ocCondEntrega");
  const inputDesc = document.getElementById("ocDesc");
  const inputCant = document.getElementById("ocCant");
  const inputPrecioUnit = document.getElementById("ocPrecioUnit");
  const btnAgregarItem = document.getElementById("ocAgregarItem");
  const tbody = document.getElementById("ocBody");
  const spanTotal = document.getElementById("ocTotal");
  const btnGuardar = document.getElementById("ocGuardar");
  const btnCancelar = document.getElementById("ocCancelar");
  const tbodyHist = document.getElementById("ocHistorial");

  let items = [];

  renderHistorial();
  renderItems();

  btnAgregarItem.addEventListener("click", () => {
    const desc = inputDesc.value.trim();
    const cant = parseFloat(inputCant.value) || 0;
    const precio = parseFloat(inputPrecioUnit.value) || 0;
    if (!desc || cant <= 0 || precio < 0) {
      alert("Completa descripción, cantidad y precio.");
      return;
    }
    items.push({
      descripcion: desc,
      cantidad: cant,
      precioUnitario: precio,
      total: cant * precio
    });
    inputDesc.value = "";
    inputCant.value = "";
    inputPrecioUnit.value = "";
    renderItems();
  });

  btnCancelar.addEventListener("click", () => {
    if (!items.length && !inputProveedor.value && !inputTelefono.value) return;
    if (confirm("¿Limpiar orden de compra actual?")) {
      limpiarFormulario();
    }
  });

  btnGuardar.addEventListener("click", () => {
    if (!inputProveedor.value.trim()) {
      alert("Escribe el nombre del proveedor.");
      return;
    }
    if (!items.length) {
      alert("Agrega al menos un producto a la orden.");
      return;
    }
    const total = items.reduce((a, it) => a + it.total, 0);
    const folio = nextOrdenFolio();
    const fecha = new Date().toISOString();

    const orden = {
      id: folio,
      folio,
      fecha,
      proveedor: inputProveedor.value.trim(),
      telefono: inputTelefono.value.trim(),
      condPago: inputCondPago.value.trim(),
      condEntrega: inputCondEntrega.value.trim(),
      items: items.map(it => ({ ...it })),
      total
    };

    state.compras.push(orden);
    saveState();
    renderHistorial();

    const html = generarHtmlOrdenCompra(orden, state.config);
    openPrintWindow(html);

    limpiarFormulario();
    alert("Orden de compra guardada con folio " + folio);
  });

  function renderItems() {
    tbody.innerHTML = "";
    let total = 0;
    items.forEach((it, idx) => {
      total += it.total;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${it.descripcion}</td>
        <td>${it.cantidad}</td>
        <td>$ ${it.precioUnitario.toFixed(2)}</td>
        <td class="text-right">$ ${it.total.toFixed(2)}</td>
        <td><button class="btn btn-outline" data-idx="${idx}">🗑️</button></td>
      `;
      tbody.appendChild(tr);
    });
    spanTotal.textContent = "$ " + total.toFixed(2);

    tbody.querySelectorAll("button[data-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.idx, 10);
        items.splice(idx, 1);
        renderItems();
      });
    });
  }

  function limpiarFormulario() {
    inputProveedor.value = "";
    inputTelefono.value = "";
    inputCondPago.value = "";
    inputCondEntrega.value = "";
    inputDesc.value = "";
    inputCant.value = "";
    inputPrecioUnit.value = "";
    items = [];
    renderItems();
  }

  function renderHistorial() {
    tbodyHist.innerHTML = "";
    state.compras
      .slice()
      .sort((a, b) => (a.fecha || "").localeCompare(b.fecha || ""))
      .reverse()
      .forEach(oc => {
        const fecha = new Date(oc.fecha || Date.now());
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${oc.folio}</td>
          <td>${fecha.toLocaleDateString()}</td>
          <td>${oc.proveedor}</td>
          <td>$ ${oc.total.toFixed(2)}</td>
          <td><button class="btn btn-outline" data-folio="${oc.folio}">🖨️</button></td>
        `;
        tbodyHist.appendChild(tr);
      });

    tbodyHist.querySelectorAll("button[data-folio]").forEach(btn => {
      btn.addEventListener("click", () => {
        const folio = btn.dataset.folio;
        const oc = state.compras.find(o => o.folio === folio);
        if (!oc) return;
        const html = generarHtmlOrdenCompra(oc, state.config);
        openPrintWindow(html);
      });
    });
  }
};

function generarHtmlOrdenCompra(oc, config) {
  const negocio = config.nombreNegocio || "Ferretería Local";
  const rfc = config.rfc || "";
  const dir = config.direccion || "";
  const tel = config.telefono || "";
  const correo = config.correo || "";
  const fecha = new Date(oc.fecha || Date.now()).toLocaleString();

  const filas = oc.items.map(it => `
    <tr>
      <td>${it.descripcion}</td>
      <td>${it.cantidad}</td>
      <td>$ ${it.precioUnitario.toFixed(2)}</td>
      <td>$ ${it.total.toFixed(2)}</td>
    </tr>
  `).join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${oc.folio}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      margin: 20px;
      font-size: 13px;
    }
    h1, h2 {
      margin: 4px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    th, td {
      border: 1px solid #111827;
      padding: 4px;
    }
    th {
      background: #e5e7eb;
    }
    .header-grid {
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }
    .section {
      margin-top: 10px;
    }
    @media print {
      @page { margin: 10mm; }
    }
  </style>
</head>
<body>
  <h1>Orden de compra</h1>
  <div class="header-grid">
    <div>
      <h2>${negocio}</h2>
      ${rfc ? `<div>RFC: ${rfc}</div>` : ""}
      ${dir ? `<div>${dir}</div>` : ""}
      ${tel ? `<div>Tel: ${tel}</div>` : ""}
      ${correo ? `<div>${correo}</div>` : ""}
    </div>
    <div>
      <div><strong>Folio:</strong> ${oc.folio}</div>
      <div><strong>Fecha:</strong> ${fecha}</div>
    </div>
  </div>

  <div class="section">
    <strong>Proveedor:</strong> ${oc.proveedor}<br/>
    ${oc.telefono ? `<strong>Teléfono:</strong> ${oc.telefono}<br/>` : ""}
    ${oc.condPago ? `<strong>Condiciones de pago:</strong> ${oc.condPago}<br/>` : ""}
    ${oc.condEntrega ? `<strong>Condiciones de entrega:</strong> ${oc.condEntrega}<br/>` : ""}
  </div>

  <table>
    <thead>
      <tr>
        <th>Descripción</th>
        <th>Cant.</th>
        <th>Precio unitario</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      ${filas}
    </tbody>
  </table>

  <div class="section" style="text-align:right;">
    <strong>Total orden: $ ${oc.total.toFixed(2)}</strong>
  </div>
</body>
</html>
`;
  return html;
}
