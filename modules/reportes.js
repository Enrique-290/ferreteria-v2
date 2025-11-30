// modules/reportes.js

window.initModule = function (ctx) {
  const { state, exportToCsv, openPrintWindow } = ctx;

  const inputDesde = document.getElementById("repDesde");
  const inputHasta = document.getElementById("repHasta");
  const inputCliente = document.getElementById("repCliente");
  const inputProducto = document.getElementById("repProducto");
  const selectForma = document.getElementById("repForma");
  const btnAplicar = document.getElementById("repAplicar");
  const ulResumen = document.getElementById("repResumen");
  const tbodyProd = document.getElementById("repTablaProductos");
  const btnCsv = document.getElementById("repExportCsv");
  const btnImprimir = document.getElementById("repImprimir");

  let ventasFiltradas = [];

  btnAplicar.addEventListener("click", () => {
    aplicarFiltros();
  });

  btnCsv.addEventListener("click", () => {
    if (!ventasFiltradas.length) {
      alert("No hay datos con los filtros actuales.");
      return;
    }
    const rows = [];
    rows.push(["Folio", "Fecha", "Cliente", "Forma de pago", "SKU", "Producto", "Cantidad", "Precio", "Importe"]);
    ventasFiltradas.forEach(v => {
      v.items.forEach(it => {
        rows.push([
          v.folio,
          v.fecha,
          v.clienteNombre,
          v.formaPago,
          it.sku,
          it.nombre,
          it.cantidad,
          it.precio,
          it.importe
        ]);
      });
    });
    exportToCsv(rows, "reporte_ventas.csv");
  });

  btnImprimir.addEventListener("click", () => {
    if (!ventasFiltradas.length) {
      alert("No hay datos con los filtros actuales.");
      return;
    }
    const html = generarHtmlReporte(ventasFiltradas, state.config);
    openPrintWindow(html);
  });

  // Inicial
  aplicarFiltros();

  function aplicarFiltros() {
    const desde = inputDesde.value || null;
    const hasta = inputHasta.value || null;
    const cli = (inputCliente.value || "").toLowerCase();
    const prod = (inputProducto.value || "").toLowerCase();
    const forma = selectForma.value || "";

    ventasFiltradas = state.ventas.filter(v => {
      let ok = true;
      const fecha = (v.fecha || "").slice(0, 10);

      if (desde && fecha < desde) ok = false;
      if (hasta && fecha > hasta) ok = false;
      if (forma && v.formaPago !== forma) ok = false;
      if (cli && !(v.clienteNombre || "").toLowerCase().includes(cli)) ok = false;

      if (prod) {
        const matchProd = v.items.some(it => {
          const txt = (it.nombre + " " + it.sku).toLowerCase();
          return txt.includes(prod);
        });
        if (!matchProd) ok = false;
      }

      return ok;
    });

    renderResumen();
    renderProductos();
  }

  function renderResumen() {
    ulResumen.innerHTML = "";
    if (!ventasFiltradas.length) {
      ulResumen.innerHTML = "<li>No hay ventas con los filtros actuales.</li>";
      return;
    }

    const totalVentas = ventasFiltradas.length;
    const totalImporte = ventasFiltradas.reduce((a, v) => a + (v.total || 0), 0);
    const unidadesTotales = ventasFiltradas.reduce((a, v) => {
      return a + v.items.reduce((b, it) => b + it.cantidad, 0);
    }, 0);

    ulResumen.innerHTML = `
      <li>Total de ventas: <strong>${totalVentas}</strong></li>
      <li>Importe total vendido: <strong>$ ${totalImporte.toFixed(2)}</strong></li>
      <li>Unidades vendidas: <strong>${unidadesTotales}</strong></li>
    `;
  }

  function renderProductos() {
    tbodyProd.innerHTML = "";
    if (!ventasFiltradas.length) {
      tbodyProd.innerHTML = "<tr><td colspan='4' class='muted'>Sin datos.</td></tr>";
      return;
    }

    const mapa = {};
    ventasFiltradas.forEach(v => {
      v.items.forEach(it => {
        const key = it.sku + "|" + it.nombre;
        if (!mapa[key]) {
          mapa[key] = { sku: it.sku, nombre: it.nombre, unidades: 0, total: 0 };
        }
        mapa[key].unidades += it.cantidad;
        mapa[key].total += it.importe;
      });
    });

    const lista = Object.values(mapa).sort((a, b) => b.total - a.total);

    lista.forEach(p => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.sku}</td>
        <td>${p.nombre}</td>
        <td>${p.unidades}</td>
        <td>$ ${p.total.toFixed(2)}</td>
      `;
      tbodyProd.appendChild(tr);
    });
  }
};

function generarHtmlReporte(ventas, config) {
  const negocio = config.nombreNegocio || "Ferretería Local";
  const desde = ventas.length ? ventas[ventas.length - 1].fecha : "";
  const hasta = ventas.length ? ventas[0].fecha : "";

  const filas = ventas.map(v => {
    const fecha = new Date(v.fecha || Date.now()).toLocaleString();
    const productos = v.items.map(it => `${it.cantidad} x ${it.nombre}`).join(" / ");
    return `
      <tr>
        <td>${v.folio}</td>
        <td>${fecha}</td>
        <td>${v.clienteNombre}</td>
        <td>${v.formaPago}</td>
        <td>$ ${v.total.toFixed(2)}</td>
        <td>${productos}</td>
      </tr>
    `;
  }).join("");

  const totalImporte = ventas.reduce((a, v) => a + (v.total || 0), 0);
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Reporte de ventas</title>
  <style>
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 20px; font-size: 12px; }
    h1 { margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #111827; padding: 4px; }
    th { background:#e5e7eb; }
    @media print { @page { margin: 10mm; } }
  </style>
</head>
<body>
  <h1>Reporte de ventas - ${negocio}</h1>
  ${desde && hasta ? `<div>Periodo: ${desde} a ${hasta}</div>` : ""}
  <div>Total vendido: <strong>$ ${totalImporte.toFixed(2)}</strong></div>
  <table>
    <thead>
      <tr>
        <th>Folio</th>
        <th>Fecha</th>
        <th>Cliente</th>
        <th>Forma de pago</th>
        <th>Total</th>
        <th>Detalle</th>
      </tr>
    </thead>
    <tbody>
      ${filas}
    </tbody>
  </table>
</body>
</html>
`;
  return html;
}
