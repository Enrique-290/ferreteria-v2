// modules/dashboard.js

window.initModule = function (ctx) {
  const { state } = ctx;

  const elVentasHoy = document.getElementById("dashVentasHoy");
  const elTicketsHoy = document.getElementById("dashTicketsHoy");
  const elProductosTotal = document.getElementById("dashProductosTotal");
  const elStockBajo = document.getElementById("dashStockBajo");
  const elClientesTotal = document.getElementById("dashClientesTotal");
  const elChartPorDia = document.getElementById("dashChartPorDia");
  const elMetodoPrincipal = document.getElementById("dashMetodoPrincipal");

  const hoyStr = new Date().toISOString().slice(0, 10);

  let ventasHoy = 0;
  let ticketsHoy = 0;

  const porDia = {};
  const metodos = { Efectivo: 0, Tarjeta: 0, Transferencia: 0 };

  state.ventas.forEach(v => {
    const fecha = (v.fecha || "").slice(0, 10);
    const total = v.total || 0;

    porDia[fecha] = (porDia[fecha] || 0) + total;

    if (fecha === hoyStr) {
      ventasHoy += total;
      ticketsHoy += 1;
    }

    const m = v.formaPago || "Efectivo";
    if (metodos[m] === undefined) metodos[m] = 0;
    metodos[m] += 1;
  });

  elVentasHoy.textContent = "$ " + ventasHoy.toFixed(2);
  elTicketsHoy.textContent = ticketsHoy + " tickets";

  const productosTotal = state.productos.length;
  const stockBajo = state.productos.filter(p => typeof p.stockMin === "number" && p.stock <= p.stockMin).length;
  elProductosTotal.textContent = productosTotal;
  elStockBajo.textContent = stockBajo + " con stock bajo";

  elClientesTotal.textContent = state.clientes.length;

  // Ultimos 7 días (incluso si no hubo ventas)
  const dias = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dias.push({ key, label: (d.getDate()) + "/" + (d.getMonth() + 1) });
  }

  elChartPorDia.innerHTML = "";
  const maxValor = Math.max(
    1,
    ...dias.map(d => porDia[d.key] || 0)
  );

  dias.forEach(d => {
    const cont = document.createElement("div");
    cont.className = "bar";
    const valor = porDia[d.key] || 0;
    const altura = (valor / maxValor) * 100;
    cont.style.height = Math.max(5, altura) + "%";
    const span = document.createElement("span");
    span.textContent = d.label;
    cont.appendChild(span);
    elChartPorDia.appendChild(cont);
  });

  // Métodos de pago
  const entries = Object.entries(metodos);
  const totalMetodos = entries.reduce((a, [, v]) => a + v, 0);
  if (totalMetodos === 0) {
    elMetodoPrincipal.textContent = "Sin datos";
  } else {
    const sorted = entries.sort((a, b) => b[1] - a[1]);
    const [metodo, cantidad] = sorted[0];
    const pct = (cantidad / totalMetodos) * 100;
    elMetodoPrincipal.textContent = pct.toFixed(0) + "% " + metodo;
  }
};
