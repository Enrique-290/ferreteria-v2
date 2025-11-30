// modules/historial.js

window.initModule = function (ctx) {
  const { state, saveState, openPrintWindow } = ctx;

  const inputDesde = document.getElementById("hisDesde");
  const inputHasta = document.getElementById("hisHasta");
  const selectForma = document.getElementById("hisForma");
  const inputCliente = document.getElementById("hisCliente");
  const btnFiltrar = document.getElementById("hisFiltrar");
  const btnLimpiar = document.getElementById("hisLimpiar");
  const tbody = document.getElementById("hisTabla");
  const divDetalle = document.getElementById("hisDetalle");

  let ventasFiltradas = state.ventas.slice().reverse();

  renderTabla();

  btnFiltrar.addEventListener("click", () => {
    aplicarFiltros();
  });
  btnLimpiar.addEventListener("click", () => {
    inputDesde.value = "";
    inputHasta.value = "";
    selectForma.value = "";
    inputCliente.value = "";
    ventasFiltradas = state.ventas.slice().reverse();
    renderTabla();
    divDetalle.textContent = "Selecciona una venta para ver su detalle.";
  });

  function aplicarFiltros() {
    const desde = inputDesde.value || null;
    const hasta = inputHasta.value || null;
    const forma = selectForma.value || "";
    const clienteTxt = (inputCliente.value || "").toLowerCase();

    ventasFiltradas = state.ventas.filter(v => {
      let ok = true;
      const fecha = (v.fecha || "").slice(0, 10);

      if (desde && fecha < desde) ok = false;
      if (hasta && fecha > hasta) ok = false;
      if (forma && v.formaPago !== forma) ok = false;
      if (clienteTxt && !(v.clienteNombre || "").toLowerCase().includes(clienteTxt)) ok = false;

      return ok;
    }).reverse();

    renderTabla();
    divDetalle.textContent = "Selecciona una venta para ver su detalle.";
  }

  function renderTabla() {
    tbody.innerHTML = "";
    if (!ventasFiltradas.length) {
      tbody.innerHTML = "<tr><td colspan='6' class='muted'>No hay ventas con los filtros seleccionados.</td></tr>";
      return;
    }

    ventasFiltradas.forEach(v => {
      const fecha = new Date(v.fecha || Date.now());
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${v.folio}</td>
        <td>${fecha.toLocaleString()}</td>
        <td>${v.clienteNombre}</td>
        <td>${v.formaPago}</td>
        <td>$ ${v.total.toFixed(2)}</td>
        <td>
          <button class="btn btn-outline" data-folio="${v.folio}" data-accion="detalle">👁️</button>
          <button class="btn btn-outline" data-folio="${v.folio}" data-accion="ticket">🖨️</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll("button[data-accion]").forEach(btn => {
      btn.addEventListener("click", () => {
        const folio = btn.dataset.folio;
        const acc = btn.dataset.accion;
        const v = state.ventas.find(ve => ve.folio === folio);
        if (!v) return;
        if (acc === "detalle") {
          mostrarDetalle(v);
        } else if (acc === "ticket") {
          // Reusar función generadora desde ventas.js si está disponible
          if (typeof generarHtmlTicket === "function") {
            const html = generarHtmlTicket(v, state.config);
            openPrintWindow(html);
          } else {
            alert("Función de ticket no disponible en este contexto.");
          }
        }
      });
    });
  }

  function mostrarDetalle(v) {
    const fecha = new Date(v.fecha || Date.now()).toLocaleString();
    const filas = v.items.map(it => `
      <tr>
        <td>${it.cantidad}</td>
        <td>${it.nombre}</td>
        <td>$ ${it.precio.toFixed(2)}</td>
        <td>$ ${it.importe.toFixed(2)}</td>
      </tr>
    `).join("");

    divDetalle.innerHTML = `
      <p><strong>Folio:</strong> ${v.folio}</p>
      <p><strong>Fecha:</strong> ${fecha}</p>
      <p><strong>Cliente:</strong> ${v.clienteNombre}</p>
      <p><strong>Forma de pago:</strong> ${v.formaPago}</p>
      <table class="table" style="margin-top:0.5rem;">
        <thead>
          <tr>
            <th>Cant.</th>
            <th>Producto</th>
            <th>Precio</th>
            <th>Importe</th>
          </tr>
        </thead>
        <tbody>
          ${filas}
        </tbody>
      </table>
      <p style="margin-top:0.5rem; text-align:right;">
        <strong>Subtotal:</strong> $ ${v.subtotal.toFixed(2)}<br/>
        <strong>IVA:</strong> $ ${v.iva.toFixed(2)}<br/>
        <strong>Total:</strong> $ ${v.total.toFixed(2)}
      </p>
    `;
  }
};
