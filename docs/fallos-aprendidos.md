# Fallos aprendidos · lista común de todas las apps de autonomIA Lab

> **Lista única y oficial.** Solo la cambia la sesión de `autonomialab`, recogiendo lo que cada producto apunta en su `CLAUDE.md` («Fallos para las bases»). Las demás sesiones **solo la leen**, del repositorio original con git, igual que las bases (bases v32; repositorio público): `git clone --depth 1 https://github.com/Carloswxht/AutonomIA-Lab.git` y, después, `git fetch`. No desde `raw.githubusercontent.com`, que a veces da una copia vieja.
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

## F8 · Turnos, 25 dic 2026: una franja fija tapaba el botón de debajo
- **Qué pasó:** en Turnos, una fila pegajosa (`position: sticky`, por encima y con fondo) tapaba media altura del botón que tenía debajo, y ninguna prueba lo vio.
- **Por qué:** se le dio margen negativo por abajo para «comerse» el hueco; las pruebas solo miraban la franja al deslizar, no con la página arriba del todo.
- **Regla:** lo fijo no lleva margen negativo hacia el contenido, y una prueba mide, con la página arriba del todo, que lo siguiente empieza después de la franja.
- **Cómo probarlo:** en Chromium a 390 px, con la página arriba, comparar el borde de abajo de la franja con el de arriba de lo siguiente (en Turnos, `subMonta` en `herramientas/prueba-cuadrante-mes.js`).
- **Dónde mirar en cada app:** toda cabecera, barra o fila fija (`sticky` o `fixed`).

## F9 · Turnos, 25 dic 2026: la cabecera fija no se comportaba igual en todas las pantallas
- **Qué pasó:** al fijar arriba la cabecera, varias pantallas sobraban 10–24 px: se movían «un pedazo» y paraban; en las que tienen una lista que se desliza por dentro, al llegar al final el dedo movía la página y en Android bailaba la barra de Chrome; y las pantallas hechas como hoja encima no tenían la regla y su título se iba.
- **Por qué:** el cambio se hizo pensando en una pantalla y no en todas (hojas y listas internas incluidas).
- **Regla:** lo fijo arriba se decide para todas las pantallas a la vez; una pantalla cuya lista se desliza por dentro no sobra ni un píxel (medir `scrollHeight − innerHeight` y restarlo), con `overscroll-behavior: contain` en la lista; y una prueba recorre las pantallas comprobando que lo fijo no se mueve.
- **Cómo probarlo:** en Chromium a 390 px, abrir cada pantalla y hoja, deslizar hasta el final y comprobar que la página no se mueve y lo fijo sigue en su sitio (en Turnos, `encoge`, `fijos`, `mesFijo` y `turnoFijo` en `herramientas/prueba-cuadrante-mes.js`).
- **Dónde mirar en cada app:** toda app con cabecera fija y listas que se deslizan por dentro.

## F10 · Turnos, 26 dic 2026: el título se encogía con un deslizamiento que hacía la propia app
- **Qué pasó:** en Turnos, el título se encoge al deslizar la lista; pero la app desliza sola al abrir (hasta hoy) y la cabecera salía siempre pequeña.
- **Por qué:** la app no distinguía el deslizamiento que hace ella del que hace la persona.
- **Regla:** lo que reacciona al deslizar distingue el que hace la app (marcarlo antes de mover) del que hace la persona.
- **Cómo probarlo:** abrir la pantalla que se coloca sola y comprobar que la cabecera sale entera (en Turnos, `abreHoy` en `herramientas/prueba-cuadrante-mes.js`).
- **Dónde mirar en cada app:** toda pantalla que se desliza sola al abrir (ir a hoy, al último pedido…) y tiene algo que cambia al deslizar.

## F11 · Turnos, 26 dic 2026: la app volvía «donde estaba» horas después
- **Qué pasó:** en Turnos, la app guardaba la pantalla y por dónde iba la lista durante 12 h; horas después, el mes abría en el día 1 en lugar de en hoy.
- **Por qué:** recordar la posición sirve para una vuelta corta, no para el día siguiente.
- **Regla:** recordar la posición solo para una vuelta corta (unos 30 min y el mismo día); después, abrir en lo de hoy. Lo que la persona estaba haciendo a medias sí se guarda (F1).
- **Cómo probarlo:** simular una vuelta tras más de 30 min o al día siguiente y comprobar que abre en hoy (en Turnos, `volverTarde` en `herramientas/prueba-cuadrante-mes.js`).
- **Dónde mirar en cada app:** toda app que recuerde pantalla o posición entre visitas.

