// modules/configuracion.js

window.initModule = function (ctx) {
  const { state, saveState, applyThemeFromConfig } = ctx;

  const inputNombre = document.getElementById("cfgNombre");
  const inputRfc = document.getElementById("cfgRfc");
  const inputDireccion = document.getElementById("cfgDireccion");
  const inputTelefono = document.getElementById("cfgTelefono");
  const inputCorreo = document.getElementById("cfgCorreo");
  const inputHorario = document.getElementById("cfgHorario");
  const inputIva = document.getElementById("cfgIva");
  const inputMensajeTicket = document.getElementById("cfgMensajeTicket");
  const inputLogo = document.getElementById("cfgLogo");
  const inputColorPrimary = document.getElementById("cfgColorPrimary");
  const inputColorSidebar = document.getElementById("cfgColorSidebar");
  const inputColorBg = document.getElementById("cfgColorBg");

  const form = document.getElementById("cfgForm");
  const prevNombre = document.getElementById("cfgPreviewNombre");
  const prevDatos = document.getElementById("cfgPreviewDatos");
  const prevTicket = document.getElementById("cfgPreviewTicket");

  let logoTemporal = null;

  // Cargar datos actuales
  const cfg = state.config;
  inputNombre.value = cfg.nombreNegocio || "";
  inputRfc.value = cfg.rfc || "";
  inputDireccion.value = cfg.direccion || "";
  inputTelefono.value = cfg.telefono || "";
  inputCorreo.value = cfg.correo || "";
  inputHorario.value = cfg.horario || "";
  inputIva.value = cfg.ivaDefault ?? 16;
  inputMensajeTicket.value = cfg.mensajeTicket || "";
  inputColorPrimary.value = cfg.tema?.colorPrimary || "#f97316";
  inputColorSidebar.value = cfg.tema?.colorSidebar || "#ffffff";
  inputColorBg.value = cfg.tema?.colorBg || "#f3f4f6";

  actualizarPreview();

  inputLogo.addEventListener("change", () => {
    const file = inputLogo.files[0];
    if (!file) {
      logoTemporal = null;
      return;
    }
    const reader = new FileReader();
    reader.onload = e => {
      logoTemporal = e.target.result;
    };
    reader.readAsDataURL(file);
  });

  form.addEventListener("submit", e => {
    e.preventDefault();

    cfg.nombreNegocio = inputNombre.value.trim() || "Ferretería Local";
    cfg.rfc = inputRfc.value.trim();
    cfg.direccion = inputDireccion.value.trim();
    cfg.telefono = inputTelefono.value.trim();
    cfg.correo = inputCorreo.value.trim();
    cfg.horario = inputHorario.value.trim();
    cfg.ivaDefault = parseFloat(inputIva.value) || 0;
    cfg.mensajeTicket = inputMensajeTicket.value.trim() || "¡Gracias por su compra!";

    cfg.tema = {
      colorPrimary: inputColorPrimary.value || "#f97316",
      colorSidebar: inputColorSidebar.value || "#ffffff",
      colorBg: inputColorBg.value || "#f3f4f6"
    };

    if (logoTemporal !== null) {
      cfg.logoDataUrl = logoTemporal;
    }

    state.config = cfg;
    saveState();
    applyThemeFromConfig();
    actualizarPreview();
    alert("Configuración guardada.");
  });

  function actualizarPreview() {
    const n = cfg.nombreNegocio || "Ferretería Local";
    prevNombre.textContent = n;
    prevDatos.textContent = [
      cfg.direccion || "",
      cfg.telefono ? "Tel: " + cfg.telefono : "",
      cfg.horario ? "Horario: " + cfg.horario : ""
    ].filter(Boolean).join(" | ");

    prevTicket.innerHTML = `
      <strong>${n}</strong><br/>
      ${cfg.direccion || ""}<br/>
      ${cfg.telefono ? "Tel: " + cfg.telefono + "<br/>" : ""}
      ${cfg.horario ? cfg.horario + "<br/>" : ""}
      ------------------------------<br/>
      Ejemplo de ticket<br/>
      ------------------------------<br/>
      ${cfg.mensajeTicket}
    `;
  }
};
