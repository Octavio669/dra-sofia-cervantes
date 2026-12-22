/* Dra. Sofia Cervantes — comportamiento del sitio */
(() => {
  'use strict';

  /* ========== CONTENIDO EDITABLE ========== */

  const WHATSAPP = '584148838943';

  // Testimonios: pega aquí SOLO opiniones reales y autorizadas por el paciente.
  // Al agregar la primera, la sección muestra las citas con 5 estrellas automáticamente.
  // Ejemplo: { texto: 'Lo que escribió el paciente', nombre: 'Nombre I.', detalle: 'Carillas, Valencia' },
  const TESTIMONIOS = [
  ];

  // Casos antes/después: para cambiar uno, reemplaza las fotos en assets/img (mismo encuadre, proporción 2:1).
  const CASOS = [
    { img: 'caso-1', antes: 'Antes: espacio entre los dientes frontales', despues: 'Después: espacio cerrado y bordes uniformes',
      texto: 'Se cerró el espacio central y se unificó la forma de los bordes, respetando la textura natural del diente.' },
    { img: 'caso-2', antes: 'Antes: dientes con tono amarillento', despues: 'Después: tono claro y uniforme',
      texto: 'Un tono más claro y parejo que ilumina el rostro y sigue viéndose propio.' },
    { img: 'caso-3', antes: 'Antes: bordes irregulares y espacio central', despues: 'Después: línea de sonrisa continua',
      texto: 'Bordes regulares y sin espacios, con una línea de sonrisa continua y simétrica.' }
  ];

  const TRATAMIENTOS = [
    { chip: 'Valoración general', msg: 'una Valoración General' },
    { chip: 'Carillas', msg: 'Carillas Estéticas' },
    { chip: 'Diseño de sonrisa', msg: 'Diseño de Sonrisa Natural' },
    { chip: 'Bordes y reconstrucciones', msg: 'Bordes Incisales y Reconstrucciones' },
    { chip: 'Blanqueamiento', msg: 'Blanqueamiento Dental Clínico' },
    { chip: 'Ortodoncia / Brackets', msg: 'Ortodoncia / Brackets' },
    { chip: 'Restauración y limpieza', msg: 'Odontología Restauradora y Limpieza' },
    { chip: 'Prótesis dental', msg: 'Prótesis Dental' }
  ];
  const SEDES = ['Puerto Ordaz', 'Valencia'];

  /* ========== UTILIDADES ========== */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const mensaje = (trat, sede) =>
    `Hola, Dra. Sofia. Me gustaría agendar una cita para ${trat} en la sede de ${sede}. ¿Me indica su disponibilidad?`;
  const enlace = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  const externo = (a, texto) => { a.href = enlace(texto); a.target = '_blank'; a.rel = 'noopener'; };

  /* ========== ESTADO COMPARTIDO: tratamiento + sede ========== */

  const state = { trat: TRATAMIENTOS[0].msg, sede: SEDES[0] };
  try {
    const s = localStorage.getItem('sede');
    if (SEDES.includes(s)) state.sede = s;
  } catch (e) { /* almacenamiento bloqueado: se usa la sede inicial */ }

  // Un mismo formulario para la sección final y el modal
  $$('[data-booking]').forEach(box => {
    const id = box.dataset.booking;
    const chips = (name, items) => items.map(([value, label]) =>
      `<label class="chip"><input type="radio" name="${name}-${id}" data-k="${name}" value="${value}"><span>${label}</span></label>`).join('');
    box.innerHTML = `
      <fieldset><legend>¿Qué te gustaría hacerte?</legend><div class="chips">${chips('trat', TRATAMIENTOS.map(t => [t.msg, t.chip]))}</div></fieldset>
      <fieldset><legend>¿En qué sede?</legend><div class="chips two">${chips('sede', SEDES.map(s => [s, s]))}</div></fieldset>
      <p class="preview"><span>Tu mensaje</span><q></q></p>
      <a class="btn btn-sage btn-full" data-go><svg aria-hidden="true"><use href="#i-wa"/></svg>Continuar a WhatsApp</a>`;
  });

  function pintar() {
    const texto = mensaje(state.trat, state.sede);
    $$('[data-booking]').forEach(box => {
      $$('input', box).forEach(i => { i.checked = i.value === state[i.dataset.k]; });
      $('q', box).textContent = texto;
      externo($('[data-go]', box), texto);
    });
    $$('[data-sede-group] input').forEach(i => { i.checked = i.value === state.sede; });
    $$('[data-wa]').forEach(a => {
      externo(a, mensaje(a.dataset.wa, state.sede));
      a.setAttribute('aria-label', `${a.textContent.trim()}: ${a.dataset.wa}, sede ${state.sede}`);
    });
    $$('[data-place]').forEach(p => p.classList.toggle('on', p.dataset.place === state.sede));
  }

  function fijar(cambios) {
    Object.assign(state, cambios);
    try { localStorage.setItem('sede', state.sede); } catch (e) { /* sin almacenamiento */ }
    pintar();
  }

  document.addEventListener('change', e => {
    const i = e.target;
    if (i.dataset.k) fijar({ [i.dataset.k]: i.value });
    else if (i.name === 'sede-top') fijar({ sede: i.value });
  });

  $$('[data-wa-sede]').forEach(a => {
    const sede = a.dataset.waSede;
    externo(a, sede
      ? mensaje(TRATAMIENTOS[0].msg, sede)
      : 'Hola, Dra. Sofia. Me gustaría recibir información para agendar una cita.');
    if (sede) a.addEventListener('click', () => fijar({ sede }));
  });
  pintar();

  /* ========== MODAL ========== */

  const modal = $('#modal');
  const cerrar = () => modal.close();
  $$('[data-open]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    menu(false);
    modal.showModal();
    document.documentElement.classList.add('lock');
  }));
  $('.close', modal).addEventListener('click', cerrar);
  modal.addEventListener('click', e => { if (e.target === modal) cerrar(); });
  modal.addEventListener('close', () => document.documentElement.classList.remove('lock'));

  /* ========== NAVEGACIÓN ========== */

  const nav = $('#nav');
  const burger = $('.burger');
  function menu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  $$('.links a').forEach(a => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) menu(false); });
  const alBajar = () => nav.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', alBajar, { passive: true });
  alBajar();

  /* ========== VIDEO DEL HERO ========== */

  const video = $('#heroVideo');
  video.muted = video.defaultMuted = true;   // Safari solo permite el arranque automático sin sonido
  const VELOCIDAD = 1.6;                     // 1 = velocidad original
  const acelerar = () => {
    video.defaultPlaybackRate = VELOCIDAD;
    if (video.playbackRate !== VELOCIDAD) video.playbackRate = VELOCIDAD;
  };
  const reproducir = () => { acelerar(); if (video.paused) video.play().catch(() => {}); };
  // Safari puede volver a 1 al cargar o al reanudar: se reaplica
  ['loadedmetadata', 'playing', 'ratechange'].forEach(t => video.addEventListener(t, acelerar));
  reproducir();
  ['loadeddata', 'canplay'].forEach(t => video.addEventListener(t, reproducir));
  ['load', 'pageshow'].forEach(t => addEventListener(t, reproducir));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reproducir(); });
  // Si iOS lo bloquea (p. ej. modo de bajo consumo), arranca con el primer toque o desplazamiento
  ['touchstart', 'touchend', 'click', 'scroll'].forEach(t => addEventListener(t, reproducir, { passive: true }));

  /* ========== ANTES / DESPUÉS ========== */

  const ba = $('#ba'), range = $('#baRange'), antes = $('#baBefore'), despues = $('#baAfter');
  const mover = () => {
    ba.style.setProperty('--p', range.value + '%');
    range.setAttribute('aria-valuetext', `${range.value}% antes`);
  };
  range.addEventListener('input', mover);

  // Arrastre con dedo, mouse o lápiz desde cualquier punto de la imagen
  let dedo = null;
  const seguir = e => {
    const r = ba.getBoundingClientRect();
    range.value = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
    mover();
  };
  ba.addEventListener('pointerdown', e => {
    if (dedo !== null || e.button > 0) return;
    dedo = e.pointerId;
    try { ba.setPointerCapture(dedo); } catch (err) { /* el puntero ya se soltó */ }
    seguir(e);
  });
  ba.addEventListener('pointermove', e => { if (e.pointerId === dedo) seguir(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t =>
    ba.addEventListener(t, e => { if (e.pointerId === dedo) dedo = null; }));
  // Respaldo para Safari: la página no se desplaza mientras se compara
  ba.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  mover();
  $$('[data-case]').forEach(b => b.addEventListener('click', () => {
    const c = CASOS[b.dataset.case];
    $$('[data-case]').forEach(x => x.setAttribute('aria-pressed', x === b));
    antes.src = `assets/img/${c.img}-antes.webp`; antes.alt = c.antes;
    despues.src = `assets/img/${c.img}-despues.webp`; despues.alt = c.despues;
    $('#caseText').textContent = c.texto;
    range.value = 50;
    mover();
  }));

  /* ========== TESTIMONIOS ========== */

  if (TESTIMONIOS.length) {
    const voces = $('#voces');
    voces.replaceChildren(...TESTIMONIOS.map(t => {
      const f = document.createElement('figure');
      f.innerHTML = '<div class="stars" role="img" aria-label="5 de 5 estrellas">★★★★★</div><blockquote></blockquote><figcaption></figcaption>';
      $('blockquote', f).textContent = `“${t.texto}”`;
      $('figcaption', f).textContent = [t.nombre, t.detalle].filter(Boolean).join(', ');
      return f;
    }));
  }

  /* ========== ENTRADAS SUAVES Y BOTÓN FLOTANTE ========== */

  const vistas = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); vistas.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => vistas.observe(el));

  // El botón flotante se retira cuando el formulario ya está en pantalla
  const flotante = new IntersectionObserver(([e]) => $('.fab').classList.toggle('off', e.isIntersecting), { threshold: 0.15 });
  flotante.observe($('#agendar'));

  $('#year').textContent = new Date().getFullYear();
})();
