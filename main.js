// main.js TPV Ferretería v1 (localStorage)

/**
 * Estado global
 */
const LS_KEY = "tpv_ferreteria_v1_state";

let state = {
  config: {
    nombreNegocio: "Ferretería Local",
    rfc: "",
    direccion: "",
    telefono: "",
    correo: "",
    horario: "Lun - Sáb 9:00 a 19:00",
    ivaDefault: 16,
    mensajeTicket: "¡Gracias por su compra!",
    tema: {
      colorPrimary: "#f97316",
      colorSidebar: "#ffffff",
      colorBg: "#f3f4f6"
    },
    logoDataUrl: null
  },
  categorias: ["Ferretería", "Herramientas", "Electricidad", "Plomería"],
  productos: [],
  clientes: [],
  ventas: [],
  compras: [],
  secuencias: {
    ticket: 1,
    ordenCompra: 1,
    producto: 1,
    cliente: 1
  }
};

// ---------------------------
// Utilidades de estado
// ---------------------------

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) {
      seedDemoData();
      saveState();
      return;
    }
    const data = JSON.parse(raw);
    state = Object.assign({}, state, data);
  } catch (e) {
    console.error("Error cargando estado, usando demo:", e);
    seedDemoData();
    saveState();
  }
}

function saveState() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

/**
 * Datos demo iniciales de productos y clientes
 */
function seedDemoData() {
  state.productos = [
    {
      id: 1,
      sku: "T-0001",
      nombre: "Tornillo 1/4\" x 2\"",
      categoria: "Ferretería",
      precio: 2.5,
      costo: 1.0,
      stock: 500,
      stockMin: 100,
      imagenDataUrl: null
    },
    {
      id: 2,
      sku: "M-0010",
      nombre: "Martillo carpintero 16oz",
      categoria: "Herramientas",
      precio: 180,
      costo: 110,
      stock: 25,
      stockMin: 5,
      imagenDataUrl: null
    },
    {
      id: 3,
      sku: "P-0005",
      nombre: "Pintura vinílica blanca 19 L",
      categoria: "Ferretería",
      precio: 1250,
      costo: 900,
      stock: 8,
      stockMin: 2,
      imagenDataUrl: null
    },
    {
      id: 4,
      sku: "C-0003",
      nombre: "Cinta aislante negra 18mm",
      categoria: "Electricidad",
      precio: 18,
      costo: 8,
      stock: 120,
      stockMin: 30,
      imagenDataUrl: null
    }
  ];
  state.clientes = [
    { id: 1, nombre: "Mostrador", telefono: "", correo: "" },
    { id: 2, nombre: "Construcciones López", telefono: "5512345678", correo: "contacto@construccioneslopez.mx" }
  ];
  state.secuencias.ticket = 1;
  state.secuencias.ordenCompra = 1;
  state.secuencias.producto = 5;
  state.secuencias.cliente = 3;
}

/**
 * Helpers
 */
function nextTicketFolio() {
  const n = state.secuencias.ticket++;
  saveState();
  return "V-" + String(n).padStart(5, "0");
}
function nextOrdenFolio() {
  const n = state.secuencias.ordenCompra++;
  saveState();
  return "OC-" + String(n).padStart(5, "0");
}
function nextProductoId() {
  return state.secuencias.producto++;
}
function nextClienteId() {
  return state.secuencias.cliente++;
}

function findProductoById(id) {
  return state.productos.find(p => p.id === id);
}
function findClienteById(id) {
  return state.clientes.find(c => c.id === id);
}

function applyThemeFromConfig() {
  const root = document.documentElement;
  const t = state.config.tema || {};
  if (t.colorPrimary) root.style.setProperty("--color-primary", t.colorPrimary);
  if (t.colorSidebar) root.style.setProperty("--color-sidebar", t.colorSidebar);
  if (t.colorBg) root.style.setProperty("--color-bg", t.colorBg);

  // Logo e info negocio
  const sidebarLogoImg = document.getElementById("sidebarLogoImg");
  const sidebarLogoFallback = document.getElementById("sidebarLogoFallback");
  const sidebarTitle = document.getElementById("sidebarTitle");
  const topbarTitle = document.getElementById("topbarTitle");
  const topbarBusinessShort = document.getElementById("topbarBusinessShort");

  if (state.config.logoDataUrl) {
    sidebarLogoImg.src = state.config.logoDataUrl;
    sidebarLogoImg.style.display = "block";
    sidebarLogoFallback.style.display = "none";
  } else {
    sidebarLogoImg.style.display = "none";
    sidebarLogoFallback.style.display = "block";
  }

  const nombre = state.config.nombreNegocio || "Ferretería Local";
  sidebarTitle.textContent = nombre;
  topbarTitle.textContent = nombre;
  topbarBusinessShort.textContent = nombre;
}

