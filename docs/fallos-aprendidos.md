# Fallos aprendidos · lista común de todas las apps de autonomIA Lab

> **Lista única y oficial.** Solo la cambia la sesión de `autonomialab`, recogiendo lo que cada producto apunta en su `CLAUDE.md` («Fallos para las bases»). Las demás sesiones **solo la leen** (repositorio público, sin `add_repo`):
> `https://raw.githubusercontent.com/Carloswxht/AutonomIA-Lab/main/docs/fallos-aprendidos.md`
>
> **Cómo se usa (bases v23):** al empezar la sesión y antes de publicar, cada producto lee las entradas nuevas, comprueba si su app tiene el mismo riesgo y, si lo tiene, se lo propone a Carlos («Fallo F1 también puede pasar aquí en …. ¿Lo arreglo?») y lo arregla con su «sí», con una prueba fija que lo repita (bases v22, punto 4). Apunta en su `CLAUDE.md` qué entradas ya revisó.

Cada entrada: qué pasó, por qué, la regla que lo evita y cómo probarlo. Las entradas no se borran; si una regla cambia, se añade una nota.

## F1 · Gymbro, 17 dic 2026: al volver de otra app salía otro entreno
- **Qué pasó:** en pleno entreno de pierna, Carlos salió a otra app y al volver ponía «Pecho · Hombro · Tríceps».
- **Por qué:** Android recarga la página al volver de otra app (es normal). Con mala señal, los datos del socio aún no habían llegado y la app calculó «Hoy toca» con el orden de días de fábrica. La base estaba bien: el fallo era de la app.
- **Regla:** nunca mostrar datos por defecto que parezcan reales mientras llegan los de verdad: lo último guardado en el móvil o «Cargando…». Lo que la persona está haciendo (entreno, pedido, presupuesto a medias) se guarda en el móvil y sobrevive a salir y volver (bases v22, punto 1).
- **Cómo probarlo:** en Chromium a 390 px, empezar la tarea, recargar la página con las llamadas a Supabase cortadas, comprobar que sigue igual; devolver la señal y comprobar que sigue igual (en Gymbro, `datos/pruebas/app/prueba-volver.cjs`, v123).
- **Dónde mirar en cada app:** MultiBar (pedido y carrito a medias, mesa elegida), SueloPro (presupuesto sin guardar, obra abierta), Turnos (cuadrante y día que se está viendo), web de autonomIA Lab (formularios de solicitud y del `/admin`).

## F2 · Dictado por voz, 19 y 20 oct 2026: el correo no llegaba
- **Qué pasó:** en Gymbro, dos altas con el correo dictado no recibieron el correo.
- **Por qué:** el dictado del móvil añade un espacio o un punto al final («…@gmail.com.»).
- **Regla:** todo formulario que pida un correo quita espacios y puntos del final antes de mandarlo, y la base también (`privado.limpiar_correo()`). Campo `type="text"` con `inputMode="email"` (con `type="email"` el móvil no deja enviar).
- **Cómo probarlo:** dar de alta «persona@ejemplo.com.» y «persona@ejemplo.com » y comprobar que se guarda sin el punto ni el espacio.

## F3 · Orden al publicar, 18 oct 2026: los interruptores se apagaban solos
- **Qué pasó:** en MultiBar (v30), los interruptores nuevos se apagaban solos.
- **Por qué:** se publicó la web antes de aplicar el cambio de la base, y la web nueva llamaba a funciones que aún no existían.
- **Regla:** primero se aplica el `.sql` en Supabase (siempre de forma que la web anterior siga funcionando) y después se fusiona el PR de la web.
- **Cómo probarlo:** antes de fusionar, comprobar en la base que existen las funciones que la web nueva llama.

## F4 · Turnos, 19 dic 2026: la app seguía con una versión vieja
- **Qué pasó:** Carlos veía en Turnos pantallas de hace varias versiones, aunque ya se habían publicado otras.
- **Por qué:** una web de páginas fijas abierta en una pestaña o instalada en el móvil no se recarga sola; si el móvil la mantiene en memoria horas o días, sigue con el código viejo.
- **Regla:** cada app mira la versión publicada al volver a primer plano y cada pocos minutos (petición sin copia, `cache: 'no-store'`) y, si hay una nueva, se recarga sola una vez por versión, **nunca con un formulario o una tarea a medias** (ver F1).
- **Cómo probarlo:** abrir la app, publicar una versión nueva (o simularla), volver a la app y comprobar que pasa a la nueva sin perder lo que se estaba haciendo (en Turnos, `herramientas/prueba-actualizar.js`).
- **Dónde mirar en cada app:** todas (MultiBar carta y panel, Gymbro app y paneles, SueloPro panel, Turnos, y la web de autonomIA Lab, sobre todo el `/admin`).

## F5 · Turnos, 19 dic 2026: lo último de la lista quedaba bajo la barra de abajo
- **Qué pasó:** en Turnos, una lista que llena la pantalla hasta la barra de abajo crecía de más y lo último quedaba tapado por la barra.
- **Por qué:** su alto se calculaba con `getBoundingClientRect().top` en cada `resize`. En Android, al deslizar se esconde la barra de Chrome y salta `resize`; con la página ya deslizada, la medida salía mal.
- **Regla:** medir sumando `window.scrollY`, volver a medir con `visualViewport` y `ResizeObserver`, y dejar aire al final de la lista.
- **Cómo probarlo:** en Chromium a 390 px, deslizar la página, provocar un `resize` y comprobar que el último elemento se ve entero por encima de la barra (en Turnos, `finMes` en `herramientas/prueba-cuadrante-mes.js`).
- **Dónde mirar en cada app:** toda pantalla con una lista o panel de alto calculado y barra fija abajo (MultiBar panel, Gymbro app, SueloPro panel, Turnos).

## F6 · Turnos, 24 dic 2026: la marca de versión no se subía
- **Qué pasó:** en Turnos, la app se recargaba en vano al abrirse y no detectaba las versiones nuevas (pasó de la v0.39 a la v0.44).
- **Por qué:** la app compara su versión con la marca que lee del `index.html` publicado (F4); esa marca estaba en varios sitios y no se subía con cada versión.
- **Regla:** la marca de versión sale de un solo sitio, o una prueba comprueba que todas coinciden antes de publicar.
- **Cómo probarlo:** subir la versión y comprobar que todas las marcas coinciden y que la app detecta la nueva una sola vez (en Turnos, `herramientas/prueba-actualizar.js`).
- **Dónde mirar en cada app:** toda app que tenga el aviso de versión nueva de F4.

## F7 · Turnos, 24 dic 2026: «Atrás» del móvil salía de la app
- **Qué pasó:** en Turnos, al dar «Atrás» en el móvil la app se cerraba o volvía a páginas de antes (la entrada, Google) en lugar de a la pantalla anterior.
- **Por qué:** en una web de una sola página, la app cambiaba de pantalla o abría hojas sin apuntarlo en el historial del navegador.
- **Regla (bases v27):** cada cosa que se abre apunta una entrada (`history.pushState`) y, al cerrarse desde la app, se quita; las entradas de antes de una recarga se saltan.
- **Cómo probarlo:** en Chromium a 390 px, abrir pantallas y hojas, dar atrás varias veces y comprobar que cierra la hoja y vuelve en orden sin salir de la app (en Turnos, prueba `atras` en `herramientas/prueba-cuadrante-mes.js`; la pieza está en `js/ui.js`).
- **Dónde mirar en cada app:** todas (app, panel del dueño y `/plataforma/`).