## F12 · Turnos, 26 dic 2026: lo primero de la pantalla quedaba tapado por el título fijo
- **Qué pasó:** en Turnos, al fijar el título se quitó el espacio de arriba de la parte clara, y el título, por encima y con su remate redondeado, tapaba el borde de lo primero.
- **Por qué:** al cambiar lo fijo no se comprobó dónde empieza el contenido.
- **Regla:** lo fijo deja aire debajo, y una prueba mide, arriba del todo, que lo primero empieza unos píxeles por debajo (como F8).
- **Cómo probarlo:** en Chromium a 390 px, con la página arriba, medir el hueco entre el título y lo primero (en Turnos, `v065`: `hueco`, `huecoInicio`).
- **Dónde mirar en cada app:** toda pantalla con título o cabecera fija.

## F13 · Turnos, 26 dic 2026: se enseñaba el correo como si fuera el nombre
- **Qué pasó:** en Turnos, al dar acceso a alguien sin nombre se guardaba como nombre lo de antes de la @, y no había forma de cambiarlo.
- **Por qué:** se inventaba un dato que nadie había dado.
- **Regla:** nunca inventar el nombre con el correo (bases v22, punto 1); si falta, decir «Sin nombre» y dejar ponérselo.
- **Cómo probarlo:** dar acceso sin nombre y comprobar que sale «Sin nombre» y que se puede editar (en Turnos, `NOMBRE_MIEMBRO_OK`).
- **Dónde mirar en cada app:** toda alta de personas por correo (personal, socios, trabajadores, miembros de la web).

## F14 · Turnos, 26 dic 2026: sin conexión, la app no abría
- **Qué pasó:** en Turnos, sin red la app se quedaba en «Cargando…» para todos los roles menos el conserje, y con la sesión caducada pedía la contraseña aunque la persona ya había entrado.
- **Por qué:** al abrir se preguntaba a la base quién es la cuenta y, si no respondía, no había plan B; además, sin red `getSession()` de Supabase devuelve «sin sesión» tras unos 30 s y la app lo tomaba por «no ha entrado».
- **Regla (bases v28, puntos 1, 2 y 7):** guardar en el móvil quién es la cuenta y sus últimos datos, abrir con eso y distinguir «no hay red» de «no hay sesión».
- **Cómo probarlo:** abrir la app con cada rol con Supabase bloqueado, con la sesión viva y con la sesión caducada, y comprobar que enseña lo guardado con su aviso y no pide la contraseña.
- **Dónde mirar en cada app:** todas (app, panel del dueño y `/plataforma/`), sobre todo la pantalla de arranque.

## F15 · Fichaje, 27 dic 2026: no se sabía de qué app era el panel de plataforma
- **Qué pasó:** Carlos entró en `/plataforma/` de Fichaje y no sabía de qué app era: todos los paneles de plataforma llevan el mismo estilo de autonomIA Lab y «Fichaje» salía solo en letra pequeña.
- **Por qué:** el estilo común hace que todos los `/plataforma/` se parezcan, y el nombre de la app no destacaba.
- **Regla:** el nombre de la app, en grande y con su icono, arriba en todas las pantallas de su `/plataforma/`.
- **Cómo probarlo:** en Chromium a 390 px, abrir cada pantalla de `/plataforma/` y comprobar que el nombre de la app se lee arriba y mide al menos 22 px.
- **Dónde mirar en cada app:** los `/plataforma/` de todas las apps (MultiBar, Gymbro, SueloPro, Turnos y las que vengan).

