// modules/clientes.js

window.initModule = function (ctx) {
  const { state, saveState, nextClienteId } = ctx;

  const form = document.getElementById("cliForm");
  const inputId = document.getElementById("cliId");
  const inputNombre = document.getElementById("cliNombre");
  const inputTelefono = document.getElementById("cliTelefono");
  const inputCorreo = document.getElementById("cliCorreo");
  const btnLimpiar = document.getElementById("cliLimpiar");
  const inputBusqueda = document.getElementById("cliBusqueda");
  const tbody = document.getElementById("cliTabla");

  renderTabla();

  inputBusqueda.addEventListener("input", renderTabla);

  form.addEventListener("submit", e => {
    e.preventDefault();
    const nombre = inputNombre.value.trim();
    const tel = inputTelefono.value.trim();
    const correo = inputCorreo.value.trim();
    if (!nombre) {
      alert("El nombre es obligatorio.");
      return;
    }

    const idExistente = parseInt(inputId.value, 10);
    if (idExistente) {
      const c = state.clientes.find(cl => cl.id === idExistente);
      if (c) {
        c.nombre = nombre;
        c.telefono = tel;
        c.correo = correo;
      }
    } else {
      state.clientes.push({
        id: nextClienteId(),
        nombre,
        telefono: tel,
        correo
      });
    }
    saveState();
    limpiar();
    renderTabla();
  });

  btnLimpiar.addEventListener("click", () => {
    limpiar();
  });

  function limpiar() {
    inputId.value = "";
    inputNombre.value = "";
    inputTelefono.value = "";
    inputCorreo.value = "";
  }

  function renderTabla() {
    const q = (inputBusqueda.value || "").toLowerCase();
    tbody.innerHTML = "";

    const lista = state.clientes.filter(c => {
      const txt = (c.nombre + " " + c.telefono + " " + c.correo).toLowerCase();
      return !q || txt.includes(q);
    });

    if (!lista.length) {
      tbody.innerHTML = "<tr><td colspan='4' class='muted'>No hay clientes.</td></tr>";
      return;
    }

    lista.forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.nombre}</td>
        <td>${c.telefono || ""}</td>
        <td>${c.correo || ""}</td>
        <td>
          <button class="btn btn-outline" data-id="${c.id}" data-accion="edit">✏️</button>
          <button class="btn btn-outline" data-id="${c.id}" data-accion="del">🗑️</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll("button[data-accion]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.id, 10);
        const acc = btn.dataset.accion;
        const c = state.clientes.find(cl => cl.id === id);
        if (!c) return;
        if (acc === "edit") {
          inputId.value = c.id;
          inputNombre.value = c.nombre;
          inputTelefono.value = c.telefono;
          inputCorreo.value = c.correo;
        } else if (acc === "del") {
          if (confirm("¿Borrar cliente?")) {
            state.clientes = state.clientes.filter(cl => cl.id !== id);
            saveState();
            renderTabla();
          }
        }
      });
    });
  }
};
