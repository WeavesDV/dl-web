/* REConecta · hora local de las clases.
   Todo se calcula en el navegador: la zona horaria no se guarda ni se envía a ningún sitio. */
(function () {
  var caja = document.querySelector("[data-hora-local]");
  if (!caja || !window.Intl || !Intl.DateTimeFormat) return;
  var sel = caja.querySelector("select"), nota = caja.querySelector(".rc-hora-nota"),
      filas = [].slice.call(caja.querySelectorAll(".rc-hora-clases li")), MADRID = "Europe/Madrid";

  function hora(f, z) {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: z }).format(f);
  }
  /* En América, formato de 12 horas: «1:00–3:00 p. m.» */
  function doce(h) {
    var p = h.split(":"), n = +p[0];
    return [(n % 12 || 12) + ":" + p[1], n < 12 ? "a.\u00a0m." : "p.\u00a0m."];
  }
  function tramo(ini, z) {
    var a = hora(ini, z), b = hora(new Date(ini.getTime() + 72e5), z);
    if (z.indexOf("America/") !== 0) return a + "–" + b + " h";
    a = doce(a); b = doce(b);
    return a[0] + (a[1] === b[1] ? "" : "\u00a0" + a[1]) + "–" + b[0] + "\u00a0" + b[1];
  }
  function dia(ini, z) {
    var t = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: z }).format(ini).replace(",", "");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function pintar(detectada) {
    var z = sel.value, igual = true;
    filas.forEach(function (li) {
      var ini = new Date(li.getAttribute("data-inicio"));
      li.querySelector(".rc-hora-dia").textContent = dia(ini, z);
      li.querySelector(".rc-hora-tramo").textContent = tramo(ini, z);
      if (hora(ini, z) !== hora(ini, MADRID)) igual = false;
    });
    caja.querySelector(".rc-hora-clases").hidden = igual;
    nota.textContent = igual ? "Tu hora coincide con la de Madrid: sirven los horarios indicados."
      : detectada ? "Hora calculada según tu dispositivo. Puedes cambiarla." : "Estos son los horarios para el lugar que has elegido.";
  }

  var mia = "";
  try { mia = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { mia = ""; }
  if (/^America\/(Argentina\/|(Buenos_Aires|Cordoba|Rosario|Mendoza|Jujuy|Catamarca)$)/.test(mia)) mia = "America/Argentina/Buenos_Aires";
  var esta = [].some.call(sel.options, function (o) { return o.value === mia; });
  if (mia && !esta) {
    try {
      var coincide = filas.every(function (li) {
        var ini = new Date(li.getAttribute("data-inicio"));
        return hora(ini, mia) === hora(ini, MADRID);
      });
      if (coincide) { mia = MADRID; throw 0; }   // Bruselas, París, Roma, Berlín…
      sel.insertBefore(new Option("Tu zona horaria", mia), sel.firstChild);
      esta = true;
    } catch (e) { esta = mia === MADRID; }
  }
  sel.value = esta ? mia : MADRID;
  sel.addEventListener("change", function () { pintar(false); });
  pintar(esta);
  caja.querySelector(".rc-hora-consulta").hidden = false;
})();