// ---------------------------
// Navegación modular
// ---------------------------

const MODULES = {
  dashboard: {
    html: "modules/dashboard.html",
    css: "modules/dashboard.css",
    js: "modules/dashboard.js",
    title: "Dashboard"
  },
  ventas: {
    html: "modules/ventas.html",
    css: "modules/ventas.css",
    js: "modules/ventas.js",
    title: "Ventas"
  },
  inventario: {
    html: "modules/inventario.html",
    css: "modules/inventario.css",
    js: "modules/inventario.js",
    title: "Inventario"
  },
  compras: {
    html: "modules/compras.html",
    css: "modules/compras.css",
    js: "modules/compras.js",
    title: "Compras"
  },
  clientes: {
    html: "modules/clientes.html",
    css: "modules/clientes.css",
    js: "modules/clientes.js",
    title: "Clientes"
  },
  historial: {
    html: "modules/historial.html",
    css: "modules/historial.css",
    js: "modules/historial.js",
    title: "Historial"
  },
  reportes: {
    html: "modules/reportes.html",
    css: "modules/reportes.css",
    js: "modules/reportes.js",
    title: "Reportes"
  },
  configuracion: {
    html: "modules/configuracion.html",
    css: "modules/configuracion.css",
    js: "modules/configuracion.js",
    title: "Configuración"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  applyThemeFromConfig();

  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const menuItems = document.querySelectorAll(".menu-item");
  const mainContent = document.getElementById("main-content");
  const topbarModuleName = document.getElementById("topbarModuleName");

  // Plegar / desplegar sidebar
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
  });

  // Click en menú
  menuItems.forEach(btn => {
    btn.addEventListener("click", () => {
      const moduleName = btn.dataset.module;
      if (!MODULES[moduleName]) return;

      menuItems.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      topbarModuleName.textContent = MODULES[moduleName].title;
      loadModule(moduleName, mainContent);
    });
  });

  // Cargar módulo inicial
  loadModule("dashboard", mainContent);
});

/**
 * Carga un módulo: HTML + CSS + JS
 */
function loadModule(moduleName, container) {
  const mod = MODULES[moduleName];
  if (!mod) return;

  fetch(mod.html)
    .then(res => {
      if (!res.ok) throw new Error("No se pudo cargar el módulo HTML");
      return res.text();
    })
    .then(html => {
      container.innerHTML = html;
      setModuleCSS(mod.css);
      setModuleJS(mod.js);
    })
    .catch(err => {
      console.error(err);
      container.innerHTML =
        "<p style='color:red;font-size:0.85rem;'>Error al cargar el módulo.</p>";
    });
}

function setModuleCSS(href) {
  let link = document.getElementById("module-style");
  if (!link) {
    link = document.createElement("link");
    link.id = "module-style";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  link.href = href;
}

function setModuleJS(src) {
  let oldScript = document.getElementById("module-script");
  if (oldScript) oldScript.remove();

  const script = document.createElement("script");
  script.id = "module-script";
  script.src = src;
  script.onload = () => {
    if (typeof window.initModule === "function") {
      window.initModule({
        state,
        saveState,
        applyThemeFromConfig,
        nextTicketFolio,
        nextOrdenFolio,
        nextProductoId,
        nextClienteId,
        findProductoById,
        findClienteById,
        exportToCsv,
        openPrintWindow,
      });
    }
  };
  document.body.appendChild(script);
}

// ---------------------------
// Utilidades generales para módulos
// ---------------------------

/**
 * Genera un CSV simple y fuerza descarga.
 * rows: array de arrays (filas/columnas)
 * filename: string
 */
function exportToCsv(rows, filename) {
  const processVal = (val) => {
    if (val === null || val === undefined) return "";
    const s = String(val);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };

  const csvContent = rows.map(r => r.map(processVal).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "reporte.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Abre una ventana nueva con HTML y lanza print.
 */
function openPrintWindow(html) {
  const win = window.open("", "_blank");
  if (!win) {
    alert("El navegador bloqueó la ventana de impresión. Permite popups para esta página.");
    return;
  }
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}