## F16 · Turnos, 27 dic 2026: una Edge Function contestaba sin recibir el archivo entero
- **Qué pasó:** al subir un archivo de más de 2 MB, quien subía se quedaba esperando 25 s o más y no veía ningún error.
- **Por qué:** la función veía en `content-length` que pasaba del tope y contestaba el error sin leer el cuerpo; en Supabase esa respuesta no llega. En local no se ve.
- **Regla:** leer el cuerpo hasta el final (con un tope, sin guardarlo) antes de contestar, y probar la función ya instalada con un archivo de más del máximo.
- **Cómo probarlo:** subir a la función instalada un archivo de 5 MB y comprobar que el error llega enseguida (en Turnos, `herramientas/prueba-logo.js`).
- **Dónde mirar en cada app:** todas las Edge Functions que reciben archivos (`subir-logo-<tipo>` de las bases v24, iconos, fotos de obra…). En Turnos queda igual `archivos-turnos`.

## F17 · Turnos, 27 dic 2026: la app se recargaba con una imagen elegida y sin guardar
- **Qué pasó:** al elegir una foto, el móvil abre otra pantalla; al volver, la app veía que había versión nueva (F4), se recargaba y se perdía la foto elegida. Se vio al revisar; no le pasó a nadie.
- **Por qué:** la recarga solo miraba si había una hoja abierta, no lo que estaba a medias en una página normal.
- **Regla:** todo lo que está a medias (también en una página normal) se marca y frena la recarga por versión nueva (bases v22, punto 1).
- **Cómo probarlo:** elegir una imagen sin guardar, simular versión nueva y volver a la app: no recarga y la imagen sigue (en Turnos, `herramientas/prueba-logo.js`).
- **Dónde mirar en cada app:** subir el logo (bases v24), fotos de obra, y cualquier formulario con archivos.

## F18 · Turnos, 28 dic 2026: el turno de noche, pasada la medianoche, parecía duplicado
- **Qué pasó:** al cambiar el día, lo que empezó ayer y seguía en curso se juntaba con lo de hoy bajo el mismo título.
- **Por qué:** las pantallas agrupaban por día de calendario sin tener en cuenta lo que cruza la medianoche.
- **Regla:** lo que cruza la medianoche se enseña aparte («Ahora») hasta que termina, y toda pantalla con días se prueba también con el reloj entre las 0:00 y las 8:00.
- **Cómo probarlo:** poner el reloj de la prueba a las 2:00 con un turno de 22:00 a 6:00 y comprobar que sale una sola vez, como en curso (en Turnos, casos v0.75 de `herramientas/prueba-conserje.js`).
- **Dónde mirar en cada app:** Fichaje (jornadas de noche), Rutas, MultiBar (cierres de madrugada) y cualquier pantalla con días.

## F19 · Turnos, 29 dic 2026: la recarga por versión nueva perdía lo escrito en una pantalla
- **Qué pasó:** con un formulario que ocupa toda la página a medias, la recarga por versión nueva lo borraba. Se vio al revisar.
- **Por qué:** solo se miraba si había una hoja abierta encima; cada sitio (recarga, «Atrás», menú) decidía por su cuenta si había algo a medias.
- **Regla:** una sola función dice si hay algo a medias, y la usan la recarga, «Atrás» y el menú. Al frenar «Atrás», no apuntar una entrada nueva (`pushState` sin un toque: Chrome se la salta y el siguiente «Atrás» saca de la app), sino volver a la que había con `history.go(1)`.
- **Cómo probarlo:** escribir en un formulario de página entera, simular versión nueva, dar «Atrás» y abrir el menú: nada se pierde (en Turnos, `herramientas/prueba-sin-guardar.js`).
- **Dónde mirar en cada app:** todas (bases v27 y fallos F1, F4 y F7).

## F20 · Turnos, 29 dic 2026: guardar en dos pasos y fallar en el segundo creaba duplicados
- **Qué pasó:** se creaba la persona y después se guardaba su teléfono; si el número no valía, salía el error con la persona ya creada, y al corregirlo se creaba otra igual. Se vio al revisar.
- **Por qué:** se guardaba antes de comprobarlo todo, y el segundo intento no sabía que el primero ya había creado algo.
- **Regla:** comprobar todo antes de guardar nada y recordar el número de lo ya creado para no repetir el alta (en la cola sin red, con su identificador único, bases v28 punto 3).
- **Cómo probarlo:** dar de alta con un dato malo en el segundo paso, corregirlo y comprobar que solo hay un alta (en Turnos, `telComunidad` en `herramientas/prueba-app.js`).
- **Dónde mirar en cada app:** todas las altas en varios pasos (personas, clientes, obras, socios…).

