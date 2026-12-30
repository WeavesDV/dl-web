/* Formularios de contacto (.js-contacto): POST al webhook de n8n -> correo. Textos según el idioma de la página. */
(function () {
  "use strict";
  var ENDPOINT = "https://n8n.weavewp.com/webhook/dl-contacto-web";
  var CORREO = "info@divinelightjourney.com";
  var en = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0;
  var T = en ? {
    nombre: "Enter your name.", email: "Check the email address: it does not look valid.",
    mensaje: "Tell us a little more (at least 10 characters).",
    casilla: "Tick the privacy box so that we can reply to you.", enviando: "Sending…",
    ok: function (n, e) { return "Thank you, " + n + ". We have received your message and will reply to " + e + "."; },
    fallo: "It could not be sent. Try again or write to us at "
  } : {
    nombre: "Escribe tu nombre.", email: "Revisa el email: no parece válido.",
    mensaje: "Cuéntanos un poco más (al menos 10 caracteres).",
    casilla: "Marca la casilla de privacidad para que podamos responderte.", enviando: "Enviando…",
    ok: function (n, e) { return "Gracias, " + n + ". Hemos recibido tu mensaje y te responderemos a " + e + "."; },
    fallo: "No se pudo enviar. Inténtalo de nuevo o escríbenos a "
  };
  function aviso(form, msg, ok, conCorreo) {
    var est = form.querySelector(".form-estado");
    if (!est) return;
    est.textContent = msg;
    if (conCorreo) {
      var a = document.createElement("a");
      a.href = "mailto:" + CORREO; a.textContent = CORREO; est.appendChild(a);
    }
    est.hidden = false;
    est.className = "form-estado " + (ok ? "ok" : "err");
    est.setAttribute("role", ok ? "status" : "alert");
  }
  function enviar(form) {
    var d = new FormData(form), v = function (k) { return String(d.get(k) || "").trim(); };
    var nombre = v("nombre"), email = v("email"), mensaje = v("mensaje");
    if (nombre.length < 2) return aviso(form, T.nombre);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return aviso(form, T.email);
    if (mensaje.length < 10) return aviso(form, T.mensaje);
    if (!d.get("consentimiento")) return aviso(form, T.casilla);
    var btn = form.querySelector('button[type="submit"]'), texto = btn.textContent;
    btn.disabled = true; btn.textContent = T.enviando;
    fetch(ENDPOINT, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: nombre, email: email, tema: v("tema"), mensaje: mensaje,
        consentimiento: true, empresa: v("empresa"), origen: location.href })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json().catch(function () { return { ok: true }; });
    }).then(function (j) {
      if (j && j.ok === false) throw new Error("rechazado");
      form.reset();
      aviso(form, T.ok(nombre.split(" ")[0], email), true);
    }).catch(function () { aviso(form, T.fallo, false, true); })
      .then(function () { btn.disabled = false; btn.textContent = texto; });
  }
  [].slice.call(document.querySelectorAll("form.js-contacto")).forEach(function (f) {
    f.addEventListener("submit", function (ev) { ev.preventDefault(); enviar(f); });
  });
})();
