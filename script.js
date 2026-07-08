/* =====================================================================
   CONFIGURACIÓN — edita solo esta sección para personalizar el sitio
   ===================================================================== */
const CONFIG = {
  // Nombre que desbloquea la experiencia (no distingue mayúsculas/acentos exactos)
  secretName: 'sofia cartagena',

  // Fecha de inicio de la relación: 21 de agosto de 2025
  togetherSince: new Date(2025, 7, 21, 0, 0),

  // Frases que aparecen con efecto máquina de escribir
  phrases: [
    'Contigo hasta lo simple se siente especial.',
    'Eres mi lugar favorito del mundo.',
    'Cada día elijo quererte un poco más.',
    'Gracias por quedarte incluso en los días grises.'
  ]
};

/* =====================================================================
   UTILIDAD: normaliza texto para comparar sin distinguir acentos/mayúsculas
   ===================================================================== */
function normalize(str) {
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/* =====================================================================
   LLUVIA DE CARACTERES ESTILO MATRIX (fondo, sutil)
   ===================================================================== */
class MatrixRain {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.chars = 'アイウエオカキクケコサシスセソ0123456789ABCDEF+-*/';
    this.fontSize = 15;
    this.drops = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    const columns = Math.floor(this.canvas.width / this.fontSize);
    this.drops = new Array(columns).fill(0).map(() => Math.random() * -100);
  }

  draw() {
    // Estela semitransparente para el efecto de "caída" con desvanecimiento
    this.ctx.fillStyle = 'rgba(5, 5, 10, 0.08)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.font = `${this.fontSize}px monospace`;

    for (let i = 0; i < this.drops.length; i++) {
      const char = this.chars[Math.floor(Math.random() * this.chars.length)];
      const x = i * this.fontSize;
      const y = this.drops[i] * this.fontSize;

      // Carácter líder más brillante, el resto en rojo apagado
      this.ctx.fillStyle = Math.random() > 0.985 ? '#ff8c9a' : '#7a0f22';
      this.ctx.fillText(char, x, y);

      if (y > this.canvas.height && Math.random() > 0.975) {
        this.drops[i] = 0;
      }
      this.drops[i] += 0.45; // velocidad lenta = sutil, no distrae
    }
  }

  start() {
    const loop = () => {
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    loop();
  }
}

/* =====================================================================
   CORAZONES / PARTÍCULAS FLOTANTES (pantalla romántica)
   ===================================================================== */
class FloatingHearts {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    const count = Math.min(28, Math.floor(window.innerWidth / 45));
    this.particles = new Array(count).fill(null).map(() => this.spawn());
  }

  spawn() {
    const isHeart = Math.random() > 0.5;
    return {
      x: Math.random() * this.canvas.width,
      y: this.canvas.height + Math.random() * 200,
      size: isHeart ? 6 + Math.random() * 10 : 1 + Math.random() * 2,
      speed: 0.2 + Math.random() * 0.5,
      drift: (Math.random() - 0.5) * 0.4,
      opacity: 0.05 + Math.random() * 0.18,
      isHeart
    };
  }

  drawHeart(p) {
    const { x, y, size, opacity } = p;
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.scale(size / 10, size / 10);
    this.ctx.beginPath();
    this.ctx.moveTo(0, 3);
    this.ctx.bezierCurveTo(0, 0, -5, 0, -5, -3);
    this.ctx.bezierCurveTo(-5, -6, 0, -6, 0, -3);
    this.ctx.bezierCurveTo(0, -6, 5, -6, 5, -3);
    this.ctx.bezierCurveTo(5, 0, 0, 0, 0, 3);
    this.ctx.closePath();
    this.ctx.fillStyle = `rgba(255, 46, 77, ${opacity})`;
    this.ctx.fill();
    this.ctx.restore();
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const p of this.particles) {
      if (p.isHeart) {
        this.drawHeart(p);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(217, 168, 108, ${p.opacity})`;
        this.ctx.fill();
      }
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -20) Object.assign(p, this.spawn(), { y: this.canvas.height + 20 });
    }
  }

  start() {
    const loop = () => {
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    loop();
  }

  stop() {
    cancelAnimationFrame(this.rafId);
  }
}

/* =====================================================================
   INICIALIZACIÓN
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {

  /* --- Lluvia Matrix de fondo (activa desde el inicio) --- */
  const matrix = new MatrixRain(document.getElementById('matrix-canvas'));
  matrix.start();

  /* --- Referencias del formulario de acceso --- */
  const lockScreen = document.getElementById('lock-screen');
  const lockCard = document.getElementById('lockCard');
  const unlockForm = document.getElementById('unlockForm');
  const nameInput = document.getElementById('nameInput');
  const unlockBtn = document.getElementById('unlockBtn');
  const errorMsg = document.getElementById('errorMsg');
  const loveScreen = document.getElementById('love-screen');

  unlockForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (normalize(nameInput.value) !== normalize(CONFIG.secretName)) {
      // Nombre incorrecto: feedback breve, sin bloquear al usuario
      errorMsg.classList.add('is-visible');
      lockCard.classList.add('is-shaking');
      setTimeout(() => lockCard.classList.remove('is-shaking'), 500);
      return;
    }

    // Nombre correcto: pequeño estado de carga para dar sensación de "verificación"
    unlockBtn.classList.add('is-loading');

    setTimeout(() => {
      lockScreen.classList.add('is-leaving');
      setTimeout(() => {
        lockScreen.hidden = true;
        lockScreen.style.display = 'none'; // respaldo: garantiza que deje de ocupar espacio
        revealLoveScreen();
      }, 900);
    }, 600);
  });

  /* --- Revela la segunda pantalla y arranca todo lo que contiene --- */
  function revealLoveScreen() {
    loveScreen.hidden = false;
    // Forzar reflow para que la transición de opacidad se dispare
    void loveScreen.offsetWidth;
    loveScreen.classList.add('is-visible');

    const heartsCanvas = document.getElementById('hearts-canvas');
    const hearts = new FloatingHearts(heartsCanvas);
    hearts.start();

    initScrollReveal();
    initCounter();
    initTypewriter();
    initSongButton();

    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  /* --- Aparición progresiva de secciones y tarjetas de galería al hacer scroll --- */
  function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
        }
      });
    }, { threshold: 0.18 });

    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));

    // Stagger manual para los ítems de la galería (aparecen uno tras otro)
    const galleryItems = document.querySelectorAll('[data-reveal-item]');
    const galleryObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('is-in-view'), i * 90);
          galleryObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    galleryItems.forEach((el) => galleryObserver.observe(el));
  }

  /* --- Contador de tiempo juntos, actualizado cada segundo --- */
  function initCounter() {
    const elDays = document.getElementById('countDays');
    const elHours = document.getElementById('countHours');
    const elMinutes = document.getElementById('countMinutes');
    const elSeconds = document.getElementById('countSeconds');

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      const diffMs = Date.now() - CONFIG.togetherSince.getTime();
      if (diffMs < 0) return; // fecha futura: no cuenta hacia atrás

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      elDays.textContent = days;
      elHours.textContent = pad(hours);
      elMinutes.textContent = pad(minutes);
      elSeconds.textContent = pad(seconds);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* --- Efecto máquina de escribir: escribe y borra frases en bucle --- */
  function initTypewriter() {
    const el = document.getElementById('typewriter');
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function step() {
      const current = CONFIG.phrases[phraseIndex];

      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(step, 1800); // pausa al terminar de escribir
          return;
        }
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % CONFIG.phrases.length;
        }
      }

      setTimeout(step, deleting ? 28 : 55);
    }

    step();
  }

  /* --- Botón "escuchar canción": alterna reproducción del <audio> --- */
  function initSongButton() {
    const btn = document.getElementById('songBtn');
    const icon = document.getElementById('songIcon');
    const status = document.getElementById('songStatus');
    const audio = document.getElementById('songAudio');

    btn.addEventListener('click', () => {
      const hasSource = audio.getAttribute('src');

      if (!hasSource) {
        // No se configuró ningún archivo de audio todavía
        status.textContent = 'Añade tu canción en script.js / index.html';
        return;
      }

      if (audio.paused) {
        audio.play();
        btn.classList.add('is-playing');
        icon.textContent = '❚❚';
        status.textContent = 'Sonando ahora';
      } else {
        audio.pause();
        btn.classList.remove('is-playing');
        icon.textContent = '♪';
        status.textContent = 'Toca para reproducir';
      }
    });
  }

  /* --- Enter en el input también envía el formulario (mejor UX en móvil) --- */
  nameInput.addEventListener('input', () => errorMsg.classList.remove('is-visible'));
});