## F21 · Turnos, 29 dic 2026: la cabecera temblaba sola
- **Qué pasó:** al deslizar despacio, el título fijo se encogía y crecía sin parar.
- **Por qué:** al encogerse cambiaba el alto de la página; el navegador recolocaba el deslizamiento (`overflow-anchor`), eso contaba como «ha vuelto arriba», el título crecía y se repetía. No basta con dejar margen entre los dos puntos, y las pruebas que deslizan mucho de golpe no lo ven.
- **Regla:** lo que se encoge arriba no cambia el alto de la página (lo que pierde se compensa debajo) y no se encoge hasta haber bajado al menos eso.
- **Cómo probarlo:** recorrer cada pantalla deslizando de 8 en 8 píxeles y contar los cambios del título (en Turnos, `herramientas/prueba-temblor.js`).
- **Dónde mirar en cada app:** todas las que tengan cabecera fija que se encoge (fallos F9, F10 y F12).

## F22 · Turnos, 30 dic 2026: archivar borraba el pasado
- **Qué pasó:** «archivado» era solo un sí o no: lo archivado desaparecía también de los informes de meses ya hechos y, al revés, una persona archivada seguía con sus turnos futuros. Se vio al revisar.
- **Por qué:** el estado no guardaba desde cuándo.
- **Regla:** archivar (o dar de baja) guarda la fecha; antes de ella todo cuenta, después nada (bases v26: sin borrar).
- **Cómo probarlo:** archivar a alguien a mitad de mes y comprobar que el informe de ese mes y los anteriores lo incluyen y los turnos futuros no (en Turnos, `SEIS_FALLOS_OK` y `herramientas/prueba-seis-fallos.js`).
- **Dónde mirar en cada app:** todas las bajas y archivos con informes o historial (Fichaje y su registro de jornada, SueloPro, Gymbro…).

## F23 · Turnos, 30 dic 2026: dos personas guardando lo mismo, ganaba la última sin avisar
- **Qué pasó:** si dos personas cambiaban lo mismo a la vez, la segunda pisaba a la primera en silencio. Se vio al revisar.
- **Por qué:** al guardar no se comprobaba si el dato había cambiado desde que se abrió.
- **Regla:** al guardar se manda también lo que se veía, y la base solo guarda si sigue igual; si no, dice qué hay ahora y quién lo cambió (bases v28, punto 4).
- **Cómo probarlo:** abrir lo mismo en dos sesiones, guardar en las dos y comprobar que la segunda recibe el aviso (en Turnos, `herramientas/prueba-seis-fallos.js`).
- **Dónde mirar en cada app:** todo lo que editan varias personas (cuadrantes, carta, presupuestos, correcciones de fichajes…).

## F24 · Turnos, 30 dic 2026: la app decía algo que no sabía
- **Qué pasó:** tras asignar un turno, la app decía «Juan ya lo ve en su app» sin mirar si Juan tenía cuenta. Se vio al revisar.
- **Por qué:** el mensaje de «hecho» estaba escrito fijo, sin preguntar a la base.
- **Regla:** un mensaje de «hecho» solo afirma lo que la base confirma (bases v22, punto 1: nunca inventar).
- **Cómo probarlo:** repetir la acción con alguien sin cuenta y comprobar que el mensaje no afirma que lo ve (en Turnos, `herramientas/prueba-seis-fallos.js`).
- **Dónde mirar en cada app:** todos los avisos de «enviado», «ya lo ve», «notificado»…

## F25 · Turnos, 30 dic 2026: una cuenta con el correo mal escrito no se podía corregir
- **Qué pasó:** si el acceso se daba con un correo mal escrito, la persona quedaba atada a esa cuenta. Se vio al revisar.
- **Por qué:** el panel no dejaba cambiar el correo de un acceso.
- **Regla:** el correo de un acceso se puede cambiar desde el panel; el de antes se apaga, no se borra (bases v26 y fallo F2).
- **Cómo probarlo:** dar acceso con un correo mal escrito, corregirlo desde el panel y comprobar que entra con el nuevo y que el viejo ya no sirve (en Turnos, `herramientas/prueba-seis-fallos.js`).
- **Dónde mirar en cada app:** todos los paneles que dan acceso a personas (dueño y `/plataforma/`).
