// modules/inventario.js

window.initModule = function (ctx) {
  const { state, saveState, nextProductoId } = ctx;

  const form = document.getElementById("invForm");
  const inputId = document.getElementById("invId");
  const inputSku = document.getElementById("invSku");
  const inputNombre = document.getElementById("invNombre");
  const selectCategoria = document.getElementById("invCategoria");
  const inputNuevaCat = document.getElementById("invNuevaCat");
  const inputPrecio = document.getElementById("invPrecio");
  const inputCosto = document.getElementById("invCosto");
  const inputStock = document.getElementById("invStock");
  const inputStockMin = document.getElementById("invStockMin");
  const inputImagen = document.getElementById("invImagen");
  const btnLimpiar = document.getElementById("invLimpiar");
  const inputBusqueda = document.getElementById("invBusqueda");
  const catalogo = document.getElementById("invCatalogo");

  let imagenTemporal = null;

  cargarCategorias();
  renderCatalogo();

  inputBusqueda.addEventListener("input", renderCatalogo);

  inputImagen.addEventListener("change", () => {
    const file = inputImagen.files[0];
    if (!file) {
      imagenTemporal = null;
      return;
    }
    const reader = new FileReader();
    reader.onload = e => {
      imagenTemporal = e.target.result;
    };
    reader.readAsDataURL(file);
  });

  form.addEventListener("submit", e => {
    e.preventDefault();

    const sku = inputSku.value.trim();
    const nombre = inputNombre.value.trim();
    let categoria = selectCategoria.value || "";
    const nuevaCat = inputNuevaCat.value.trim();

    if (!sku || !nombre) {
      alert("SKU y nombre son obligatorios.");
      return;
    }

    if (nuevaCat) {
      categoria = nuevaCat;
      if (!state.categorias.includes(nuevaCat)) {
        state.categorias.push(nuevaCat);
      }
    } else if (!categoria) {
      categoria = "General";
      if (!state.categorias.includes("General")) state.categorias.push("General");
    }

    const precio = parseFloat(inputPrecio.value) || 0;
    const costo = parseFloat(inputCosto.value) || 0;
    const stock = parseInt(inputStock.value, 10) || 0;
    const stockMin = parseInt(inputStockMin.value, 10) || 0;

    const idExistente = parseInt(inputId.value, 10);
    if (idExistente) {
      const p = state.productos.find(pr => pr.id === idExistente);
      if (p) {
        p.sku = sku;
        p.nombre = nombre;
        p.categoria = categoria;
        p.precio = precio;
        p.costo = costo;
        p.stock = stock;
        p.stockMin = stockMin;
        if (imagenTemporal !== null) {
          p.imagenDataUrl = imagenTemporal;
        }
      }
    } else {
      const nuevo = {
        id: nextProductoId(),
        sku,
        nombre,
        categoria,
        precio,
        costo,
        stock,
        stockMin,
        imagenDataUrl: imagenTemporal
      };
      state.productos.push(nuevo);
    }

    imagenTemporal = null;
    inputImagen.value = "";
    inputNuevaCat.value = "";

    saveState();
    cargarCategorias();
    renderCatalogo();
    limpiarFormulario();
  });

  btnLimpiar.addEventListener("click", () => {
    limpiarFormulario();
  });

  function limpiarFormulario() {
    inputId.value = "";
    inputSku.value = "";
    inputNombre.value = "";
    selectCategoria.value = "";
    inputNuevaCat.value = "";
    inputPrecio.value = "";
    inputCosto.value = "";
    inputStock.value = "";
    inputStockMin.value = "";
    inputImagen.value = "";
    imagenTemporal = null;
  }

  function cargarCategorias() {
    selectCategoria.innerHTML = '<option value="">Selecciona</option>';
    state.categorias.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      selectCategoria.appendChild(opt);
    });
  }

  function renderCatalogo() {
    const q = (inputBusqueda.value || "").toLowerCase();
    catalogo.innerHTML = "";

    const lista = state.productos.filter(p => {
      const txt = (p.sku + " " + p.nombre + " " + p.categoria).toLowerCase();
      return !q || txt.includes(q);
    });

    if (!lista.length) {
      catalogo.innerHTML = "<p class='muted'>No hay productos registrados.</p>";
      return;
    }

    lista.forEach(p => {
      const card = document.createElement("div");
      card.className = "card catalog-card";

      const img = document.createElement("img");
      img.src = p.imagenDataUrl || "https://via.placeholder.com/300x200?text=Producto";
      img.alt = p.nombre;
      card.appendChild(img);

      const header = document.createElement("div");
      header.className = "inv-card-header";
      const nombre = document.createElement("div");
      nombre.textContent = p.nombre;
      nombre.style.fontSize = "0.9rem";
      nombre.style.fontWeight = "600";

      const badges = document.createElement("div");
      badges.className = "inv-badges";
      const chipSku = document.createElement("span");
      chipSku.className = "chip";
      chipSku.textContent = p.sku;
      badges.appendChild(chipSku);

      const chipCat = document.createElement("span");
      chipCat.className = "chip";
      chipCat.textContent = p.categoria;
      badges.appendChild(chipCat);

      header.appendChild(nombre);
      header.appendChild(badges);
      card.appendChild(header);

      const stock = document.createElement("div");
      stock.className = "muted";
      let textoStock = "Stock: " + (p.stock ?? 0);
      if (typeof p.stockMin === "number" && p.stock <= p.stockMin) {
        textoStock += " (Bajo)";
      }
      stock.textContent = textoStock;
      card.appendChild(stock);

      const footer = document.createElement("div");
      footer.className = "catalog-card-footer";

      const precio = document.createElement("span");
      precio.className = "precio";
      precio.textContent = "$ " + (p.precio ?? 0).toFixed(2);
      footer.appendChild(precio);

      const contBtns = document.createElement("div");
      contBtns.style.display = "flex";
      contBtns.style.gap = "0.25rem";

      const btnEdit = document.createElement("button");
      btnEdit.className = "btn btn-outline";
      btnEdit.textContent = "✏️";
      btnEdit.title = "Editar";
      btnEdit.addEventListener("click", () => {
        cargarEnFormulario(p);
      });
      contBtns.appendChild(btnEdit);

      const btnDel = document.createElement("button");
      btnDel.className = "btn btn-outline";
      btnDel.textContent = "🗑️";
      btnDel.title = "Borrar";
      btnDel.addEventListener("click", () => {
        if (confirm("¿Borrar producto?")) {
          state.productos = state.productos.filter(pr => pr.id !== p.id);
          saveState();
          renderCatalogo();
        }
      });
      contBtns.appendChild(btnDel);

      footer.appendChild(contBtns);
      card.appendChild(footer);

      catalogo.appendChild(card);
    });
  }

  function cargarEnFormulario(p) {
    inputId.value = p.id;
    inputSku.value = p.sku;
    inputNombre.value = p.nombre;
    selectCategoria.value = p.categoria;
    inputNuevaCat.value = "";
    inputPrecio.value = p.precio;
    inputCosto.value = p.costo;
    inputStock.value = p.stock;
    inputStockMin.value = p.stockMin;
    inputImagen.value = "";
    imagenTemporal = null;
  }
};
