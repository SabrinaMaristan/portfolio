
// TEXTOS (español / inglés)

const TEXTOS =
{
  es:
  {
    nav1: 'Proyectos', nav2: 'Sobre mí', nav3: 'Contacto',
    h_proy: 'Proyectos', h_sobre: 'Sobre mí', h_cont: 'Contacto',
    p1: 'Proyecto uno', p2: 'Proyecto dos', p3: 'Proyecto tres',
    linea: 'Una línea sobre qué es y qué hiciste.',
    sobre: 'Soy estudiante de Tecnologías de la Información con un gran interés en el desarrollo de software, la resolución de problemas y el aprendizaje continuo. Tengo experiencia en proyectos académicos de desarrollo web, programación, gestión de bases de datos y entornos de servidores. Desde 2025 también trabajo por proyecto como diseñadora gráfica para Garden Club Paysandú, creando afiches y materiales digitales para eventos y comunicación institucional. Motivada y adaptable, con ganas de aportar a proyectos innovadores mientras amplío mis habilidades técnicas y profesionales.',
    hint: 'Toca el agua para alimentar a los peces.',
    subtitulo: 'Estudiante de TI | Desarrolladora web y diseñadora gráfica'
  },
  en:
  {
    nav1: 'Projects', nav2: 'About Me', nav3: 'Contact',
    h_proy: 'Projects', h_sobre: 'About me', h_cont: 'Contact',
    p1: 'Project one', p2: 'Project two', p3: 'Project three',
    linea: 'One line about what it is and what you did.',
    sobre: 'I am an Information Technology student with a strong interest in software development, problem solving and continuous learning. Experience in academic projects involving web development, programming, database management and server environments. Since 2025, I have also worked as a project-based graphic designer for Garden Club Paysandú, creating posters and digital materials for events and institutional communications. Motivated and adaptable, eager to contribute to innovative projects while expanding technical and professional skills.',
    hint: 'Tap the water to feed the fish.',
    subtitulo: 'IT Student | Web Developer & Graphic Designer'
  }
};


let guardado = null;

try
{
  guardado = localStorage.getItem('idioma');
}
catch (e)
{
  // Si el navegador bloquea el almacenamiento (modo privado, por ejemplo), no recordamos la elección.
}

const delNavegador = (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
let lang = (guardado === 'es' || guardado === 'en') ? guardado : delNavegador;

// Devuelve el texto de "clave" en el idioma actual. Si falta, devuelve la clave misma
// (así un texto olvidado se nota enseguida en la pantalla).
function tr(clave)
{
  const dic = TEXTOS[lang] || {};
  return dic[clave] !== undefined ? dic[clave] : clave;
}

const botonIdioma = document.createElement('button');
botonIdioma.type = 'button';
botonIdioma.className = 'idioma';

function aplicarIdioma()
{
  document.documentElement.lang = lang;

  for (const el of document.querySelectorAll('[data-i18n]'))
  {
    el.textContent = tr(el.dataset.i18n);
  }

  // El botón muestra el idioma AL QUE CAMBIARÍAS.
  botonIdioma.textContent = lang === 'es' ? 'EN' : 'ES';
  botonIdioma.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
}

botonIdioma.addEventListener('click', () =>
{
  lang = lang === 'es' ? 'en' : 'es';

  try
  {
    localStorage.setItem('idioma', lang);
  }
  catch (e)
  {
    // Sin almacenamiento: el idioma cambia igual, pero no se recuerda.
  }

  aplicarIdioma();
});

// El estilo del botón va acá para no tener que tocar el CSS de cada página.
const estiloIdioma = document.createElement('style');
estiloIdioma.textContent =
  '.idioma{align-self:center;font:500 .8rem var(--sans,system-ui,sans-serif);color:inherit;background:none;' +
  'border:1px solid currentColor;border-radius:999px;padding:.15rem .7rem;cursor:pointer;opacity:.85}' +
  '.idioma:hover{color:var(--acento,var(--farol,#ffb454));opacity:1}' +
  '.idioma:focus-visible{outline:2px solid var(--acento,var(--farol,#ffb454));outline-offset:3px}';
document.head.appendChild(estiloIdioma);

document.querySelector('nav').appendChild(botonIdioma);
aplicarIdioma();


// PREPARACIÓN DEL LIENZO

    const cv = document.getElementById('pond');
    const ctx = cv.getContext('2d'); // ctx es el "pincel" con el que dibujo
    const hero = document.querySelector('.hero');

    // K frena todas las velocidades si la persona pidió "reducir movimiento" en su sistema.
    const K = matchMedia('(prefers-reduced-motion: reduce)').matches ? .4 : 1;

    let W;                // ancho del estanque en píxeles CSS
    let H;                // alto del estanque en píxeles CSS
    let D;                // densidad de píxeles de la pantalla (retina = 2)
    let t = 0;            // reloj: cuenta los cuadros dibujados
    let visible = true;   // false cuando el estanque sale de pantalla (pausa la animación)
    let ripples = [];     // ondas vivas
    let food = [];        // migas de comida vivas

    // número al azar entre a y b.
    const R = (a, b) => a + Math.random() * (b - a);

    function size()
    {
      D = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth;
      H = hero.clientHeight;

      // el canvas tiene un tamaño interno (en píxeles reales) y uno visual (CSS).
      // si no los multiplico por D, en pantallas retina todo se ve borroso.
      cv.width = W * D;
      cv.height = H * D;

      // con esto sigo dibujando con coordenadas normales aunque haya más píxeles.
      ctx.setTransform(D, 0, 0, D, 0, 0);
    }

    addEventListener('resize', size);
    size();

    // si el estanque no se ve se pausa para ahorrar batería.
    new IntersectionObserver(e => visible = e[0].isIntersecting).observe(hero);


    // PUNTERO 

    // x, y: posición actual (null = no hay cursor sobre el estanque)
    // px, py: último punto donde dejé una onda
    const ptr =
    {
      x: null,
      y: null,
      px: 0,
      py: 0
    };

    // el evento da coordenadas de la pantalla; yo necesito las del canvas.
    function pos(e)
    {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    }

    // crea una onda: radio inicial 4, crecerá hasta "max" y se irá desvaneciendo desde opacidad "a".
    function ripple(x, y, max = 90, a = .6)
    {
      ripples.push({ x, y, r: 4, max, a });
    }

    hero.addEventListener('pointermove', e =>
    {
      const [x, y] = pos(e);

      if (ptr.x === null)
      {
        // primera vez que entra el cursor: solo guardo el punto de partida.
        ptr.px = x;
        ptr.py = y;
      }
      else if (Math.hypot(x - ptr.px, y - ptr.py) > 40)
      {
        // Math.hypot(dx, dy) = √(dx² + dy²): la distancia entre dos puntos.
        // solo dejo una onda cada 40 px de recorrido, si no el agua se llenaría de ondas.
        ripple(x, y, 50, .25);
        ptr.px = x;
        ptr.py = y;
      }

      ptr.x = x;
      ptr.y = y;
    });

    hero.addEventListener('pointerleave', () =>
    {
      ptr.x = null;
    });

    hero.addEventListener('pointerdown', e =>
    {
      // si tocó un enlace del menú, no tiro comida.
      if (e.target.closest('a, button'))
      {
        return;
      }

      const [x, y] = pos(e);
      ripple(x, y, 110, .7);

      // 5 migas esparcidas al azar en un cuadrado de ±18 px alrededor del toque.
      for (let i = 0; i < 5; i++)
      {
        food.push({ x: x + R(-18, 18), y: y + R(-18, 18), life: 1 });
      }

      document.getElementById('hint').classList.add('off');
    });


    // PECES

    // Cada pez tiene [color principal, color de las manchas].
    const PAL = [
      ['#ff6a1f', '#fff1dc'],
      ['#ffd27a', '#ff8a3d'],
      ['#fff0e0', '#ff5a2a'],
      ['#ff7b2e', '#fff4e6'],
      ['#ffb347', '#ffffff'],
      ['#ff5a1f', '#ffe2b8']
    ];

    // PERFIL DEL CUERPO: anchura (relativa) de cada uno de los 12 segmentos, de cabeza a cola.
    // sube en el vientre (.82), se afina en la "cintura" (.26) y se abre en la cola (.52).
    // cambia estos números y cambia la forma del pez.
    const prof = [.5, .78, .82, .7, .55, .42, .32, .26, .32, .46, .52, .12];

    class Fish
    {
      constructor(i)
      {
        this.s = R(14, 22);          // tamaño
        this.x = R(W * .2, W * .8);  // posición de la cabeza
        this.y = R(H * .2, H * .8);
        this.a = R(0, 6.28);         // ángulo hacia donde mira (en radianes; 6.28 = 2π = vuelta completa)
        this.v = R(.7, 1.1);         // velocidad base
        this.ph = R(0, 9);           // fase del nado (para que no ondulen todos igual)
        this.c = PAL[i % PAL.length];
        this.sp = [2 + (Math.random() * 2 | 0), 5 + (Math.random() * 3 | 0)]; // en qué segmentos van las manchas
        this.turn = 0;               // cuánto está girando al vagar
        this.g = [];                 // la cadena de 12 puntos que forma el cuerpo

        for (let k = 0; k < 12; k++)
        {
          this.g.push({ x: this.x, y: this.y });
        }
      }

      // se llama una vez por cuadro: decide hacia dónde ir y mueve el cuerpo.
      step()
      {
        let ta = null;   // ta = ángulo objetivo (target angle). null = sin objetivo.
        let fast = 1;    // multiplicador de velocidad (más alto = más urgente)
        let bf = null;   // miga más cercana
        let bd = 1e9;    // distancia a esa miga (empieza enorme)

        // busco la miga más cercana comparando distancias.
        for (const f of food)
        {
          const d = Math.hypot(f.x - this.x, f.y - this.y);

          if (d < bd)
          {
            bd = d;
            bf = f;
          }
        }

        // PRIORIDAD 1: comida cerca.
        if (bf && bd < 560)
        {
          // atan2(dy, dx) devuelve el ángulo de la dirección que va de (this) a (miga).
          ta = Math.atan2(bf.y - this.y, bf.x - this.x);
          fast = 1.5;

          // si está a menos de un "cuerpo" de distancia, come.
          if (bd < this.s)
          {
            bf.life = 0;
            ripple(bf.x, bf.y, 45, .4);
          }
        }
        // PRIORIDAD 2: el cursor está demasiado cerca, huye.
        else if (ptr.x !== null && Math.hypot(ptr.x - this.x, ptr.y - this.y) < 130)
        {
          // misma fórmula pero con los puntos al revés: apunta en dirección CONTRARIA al cursor.
          ta = Math.atan2(this.y - ptr.y, this.x - ptr.x);
          fast = 1.4;
        }

        // PRIORIDAD 3: sin comida ni cursor, vaga sin rumbo.
        if (ta === null)
        {
          // "turn" es la velocidad de giro. Le sumo un empujoncito al azar cada cuadro
          // y la limito a ±.03 rad: así las curvas son suaves y no zigzaguea.
          this.turn = Math.max(-.03, Math.min(.03, this.turn + R(-.004, .004)));
          this.a += this.turn * K;

          // PRIORIDAD 4: cerca de un borde (margen m), apunta al centro para no salirse.
          const m = 90;

          if (this.x < m || this.x > W - m || this.y < m || this.y > H - m)
          {
            ta = Math.atan2(H / 2 - this.y, W / 2 - this.x);
          }
        }

        // GIRO SUAVE hacia el ángulo objetivo.
        if (ta !== null)
        {
          let d = ta - this.a; // cuánto falta girar

          // Normalizo a [-π, +π]. Sin esto, si el pez mira a 350° y el objetivo es 10°,
          // daría casi una vuelta completa en lugar de girar 20°.
          d = Math.atan2(Math.sin(d), Math.cos(d));

          // gira como máximo .06 rad por cuadro: así gira como *pez* y no como trompo.
          this.a += Math.max(-.06, Math.min(.06, d));
        }

        // AVANCE: dado un ángulo, cos da el avance horizontal y sin el vertical.
        const sp = this.v * fast * K * 1.5;
        this.x += Math.cos(this.a) * sp;
        this.y += Math.sin(this.a) * sp;

        // la fase avanza: es el "reloj" de la ondulación de la cola.
        this.ph += .11 * fast * K;

        // CADENA: la cabeza es el punto 0; cada punto siguiente persigue al anterior
        // manteniendo siempre la misma distancia L. Por eso el cuerpo traza curvas
        // detrás de la cabeza como una serpiente, sin animarlo a mano.
        const g = this.g;
        const L = this.s * .5;
        g[0].x = this.x;
        g[0].y = this.y;

        for (let i = 1; i < g.length; i++)
        {
          const p = g[i - 1];
          const q = g[i];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d = Math.hypot(dx, dy) || 1;  // || 1 evita dividir entre cero

          // (dx/d, dy/d) es un vector de largo 1 que apunta de q a p.
          // multiplicarlo por L y restarlo a p deja a q a distancia L de p.
          q.x = p.x - dx / d * L;
          q.y = p.y - dy / d * L;
        }
      }

      // ox, oy: desplazamiento (lo uso para la sombra). col: color. alpha: opacidad.
      draw(ox, oy, col, alpha, spots)
      {
        const g = this.g;
        const n = g.length;
        const Lp = [];  // puntos del borde izquierdo
        const Rp = [];  // puntos del borde derecho
        const C = [];   // centros (para poner las manchas)

        for (let i = 0; i < n; i++)
        {
          const p = g[i];
          const q = g[Math.min(i + 1, n - 1)];  // vecino de atrás
          const o = g[Math.max(i - 1, 0)];      // vecino de adelante

          // dirección del cuerpo en este segmento.
          const ang = Math.atan2(o.y - q.y, o.x - q.x);

          // vector PERPENDICULAR a la dirección (girado 90°). Sirve para ir "a los lados".
          const nx = -Math.sin(ang);
          const ny = Math.cos(ang);

          // ONDULACIÓN: un seno que depende del tiempo (this.ph) y de la posición (i).
          //  - "- i * .55": cada segmento va un poquito atrasado, así la onda VIAJA
          //    de la cabeza a la cola.
          //  - "* i": la cabeza casi no se mueve y la cola se mueve mucho.
          const sway = Math.sin(this.ph - i * .55) * i * this.s * .035;

          // mitad de la anchura del cuerpo en este segmento.
          const w = prof[i] * this.s * .5;

          // centro del segmento, desplazado de lado por la ondulación.
          const cx = p.x + nx * sway + ox;
          const cy = p.y + ny * sway + oy;

          C.push([cx, cy]);
          Lp.push([cx + nx * w, cy + ny * w]);  // un paso a un lado
          Rp.push([cx - nx * w, cy - ny * w]);  // un paso al otro
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(Lp[0][0], Lp[0][1]); //matriz

        // recorro el borde izquierdo de cabeza a cola...
        for (const p of Lp)
        {
          ctx.lineTo(p[0], p[1]);
        }

        // ...el derecho de cola a cabeza, cerrando el contorno del pez.
        for (let i = n - 1; i >= 0; i--)
        {
          ctx.lineTo(Rp[i][0], Rp[i][1]);
        }

        ctx.closePath();
        ctx.fill();

        // manchas: círculos sobre dos segmentos del cuerpo.
        if (spots)
        {
          ctx.fillStyle = this.c[1];

          for (const k of this.sp)
          {
            ctx.beginPath();
            ctx.arc(C[k][0], C[k][1], this.s * .2, 0, 6.28);
            ctx.fill();
          }
        }

        ctx.globalAlpha = 1;
      }
    }

    const fish = [];

    for (let i = 0; i < 6; i++)
    {
      fish.push(new Fish(i));
    }


    // PATO

    const duck =
    {
      x: 0,
      y: 0,
      a: 0,
      ready: false
    };

    function duckStep()
    {
      // posición inicial (se hace acá porque W y H ya existen).
      if (!duck.ready)
      {
        duck.x = W * .68;
        duck.y = H * .36;
        duck.ready = true;
      }

      // DESTINO: el cursor. Sin cursor, pasea solo con dos senos/cosenos de periodos distintos,
      // lo que dibuja un recorrido en forma de óvalo
      const tx = ptr.x !== null ? ptr.x : W * (.62 + .18 * Math.sin(t * .004 * K));
      const ty = ptr.x !== null ? ptr.y : H * (.36 + .12 * Math.cos(t * .003 * K));

      const dx = tx - duck.x;
      const dy = ty - duck.y;
      const d = Math.hypot(dx, dy);  // distancia al destino
      let sp = 0;

      // solo se mueve si está a más de 50 px (si no, se quedaría pegada al cursor).
      if (d > 50)
      {
        // velocidad proporcional a la distancia (lejos = rápido), con tope de 1.7.
        sp = Math.min(1.7, d * .012) * K;

        // (dx/d, dy/d) = dirección de largo 1 hacia el destino.
        duck.x += dx / d * sp;
        duck.y += dy / d * sp;

        // giro suave: cada cuadro corrige el 5 % del ángulo que falta.
        // esto se llama interpolación (lerp) y da sensación de inercia.
        let da = Math.atan2(dy, dx) - duck.a;
        da = Math.atan2(Math.sin(da), Math.cos(da));  // normaliza a [-π, +π]
        duck.a += da * .05;
      }

      // t % 22 === 0 significa "cada 22 cuadros": una onda cuando avanza.
      if (sp > .4 && t % 22 === 0)
      {
        ripple(duck.x, duck.y, 70, .3);
      }
    }

    function duckDraw()
    {
      ctx.save();
      ctx.translate(duck.x, duck.y);  // muevo el origen (0,0) al centro del pato
      ctx.rotate(duck.a);             // giro el mundo: ahora dibujo siempre "mirando a la derecha"

      // sombra
      ctx.fillStyle = 'rgba(0,20,40,.25)';
      ctx.beginPath();
      ctx.ellipse(5, 10, 36, 22, 0, 0, 6.28);
      ctx.fill();

      // cuerpo, con degradado radial para dar volumen
      const g = ctx.createRadialGradient(-6, -6, 4, 0, 0, 36);
      g.addColorStop(0, '#fbf9ff');
      g.addColorStop(1, '#bdb4ee');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, 35, 22, 0, 0, 6.28);
      ctx.fill();

      // cola (triángulo)
      ctx.beginPath();
      ctx.moveTo(-30, -7);
      ctx.lineTo(-46, 0);
      ctx.lineTo(-30, 7);
      ctx.fill();

      // alas
      ctx.fillStyle = 'rgba(150,138,220,.45)';
      ctx.beginPath();
      ctx.ellipse(-5, -9, 18, 7, .15, 0, 6.28);
      ctx.ellipse(-5, 9, 18, 7, -.15, 0, 6.28);
      ctx.fill();

      // cabeza
      ctx.fillStyle = '#f1eeff';
      ctx.beginPath();
      ctx.arc(24, 0, 13, 0, 6.28);
      ctx.fill();

      // pico
      ctx.fillStyle = '#ffa733';
      ctx.beginPath();
      ctx.ellipse(38, 0, 8, 5.5, 0, 0, 6.28);
      ctx.fill();

      // ojos (vista desde arriba: uno a cada lado)
      ctx.fillStyle = '#2a2347';
      ctx.beginPath();
      ctx.arc(28, -6, 1.8, 0, 6.28);
      ctx.arc(28, 6, 1.8, 0, 6.28);
      ctx.fill();

      ctx.restore();  // deshago translate y rotate para no afectar lo que se dibuje después
    }


    // FAROLES Y PÉTALOS

    const lamps = [0, 1, 2].map(i =>
    {
      return {
        x: W * (.2 + i * .3),
        y: H * (.75 + .1 * (i % 2)),
        r: R(26, 36),
        p: R(0, 9)
      };
    });

    const petals = [];

    // posiciones en 0–1 (porcentaje de pantalla) para que se adapten a cualquier tamaño.
    for (let i = 0; i < 16; i++)
    {
      petals.push({
        x: R(0, 1),
        y: R(0, 1),
        r: R(9, 16),
        a: R(0, 6.28),
        c: i % 3 ? 'rgba(180,130,255,.75)' : 'rgba(255,170,220,.7)'
      });
    }


    // DIBUJO DEL AMBIENTE

    function bg()
    {
      // degradado base del agua.
      let g = ctx.createLinearGradient(0, 0, W * .3, H);
      g.addColorStop(0, '#0a2e52');
      g.addColorStop(.55, '#12607f');
      g.addColorStop(1, '#0c3a4c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // 'lighter' SUMA los colores en vez de taparlos: se comporta como luz proyectada.
      ctx.globalCompositeOperation = 'lighter';

      const r = Math.max(W, H) * .28;

      for (let i = 0; i < 5; i++)
      {
        // MOVIMIENTO CON SENO:
        //  sin(...) oscila entre -1 y 1  ->  (sin + 1) / 2 lo pasa a 0–1  ->
        //  .15 + .7 * (0–1) lo lleva al rango 15 %–85 % de la pantalla.
        //  t * .003 = velocidad;  i * 2.1 = desfase para que cada mancha vaya distinta.
        const x = W * (.15 + .7 * (Math.sin(t * .003 * K + i * 2.1) + 1) / 2);
        const y = H * (.2 + .6 * (Math.cos(t * .0026 * K + i * 1.7) + 1) / 2);

        g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(120,200,220,.10)');
        g.addColorStop(1, 'rgba(120,200,220,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      // resplandor cálido abajo a la izquierda.
      g = ctx.createRadialGradient(W * .1, H * .95, 0, W * .1, H * .95, H * .75);
      g.addColorStop(0, 'rgba(255,160,50,.35)');
      g.addColorStop(1, 'rgba(255,160,50,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'source-over';  // vuelvo al modo normal
    }

    function lampsDraw()
    {
      for (const l of lamps)
      {
        // deriva suave: la velocidad es un seno/coseno, así va y viene sin irse nunca lejos.
        l.x += Math.sin(t * .005 * K + l.p) * .12 * K;
        l.y += Math.cos(t * .004 * K + l.p) * .08 * K;

        // latido de la llama: el tamaño oscila entre .94 y 1.06.
        const f = 1 + .06 * Math.sin(t * .05 + l.p);

        // brillo (luz sumada)
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 3.2 * f);
        g.addColorStop(0, 'rgba(255,190,90,.55)');
        g.addColorStop(1, 'rgba(255,150,50,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r * 3.2 * f, 0, 6.28);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';

        // cuerpo del farol: borde marrón y centro dorado.
        ctx.fillStyle = '#5a3216';
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, 6.28);
        ctx.fill();

        ctx.fillStyle = '#ffd58a';
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r * .72, 0, 6.28);
        ctx.fill();
      }
    }

    function petalsDraw()
    {
      for (const p of petals)
      {
        p.x += .00004 * K;                                    // avanzan a la derecha muy despacio
        p.y += Math.sin(t * .003 + p.a) * .00006 * K;         // y se mecen arriba y abajo

        if (p.x > 1.05)
        {
          p.x = -.05;  // al salir por la derecha reaparecen por la izquierda
        }

        p.a += .002 * K;  // giran lentamente

        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(p.x * W, p.y * H, p.r, p.r * .5, p.a, 0, 6.28);
        ctx.fill();
      }
    }

    function ripplesDraw()
    {
      // me quedo solo con las ondas que siguen vivas (aún chicas y visibles).
      ripples = ripples.filter(p => p.r < p.max * .98 && p.a > .02);

      for (const p of ripples)
      {
        // FRENADO SUAVE: crece una fracción (3.5 %) de lo que le falta para llegar a "max".
        // al principio falta mucho (crece rápido); al final falta poco (casi se detiene).
        // el "+ .3" asegura que siempre avance un poquito y termine.
        p.r += (p.max - p.r) * .035 + .3;

        // la opacidad se multiplica por .975 cada cuadro: decaimiento exponencial.
        p.a *= .975;

        // se apaga más cuanto más grande es.
        const a = p.a * (1 - p.r / p.max);
        ctx.lineWidth = 1.5;

        // RADIO VERTICAL = 62 % del horizontal: la elipse aplastada simula perspectiva.
        // círculo perfecto plano, como visto desde arriba.
        ctx.strokeStyle = 'rgba(225,247,255,' + a + ')';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * .62, 0, 0, 6.28);
        ctx.stroke();

        // segundo anillo, más pequeño y más tenue, para dar profundidad.
        ctx.strokeStyle = 'rgba(225,247,255,' + a * .6 + ')';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * .68, p.r * .42, 0, 0, 6.28);
        ctx.stroke();
      }
    }


    //  BUCLE PRINCIPAL (se ejecuta una vez por cuadro, ~60 veces por segundo)

    function frame()
    {
      requestAnimationFrame(frame);  // pide el siguiente cuadro al navegador

      if (!visible)
      {
        return;
      }

      t++;

      // cada 150 cuadros (~2.5 s) cae una gota al azar para que el agua nunca esté quieta.
      if (t % 150 === 0)
      {
        ripple(R(0, W), R(0, H), R(50, 80), .22);
      }

      // ORDEN DE DIBUJO: lo último que dibujo queda encima.
      bg();
      lampsDraw();

      for (const f of fish)
      {
        f.step();
      }

      duckStep();

      // sombras (desplazadas 7 px a la derecha y 12 abajo, casi transparentes)
      for (const f of fish)
      {
        f.draw(7, 12, '#02142a', .2, false);
      }

      // los peces encima de la sombra.
      for (const f of fish)
      {
        f.draw(0, 0, f.c[0], .95, true);
      }

      // comida: se desvanece sola y desaparece cuando life llega a 0.
      food = food.filter(f => f.life > 0);

      for (const f of food)
      {
        f.life -= .002;
        ctx.fillStyle = 'rgba(255,236,190,' + Math.min(1, f.life * 1.5) + ')';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 3, 0, 6.28);
        ctx.fill();
      }

      duckDraw();
      ripplesDraw();
      petalsDraw();

      // viñeta: transparente al centro y oscura en las orillas, para enfocar la vista.
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
      g.addColorStop(0, 'rgba(2,10,25,0)');
      g.addColorStop(1, 'rgba(2,10,25,.5)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    frame();