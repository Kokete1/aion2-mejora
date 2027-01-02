# Aion 2 Planner (v1.15.0)

**Aion 2 Planner** (antes Aion2 · Mejora) es una aplicación de escritorio para **Aion 2 Global** que revisa tu equipo y **todos los sistemas de progresión**, compara mejoras por **coste total por CP** (Kinah + materiales), recomienda **qué comprar en el mercado para subir CP** y **qué contenido farmear según su valor, su avance real hacia tus mejoras y los materiales/mascotas que da**, y se queda como **overlay siempre visible** encima del juego. Sirve para tus personajes y para **cualquier personaje de Aion 2 Global** que añadas por nombre. Incluye **En vivo** con **captura propia de los paquetes de Aion 2 (Npcap)**, sin necesitar el programa Questlog: **Party Finder** con solicitantes y su **equipo completo**, **grupo actual** y **mini medidor de DPS no clicable** al estilo Loa Logs. Disponible en **Español, English, Português, Deutsch, Français y Русский**.

## Novedades v1.15.0: Panteón ideal por clase con el modelo de OdyleLab (precio por CP y CP/1M)

- **Nueva sección en «Panteón» con el modelo de OdyleLab**: usa su catálogo de 111 decoraciones (4 colosos, 22 estatuas y 85 cuadros) y su fórmula de CP: puntos × peso de cada stat divino × factor por CP del personaje (Combate). No usa ningún personaje de referencia: solo el catálogo, los pesos y el mercado de la página de OdyleLab.
- **Conjunto ideal para tu clase**: calcula el mejor conjunto de 1 coloso + 4 estatuas + 12 cuadros por CP y lo compara con lo que ya tienes colocado en tu Panteón (reconoce la disposición guardada de cada personaje), con el margen de CP hasta el ideal y los cambios que más suben.
- **Precio por CP real**: precios de Kinah del mercado de Aion2 Exchange a través de la API pública de OdyleLab (`/api/market?sid=<servidor>&pantheon=1`), con oferta activa o «Último» precio conocido y hora del snapshot. Si OdyleLab no responde se usa el mercado de Questlog como respaldo.
- **Mejores cuadros por clase**: tabla con CP, ganancia en tu Panteón, precio, **Kinah/CP** y **CP por millón (CP/1M)**, con filtros **Mejores compras / Ideales / Todos** y orden por CP/1M, Kinah/CP, CP o precio. «Ya lo tengo» sigue funcionando y excluye el cuadro de las compras recomendadas.
- **Resumen por clase**: tabla con todos tus personajes (clase, CP, Panteón actual, ideal OdyleLab, margen y piezas del ideal que faltan) y botón para cambiar a cada uno.
- **Se mantiene la comparativa anterior**: el modelo propio de CP con precios de Questlog queda debajo, separado como «Modelo propio (Questlog)», junto con las marcas «Ya lo tengo».
- **Fuente y atribución**: catálogo y pesos de CP de OdyleLab (https://odylelab.com/guides/es/pantheon/); precios de Aion2 Exchange vía OdyleLab.

## Novedades v1.14.2: la captura de red vuelve a iniciarse sola

- **Sin botón de activar**: se elimina el paso de dar permiso para la captura. Al abrir la app, la captura con Npcap arranca automáticamente igual que antes: el Mini DPS, el Party Finder y el DPS funcionan sin pulsar nada.
- **Sin avisos de «Captura desactivada»**: desaparecen el recuadro de «En vivo», el distintivo «Activar» de la navegación y el archivo `data/live-consent.json`; el estado de la captura vuelve a ser el de siempre (conectada, esperando al juego, falta Npcap, etc.).
- **Se mantiene la protección de datos y de la app**: siguen activos el token de sesión, la validación de `Host`/`Origin`, la CSP, el Electron endurecido (sandbox, permisos y navegación restringida) y la retención acotada en memoria (se descartan TLS, HTTP y SSH; máximo 32 flujos, 256 KB por flujo y 12 s de caducidad; `/api/live/debug` solo muestra contadores).

## Novedades v1.14.0: seguridad reforzada y captura de red más privada

- **Servidor local protegido**: la API local (puerto 3210) ahora exige un **token de sesión aleatorio** que se genera en cada arranque y solo conocen las páginas de la app; además valida las cabeceras `Host` y `Origin` para bloquear ataques de DNS rebinding y llamadas desde webs abiertas en el navegador. `/api/health` sigue siendo pública, pero solo devuelve información básica.
- **Cabeceras de seguridad y CSP**: las páginas se sirven con una **Content-Security-Policy estricta** (solo scripts y estilos propios, imágenes externas solo por https, sin frames, objetos ni webviews) y con `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` y `Cross-Origin-Resource-Policy`.
- **Electron endurecido**: todas las ventanas se abren con **sandbox**, aislamiento de contexto y sin integración de Node; se deniegan permisos (cámara, micrófono, notificaciones, ubicación…), descargas y webviews; la navegación queda limitada al servidor local y los **enlaces externos solo se abren en el navegador del sistema si son https**; en la app instalada se desactivan las herramientas de desarrollo.
- **Menos datos en memoria**: la captura descarta de inmediato el tráfico TLS, HTTP y SSH, limita los flujos retenidos (máx. 32 flujos, 256 KB por flujo y 12 s de caducidad) y vacía los búferes al detener la captura. `/api/live/debug` solo muestra contadores, nunca paquetes ni búferes en bruto.

## Novedades v1.13.3: menos parpadeo en el panel, el overlay y las ventanitas en vivo

- **Actualización en sitio de la interfaz (sin reconstruirla)**: el panel principal, el overlay, el Mini DPS, el mini de solicitudes y la pestaña «En vivo» ya no reemplazan todo su HTML en cada refresco. Ahora solo se actualizan los textos, barras y cifras que cambian (`public/morph.js`), conservando el resto de nodos, imágenes, foco y animaciones. Antes, en combate, el Mini DPS y «En vivo» se reconstruían por completo varias veces por segundo (reiniciando animaciones y transiciones), lo que hacía parpadear la pantalla.
- **Panel principal**: la barra lateral y la vista ya no se reconstruyen enteras en cada actualización (progreso del análisis, cambio de pestaña, refresco de datos); la animación de entrada de una pestaña solo se reproduce al cambiar de pestaña de verdad y las fases de carga/actualización ya no pintan dos veces la interfaz. El modal de personajes y la cápsula de controles rápidos también se actualizan en sitio.
- **Overlay**: se actualiza sin recrear la tarjeta (los iconos ya no se recargan en cada refresco) y se quitó el desenfoque de fondo (`backdrop-filter`) que obligaba a recomponer toda la ventana transparente.
- **Ventanas nativas (Electron)**: el proceso principal ya no llama a `setBounds`, `setOpacity`, `setAlwaysOnTop`, `setIgnoreMouseEvents`, `setFocusable` ni reenvía opciones cuando el valor no ha cambiado, evitando repintados innecesarios de las ventanas transparentes siempre encima; el Mini DPS y el mini de solicitudes solo avisan de un nuevo tamaño cuando cambia de verdad.
- Sin cambios de funcionalidad: mismas pantallas, datos y ajustes.

## Novedades v1.13.2: la ventanita de solicitudes del Party Finder ya no tapa la pantalla

- **Mini solicitudes (Party Finder)**: la ventanita flotante que se muestra sobre el juego ahora enseña como máximo **3 solicitantes** (antes 5). Los que lleguen de más se resumen en una línea compacta **`(+N aplicantes)`** debajo de las tarjetas (p. ej. `(+4 aplicantes)`), así puedes seguir viendo el juego aunque te lleguen muchas solicitudes a la vez.
- El contador de la cabecera sigue mostrando el **total** de solicitudes y las 3 tarjetas siguen saliendo **en orden de llegada**.
- La pestaña **En vivo** del panel principal mantiene la lista completa de solicitudes para revisar las demás con calma.
- El cambio afecta solo a la ventanita flotante; la captura del Party Finder y el resto de la app no cambian.

## Novedades v1.13.1: el medidor de DPS detecta la muerte de jefes que desaparecen sin cadáver

- **Muerte de jefes por `CharDie_NT`**: la muerte de un NPC/jefe también llega en el paquete de muerte (`CharDie_NT`, con la entidad del jefe). Antes solo se usaba para el personaje propio y compañeros; ahora, si muere un jefe del combate, se marca muerto y el combate se cierra en su hora real de muerte (aunque no llegue el cadáver ni el gauge a 0).
- **Jefes que desaparecen sin cadáver (`EntityGone` con flag 1, «sale de vista»)**: es lo que pasa con **Broodkeeper Nayatman** (Dying Dramata's Nest) cuando muere con el jugador lejos (p. ej. haciendo de *runner*): el cliente no recibe cadáver ni gauge a 0 y el jefe se quedaba «vivo» al último % de vida para siempre, bloqueando el cierre del combate cuando morían los siguientes jefes (el DPS se quedaba pillado toda la mazmorra, como en Cradle of Nihility). Ahora:
  - Si se empieza a pegar a **otro jefe** y el jefe del combate llevaba desaparecido (sin cadáver), el combate anterior se cierra en su último golpe como muerte de jefe y el golpe al nuevo jefe abre un **combate nuevo desde cero**.
  - Si el jefe desaparecido no vuelve y pasan **25 s sin daño**, el combate también se cierra como terminado (un jefe desaparecido ya no da la protección de 5 min de las mecánicas).
  - Si el jefe **vuelve** (fase/mecánica), el combate continúa siendo el mismo, conservando daño, tiempo y participantes.
- Un jefe desaparecido ya no bloquea el cierre cuando muere el jefe actual (se ignora en «¿queda otro jefe vivo?») ni cuenta como jefe presente.
- **Diagnóstico**: trazas internas nuevas en `/api/live/debug` (muertes de NPC/jefe, desapariciones, inicios/cierres de combate, claves de grupo y golpes ignorados) para depurar el medidor.
- Pruebas nuevas `test-char-die-boss.js` y `test-dps-gone-boss.js`; todas las pruebas de DPS/jefes siguen pasando.

## Novedades v1.13.0: el medidor de DPS aguanta las mecánicas sin resetearse

- **Jefe vivo = el encuentro no se cierra por inactividad**: antes, tras 25 s sin daño contabilizado (una mecánica que te obliga a alejarte, esconderte, un portal, una fase sin daño…) el combate se cerraba y el siguiente golpe abría uno nuevo desde cero. Ahora, mientras haya un **jefe vivo** en el encuentro, el medidor aguanta hasta **5 minutos** sin daño: se queda **«En pausa · mismo combate»** conservando daño total, tiempo, participantes y barra de jefe, y al volver a pegar continúa exactamente el mismo encuentro (sin resetear).
- **Recargas/teletransportes dentro de la misma zona con jefe vivo** (mecánica que te mueve de sitio, portal, cambio de plataforma): el combate y los NPC/jefes se conservan aunque cambie tu entidad; los golpes con la entidad nueva siguen sumando al mismo encuentro y a tu daño. Un cambio real de mapa (`mapId` distinto) sí cierra el encuentro como antes.
- **Cuándo sí se cierra** (para no mezclar intentos):
  - El jefe muere (cadáver, o gauges a 0 confirmados: si solo llega el gauge a 0 se espera un margen de 12 s por si revive en una fase/transición) → como siempre, con el tiempo congelado en su muerte.
  - El jefe **vuelve de golpe a vida completa** tras estar dañado (wipe/leash/reset) → se cierra el intento anterior por reset y el siguiente golpe abre un encuentro nuevo.
  - Empiezas a pegar a **otro jefe que sigue vivo** después de más de 25 s sin pegarle al actual → nuevo encuentro.
  - Sin jefe (mobs sueltos) se mantiene el cierre a los 25 s de siempre.
- **Jefes que desaparecen y reaparecen** (fases): la barra prioriza al jefe vivo presente; si el jefe sale temporalmente (sin cadáver) no se borra su registro y la pausa larga ya no cierra el encuentro.
- Textos de pausa actualizados en el Mini DPS y en la pestaña En vivo («con jefe vivo aguanta hasta 5 min sin daño para no resetear por mecánicas; sin jefe se cierra a los 25 s»), traducidos en los 6 idiomas.
- Prueba nueva `test-dps-mechanics.js`: mecánica de 40 s con jefe vivo sin reset, continuación del mismo encuentro, teletransporte en la misma zona, cambio de mapa, reset del jefe a vida completa y cierre a 25 s sin jefe. Todas las pruebas de DPS/jefes existentes siguen pasando.

## Novedades v1.12.4: traducción completa del overlay y repaso general de textos

- **Overlay de escritorio traducido del todo** (lo que se veía en inglés a medias): «Más mejoras», «Farmeo recomendado» y sus unidades (`net after energy · 1425 E · 35 cubes`, `1,12 M/cube net · 40 E/cube (3/day)`, `clear 9m est.`, `%/day`, `%/h of play`, `1×/week`), «Set de cartas recomendado», «Otros sistemas», `CP margin`, la nota de personaje importado, el pie (`Updated 0 s ago · Auto 5 min`), el panel **Ajustes del overlay** (Opacidad, Auto-actualizar, Ancho, Siempre encima, Bloquear clic, Activado/Desactivado/Bloqueado/Desbloqueado, atajos `Ctrl+Shift+…`), los títulos de los botones y los estados de carga/error.
- **Resúmenes de sistemas bien traducidos**: corregidas las plantillas que Google dejaba a medias (`10 piece(s) with lines to reroll (18 non-ideal line(s)) · estimated margin +18479 CP · IL 102 · interpolated, IL 110 enhanced…`, `5 families · 202 pets · reroll margin +11974 CP`) y añadido un glosario amplio de recambio (piezas, líneas, ampliar, fallo, éxito, cubo/día/semana, margen, etc.) para que cualquier texto dinámico que no coincida exacto se traduzca igualmente.
- **Repaso general**: también traducidos `Sin combate todavía`, el aviso de «cuando empieces un combate…» de En vivo, `Buscar actualización · v—` en la pantalla sin personajes y el tooltip «Origen del perfil». Comprobado en inglés con render real: overlay completo, ajustes, modo compacto, pantalla de bienvenida, modal de añadir personaje, tarjeta de actualización (todos sus estados), Mini DPS, solicitudes y las 11 pestañas del panel: **0 textos en español**.
- Los demás idiomas (PT/DE/FR/RU) heredan las nuevas entradas desde el inglés.

## Novedades v1.12.3: idioma automático del sistema solo la primera vez

- **Primer arranque**: si no hay idioma guardado (primera vez que se ejecuta la app), al iniciarse se consulta el **idioma del sistema** (Windows/Electron: `navigator.languages`, con variantes como `pt-BR`, `es-MX`, `en-GB`…) y se aplica solo entre los 6 idiomas disponibles (Español, English, Português, Deutsch, Français, Русский). Si el idioma del sistema no está soportado (p. ej. japonés) se usa inglés (o español si el sistema está en español).
- **Se guarda automáticamente** en la configuración (`localStorage['aion2mejora.lang']`) en ese primer arranque, aunque el idioma detectado sea español. En los arranques siguientes **siempre se usa el idioma guardado**: si más adelante cambias el idioma del sistema, la app ya no te lo cambia sola.
- El **selector de idioma** de la barra lateral sigue funcionando igual: al elegir otro idioma se aplica al instante y se guarda como preferencia para siempre.
- Probado con perfiles nuevos: primer arranque en `en-US` guarda `en` y un segundo arranque con el sistema en `de-DE` sigue en inglés; `pt-BR` guarda `pt`; `es-MX` guarda `es`; `ja-JP` guarda `en`; `fr-FR` guarda `fr`.

## Novedades v1.12.2: alas que sí puedes conseguir y cuadros de Panteón que ya tienes

- **Alas en Compras**:
  - Ya no te recomienda alas que **ya tienes**: se excluyen por id y también por nombre (el catálogo repite cada ala en versión light/dark; ahora solo se mira el bando de tu personaje: Elyos = light, Asmodian = dark). Adiós a ver «Alas de Talisra del vacío» cuando ya la llevas equipada.
  - Solo se listan como «conseguibles» las alas con constancia de que existen en **Global**: las «Alas selladas» que sueltan las mazmorras del catálogo (se indica la mazmorra: p. ej. *Forja Abismal: Ludra*) y las que menciona la guía PvE de Global. Las variantes no confirmadas (p. ej. *Alas oscuras de la llama escarlata*) ya no aparecen. Las que estén a la venta en tu mercado sí se muestran siempre con su precio.
  - Resultado con Kokasino (Elyos, ya tiene Talisra y las alas de mazmorra habituales): solo quedan **Alas de ola abismal** (+715 CP, BIS global, de Forja Abismal: Ludra) y **Alas de Nido del Dramata** (+195 CP).
- **Cuadros de Panteón que ya tienes**:
  - Nuevo botón **«Ya lo tengo»** en cada cuadro de la tabla de Compras y en la comparativa de Panteón. Al marcarlo, el cuadro **deja de recomendarse** en Compras, en el Resumen y en Qué hacer ahora, y deja de contar para la mediana de Kinah/CP. Se guarda por personaje en `data/pantheon-owned.json` (local, no se sube al repositorio).
  - En Compras aparece un desplegable **«Ya tienes N cuadro(s) marcados como tuyos»** con botón **«Quitar marca»** para deshacer. En Panteón las piezas marcadas salen atenuadas con el chip «Ya lo tienes» y su botón para quitar la marca.
  - La API nueva es `GET/POST /api/pantheon-owned` (por personaje); `/api/overview` aplica las marcas también a las acciones de «Comprar cuadro» del sistema Panteón y de Qué hacer ahora.
  - Nota: los IDs de decoración de Questlog no se pueden mapear al catálogo, por eso las marcas se ponen a mano y no se detectan solas.
- Traducciones nuevas de estos textos en los 6 idiomas (ES/EN/PT/DE/FR/RU).

## Novedades v1.12.1: el Party Finder solo aparece cuando está activo

- **La ventanita «Mini solicitudes» (Party Finder) se oculta automáticamente** si no tienes un Party Finder activo: solo se muestra cuando estás buscando gente (grupo publicado siendo líder) o cuando recibes solicitudes. Al dejar de buscar o cerrar la sala desaparece sola; cuando vuelves a publicar un grupo o te llegan solicitudes, reaparece automáticamente. Si la tenías desactivada a mano, sigue respetando tu ajuste.
- **Pestaña En vivo**: el bloque «Party Finder · Solicitudes» ya no se muestra inactivo con el mensaje de «No estás en ningún grupo de Party Finder». Solo aparece cuando hay un Party Finder activo; si estás en un grupo normal, se muestra únicamente una tarjeta compacta **«Tu grupo actual»** con sus miembros (sin nada de Party Finder). La tarjeta superior de estado también deja de mostrar el dato «Party Finder» cuando no está activo.
- **Selector de ventanitas**: la columna «Mini solicitudes» de la pestaña En vivo solo se muestra cuando hay Party Finder activo; el Mini DPS ocupa el ancho completo cuando no.
- El cambio es solo de visibilidad: la captura, el DPS y el resto de la app siguen funcionando igual. El menú de la bandeja sigue permitiendo activar/desactivar la ventanita manualmente.

## Novedades v1.12.0: Aion 2 Planner, multilenguaje y «Cosas a comprar»

- **Nuevo nombre: Aion 2 Planner**. La app, la ventana, la bandeja, el instalador (acceso directo y «Aplicaciones instaladas») y la documentación pasan a llamarse **Aion 2 Planner**. El archivo del instalador mantiene el nombre `Aion2-Mejora-Setup-1.12.0.exe` y el identificador de la app para que las instalaciones anteriores se actualicen solas; tus personajes y ajustes siguen en `%APPDATA%\aion2-mejora`.
- **Multilenguaje**: selector de idioma en el pie de la barra lateral con **Español, English, Português, Deutsch, Français y Русский** (se guarda en el equipo y se aplica al instante en el panel, el overlay, el Mini DPS, las solicitudes y el menú de la bandeja). El inglés está traducido como idioma principal; el resto usa inglés como respaldo si falta algún texto. Motor propio `public/i18n.js` + diccionarios `public/i18n/<idioma>.js`: traduce la interfaz, los sistemas, «Qué hacer ahora», Panteón, contenido, compras, avisos y tarjeta de actualización, conservando los términos del juego (Soul Add, Kinah, Daevanion, Arcanas…). Los diccionarios están en `public/i18n/<idioma>.js` (frases exactas, patrones con `{0}`, `{1}`… y glosario de recambio) y se pueden ampliar a mano; el motor conserva los términos del juego (Soul Add, Soul lines, reroll, Kinah, Daevanion, Arcanas…).
- **Compras (cosas a comprar con precios reales de tu servidor)**:
  - Nueva pestaña **Compras** (y tarjeta-resumen en **Resumen**) con el mercado de tu servidor: **compras que dan CP directamente**, ordenadas por Kinah/CP.
  - **Alas**: CP estimado que te daría comprar y equipar cada ala del catálogo (efecto equipado + colección al nivel 0) frente a tu ala actual; marca las que están **a la venta en tu servidor** con su precio, anuncios y Kinah/CP, y si no hay ninguna en venta muestra las mejores del catálogo.
  - **Lista de la compra de mejoras**: para el próximo paso de cada pieza, materiales necesarios (cantidad, precio unitario, anuncios, coste) y cuánto comprar; los ligados se indican sin precio; desglose por pieza (Kinah directo + materiales = coste total, K/CP) y **lista agregada** con el coste total a comprar.
  - **Cuadros de Panteón a la venta**: comparativa con stats divinos, CP, precio, K/CP y etiquetas de chollo/buen precio/caro.
  - Todo con **precios reales por servidor** de Questlog (los mismos que usa la app para valorar materiales) y enlace a Mejoras/Panteón. Módulo nuevo `lib/shopping.js`, integrado en `/api/overview` (`shopping`).
- **Resumen más visual y sin muros de texto**: «Recomendaciones de cartas y sistemas» rediseñado con **iconos reales de las cartas** (catálogo con iconos añadidos también al equipamiento), cambios de cartas como filas `origen → destino +CP`, y acciones compactas con icono de la pieza y la línea **«Poder de vuelo → Velocidad de movimiento %»** en lugar de párrafos. En **Sistemas**, las acciones de líneas de alma usan el mismo formato compacto con icono de la pieza y los detalles largos plegados en «Más detalles».
- **Inglés y demás idiomas**: el selector está disponible también sin personajes (pantalla de bienvenida); si el idioma del sistema no es español se elige automáticamente al primer arranque.

## Novedades v1.11.0: las líneas de alma (Soul Add + Qué rolear) juntas, con opción de separarlas

- **Un solo sistema «Líneas de alma»** en la pestaña Sistemas: Soul Add (añadir línea) y Qué rolear (Sync/Reset) aparecen **juntos** en una única tarjeta y una única ficha del mapa, con el margen sumado (Soul Add + Qué rolear).
  - Dentro de la tarjeta hay dos bloques claros: **Soul Add · añadir línea** (piezas sin línea, coste, ganancia media, líneas con CP e iconos de las piezas) y **Qué rolear · Sync / Reset** (piezas a rolear, líneas no ideales, margen, piezas ya bien e iconos). Las acciones se agrupan por bloque (top 3 + resto plegable) y los detalles/notas de ambos van juntos.
  - **Opción para separarlos**: botón **«Separar»** en la tarjeta combinada o interruptor **«Juntas / Separar Soul Add / Rolear»** en la cabecera del mapa. Al separarlos vuelven a salir como dos sistemas independientes (Soul Add y Rolear alma) con un botón **«Juntar líneas de alma»**. La preferencia se guarda en el navegador (`aion2mejora.sysSoulSplit`).
- En **Qué hacer ahora** se mantiene el filtro «Todo / Soul Add / Rolear líneas» (por defecto todo junto).
- **Publicación automática**: nuevo `npm run ship` (`dist` + `release`): cada versión que se publique lleva su instalador y `latest.json` a GitHub Releases para que la app instalada se actualice sola.
- Prueba visual con Chrome headless: por defecto 13 tarjetas (Líneas de alma combinada) y al pulsar «Separar» 14 tarjetas (Soul Add y Rolear alma por separado); al juntar de nuevo vuelve a 13.

## Novedades v1.10.1: aviso de actualización más limpio

- Las notas de la nueva versión en la tarjeta de actualización se muestran **sin Markdown** (sin `##`, `**`, viñetas ni código) y sin el encabezado repetido: solo las primeras líneas de novedades separadas por «·».
- `normalizeNotes` en `electron/updater.js` limpia las notas tanto si vienen de `latest.json` como del cuerpo de la release.

## Novedades v1.10.0: actualización automática (auto-update) desde GitHub Releases

- **La app instalada busca versiones nuevas sola**: al arrancar (a los ~6 s) y cada 4 h consulta la última release pública de `github.com/Kokete1/aion2-mejora/releases`. Si hay una versión mayor, aparece una **tarjeta flotante** («Nueva versión vX disponible») con **Actualizar ahora**, **Novedades** (abre la release) y **Luego**; también se puede buscar a mano con el botón **«Buscar actualización · vX»** del pie de la barra lateral o desde el menú de la bandeja.
- **Descarga y verificación**: descarga el instalador oficial con barra de progreso (% y MB/s), comprueba **SHA-256** y tamaño contra `latest.json` (o el digest del asset de GitHub) y avisa si no coinciden.
- **Instalación sin asistentes**: al pulsar «Reiniciar e instalar» ejecuta el instalador NSIS en silencio (`/S --updated --force-run`), la app se cierra y se vuelve a abrir ya actualizada; los personajes y datos de `%APPDATA%` se conservan.
- **Nuevo `electron/updater.js`** (sin dependencias nuevas): consulta GitHub, compara versiones (`compareVersions`), descarga con progreso y hash, instala y gestiona el estado (`idle/checking/available/downloading/ready/installing/error/dev`). `electron/main.js` lo arranca, expone IPC (`update:get-state/check/download/install/open-release`), añade «Buscar actualización» a la bandeja y `electron/preload-main.js` lo publica como `window.desktopUpdate`.
- **Publicación**: `scripts/publish-release.js` (+ `npm run release`) crea la release `vX` en GitHub, genera `dist/latest.json` (versión, notas, tamaño y SHA-256 del instalador) y sube el instalador y `latest.json` como assets. Las notas salen de la sección «Novedades vX» del README. Usa `GITHUB_TOKEN`/`GH_TOKEN` o el token guardado por GitHub Desktop / git credential manager. Flujo: `npm run dist` → `npm run release`.
- En desarrollo (`Iniciar.bat`/`npm start`) no se autoactualiza (solo la app instalada); variables `AION2_FORCE_UPDATE=1` y `AION2_UPDATE_CURRENT_VERSION` permiten probar el flujo.
- Prueba nueva: `test-updater.js` (versiones, selección de assets, comprobación, descarga con SHA-256 correcto/incorrecto e instalación con los argumentos esperados).

## Novedades v1.9.0: rediseño visual con imágenes del juego (estilo kisk / daevaos)

- **Sistemas de progresión, rehecho de arriba abajo**:
  - **Cabecera visual**: retrato del personaje, clase/IL/GS/CP, **dónut segmentado** con el reparto de los +51.282 CP de margen entre sistemas y 4 tarjetas de resumen (margen total, sistemas con margen, PvP aparte, inventario).
  - **Mapa de sistemas**: 14 tarjetas con ilustración propia, color por sistema, **+CP de margen**, barra y % del total; las que no tienen margen salen apagadas. Un clic aísla el sistema; otro vuelve a todos.
  - **Tarjetas por sistema** agrupadas en *Oportunidades de CP* / *Al día* / *Otros sistemas*, con cubierta ilustrada, barra actual vs margen, **widgets visuales** por sistema (fotos reales de habilidades/estigmas, piezas con líneas de alma, tablero de gemas por rareza, cartas Arcana con su icono, tableros Daevanion con barras e icono, títulos, ala equipada, familias de Genus y Mascotas con retratos, Panteón, PvP, monolitos…), top 3 de acciones y el resto/detalles/notas plegados.
  - Datos nuevos en el servidor: icono de las alas equipadas, iconos de familias de Genus y retratos de mascotas en `systems` (`lib/systems.js`), iconos de tablero Daevanion en el perfil en vivo (`server.js`) e iconos en los catálogos compactos de alas y mascotas (`scripts/add-catalog-icons.js` + `update-catalogs.js`).
- **Qué hacer ahora**: cabecera con retrato y CP, 3 tarjetas destacadas con foto/arte (mejor mejora, contenido para CP y para Kinah), y cada acción con **foto de la pieza/habilidad** (o arte del sistema), barra comparativa de % de mejora, CP, coste y Kinah; detalle textual recortado a 2 líneas; los mejores combates de farmeo llevan su emblema.
- **Mi equipo**: cabecera con retrato y tarjetas de resumen (piezas, con siguiente paso, al máximo, título), rejilla de **3 columnas** estilo kisk, tarjetas con icono grande, rareza, barra de progreso de mejora de la pieza y bloque de siguiente paso/coste reorganizado.
- **Mejoras CP/Kinah**: resumen en tarjetas visuales con iconos, iconos de objeto más grandes (46 px) en el plan y en el ranking, y tabla más legible.
- Ilustraciones SVG propias para los 14 sistemas (sin depender de la red) + iconos reales de PlayNC CDN (armas, armaduras, cartas, alas, mascotas, habilidades).
- Iconos de sistemas en el mapa y tarjetas: `public/app.js` (`SYS_ART`, `SYS_META`, `sysWidgetsHtml`, `sysVCardHtml`) y estilos nuevos al final de `public/styles.css`.

## Novedades v1.8.6: tiempo y DPS de los jefes arreglados (los mobs ya no contaminan el encuentro)

- **El combate del jefe empieza en el primer golpe al jefe**: antes el medidor mantenía el tiempo de los mobs que pegabas antes (el combate solo se cortaba tras 25 s sin daño), así que el DPS y la duración del jefe salían mezclados con la basura previa. Ahora, al golpear a un jefe se cierra el combate de mobs y empieza un encuentro nuevo en ese instante.
- **Si el jefe se reconoce tarde** (la app se abrió con el jefe ya delante y llega primero el gauge `Gauges_NT` sin `Spawn_NT`), el combate se recorta al primer golpe al jefe: se descartan los golpes a mobs anteriores y el tiempo empieza en el primer golpe al jefe.
- **El tiempo del jefe acaba en su muerte real**: antes, al morir, el tiempo se calculaba con el último golpe recibido (DPS disparado) y el combate seguía abierto 25 s más sumando golpes a mobs. Ahora se anota la hora de muerte (cadáver `EntityGone_NT` o `Gauges_NT` a 0) y el combate se cierra ahí, con el DPS y la duración congelados en el instante de morir (`Duración = muerte − primer golpe al jefe`).
- **Fases con vida 0**: si el jefe revive en una fase (vida 0 y vuelve a >0), el encuentro continúa (mismo inicio y mismo daño) hasta que muere de verdad; si pasan 3 s sin revivir, se confirma la muerte.
- **Mobs o jefes después**: cualquier daño posterior abre un combate nuevo; un golpe tardío al jefe recién muerto (≤1,5 s) sigue contando en su encuentro, y los golpes muy posteriores a un jefe muerto se ignoran. Varios jefes en el mismo encuentro (p. ej. dos a la vez) mantienen el combate abierto hasta que cae el último.
- `lib/aionLive.js`: registro de golpes del combate actual para recortar si el jefe se reconoce tarde, `onBossDead` (muerte pendiente/confirmada), `adoptBossTarget`, `rebuildFight`, `endedByBossDeath` y `boss.deadAt`; el snapshot congela el medidor en la muerte mientras está pendiente de confirmar.
- Prueba nueva: `test-dps-boss-time.js` (mobs→jefe, muerte y DPS final, basura posterior, gauge 0 con revivir, jefe reconocido tarde y dos jefes en un encuentro).

## Novedades v1.8.5: arreglo de la comparación de alas (Talisra vs espíritu del bosque)

- **Efecto «Owned» ya no se cuenta como si solo aplicara al equipar**: el efecto de colección de un ala está activo siempre que la posees, se equipe o no. Al cambiar de alas solo cambia el **efecto equipado**; antes «Equipar» sumaba el efecto Owned del ala candidata y restaba el de la equipada, inflando el margen (en Kokasino, +1380 CP al recomendar las de espíritu del bosque).
- **Ataque de jefe / Ataque PvE en alas**: el peso empírico de PvE del modelo (30,3 CP/punto) sobrevaloraba las alas de jefe; ahora se valoran como ataque normal (15 CP/punto, sin aumento de ataque). Con el criterio anterior las Alas de espíritu del bosque (Ataque de jefe +95) salían mejores que las de Talisra (+1380 CP); en el juego las de Talisra dan más CP.
- Resultado con Kokasino (Talisra equipada, ambas poseídas): Ya no propone cambiar de alas (margen 0; Talisra 2909 CP de efecto equipado frente a 1940 del bosque). Si llevara el bosque puesta, recomendaría equipar Talisra (+969 CP).
- La nota del sistema de Alas explica los dos puntos; la Amplificación de Daño de Jefe sigue a 0 CP porque el modelo empírico no la cuenta.
- Prueba nueva: `test-wings-equip.js`.

## Novedades v1.8.4: Panteón · estatuas, colosos y cuadros con mejores stats divinos y Kinah por CP

- **Nueva pestaña «Panteón»** en el menú lateral y tarjeta **Panteón · estatuas y cuadros** en Sistemas:
  - **Mejores stats divinos para tu personaje**: CP por punto de cada stat divino según tu contexto (en el Asesino de ejemplo: Destrucción 50,3 CP/pt, Sabiduría 38,4, Ilusión 28,1, Tiempo 20,3, Muerte 6,5, Justicia 4,1, Libertad 2,2, Vida 1,6) con lo que da cada uno y su dios (Zikel, Lumiel, Kaisinel…). Destino y Espacio dan 0 CP en el modelo empírico (MP/Aguante y Velocidad de movimiento/Bloqueo) y se indica.
  - **Comparativa de las 156 piezas** del catálogo (124 cuadros, 26 esculturas y 6 colosos): stats divinos, CP con tu contexto, grado, precio y Kinah/CP. Filtros por tipo (Todos / Cuadros / Esculturas / Colosos), orden por CP, Kinah/CP o precio, y «Solo con precio».
  - **Kinah por CP**: tabla de los cuadros con precio en tu servidor (26 en Kaisinel) ordenada de mejor a peor Kinah/CP, con la mediana y etiquetas **chollo** (≤60 % de la mediana), **buen precio**, **normal**, **caro** (>160 %) y **sin CP útil** (cuadros con Destino, que dan 0 CP en el modelo). En el ejemplo, mejor Kinah/CP: Kernon del oeste (77 CP por 500 K = 6.494 K/CP) frente a cuadros de 20-24 M con 200 CP.
  - **Acciones de compra**: las mejores compras por Kinah/CP aparecen como acciones (también en «Qué hacer ahora») con su coste real de mercado y CP, para comparar su % de mejora y % de Kinah como cualquier otra mejora.
  - La tarjeta de Sistemas muestra un resumen (mejores stats, mejor Kinah/CP y piezas con más CP) con enlace a la pestaña completa.
- `pantheonSystem` de `lib/systems.js` calcula todo desde el catálogo de equipo (campo `pan`), el modelo de CP y los precios de mercado de tu servidor; `GET /api/overview` lo envía en `systems` (`panteon.meta`).

## Novedades v1.8.3: «Qué rolear» en las líneas de alma (Sync/Reset) y opción para separarlo de Soul Add

- **Nueva recomendación «Qué rolear» por pieza**: con la guía PvE (líneas ideales por ranura), la tabla de soulbind (CP medio/máximo y % de salida) y tus líneas actuales, la app dice qué líneas no son ideales y cuáles buscar:
  - En el detalle de cada pieza aparece el bloque **«Qué rolear»**: p. ej. «cambia Resistencia a Perfecto % 3.2% (0 CP) por Velocidad de movimiento % (media +2.701 CP · 2,4 % de salida)»; si todas tus líneas son ideales (o habilidades aceptables) indica que no hace falta rolear; si tus líneas no ideales ya dan más CP que las ideales que faltan, lo dice y no propone gastar. También muestra la **tasa de vinculación** (Bind con Soul Codex sube las líneas actuales sin cambiarlas).
  - Solo propone cambios que dan más CP que la línea actual, emparejando la peor línea no ideal con la mejor ideal que falte (por CP medio; desempate por prioridad de la guía), con su % de salida. Los objetivos incluyen el relleno de habilidad que admite la guía (pasiva en armaduras/accesorios, activa en anillos).
- **Las líneas de habilidad de la vinculación ya cuentan**: se leen los `subSkills` de la API oficial (p. ej. «Defense Break +1»); la tabla les da +200 CP por nivel a las activas y +100 CP a las pasivas, y se marcan como «Guía PvE ✓» cuando son el relleno recomendado. En el personaje de ejemplo las líneas de alma pasan de 53.361 a 57.842 CP (12 piezas con habilidades).
- **Sistema separado «Líneas de alma · qué rolear (Sync/Reset)»**: nueva tarjeta en Sistemas con sus propias acciones (hasta 10 piezas), detalle pieza por pieza (incluye Bind si la tasa es <100 % y el % de salida) y notas (Sync tira una línea con Synch Stones; Reset tira todas con Soul Codex: Reset). «Líneas de alma · añadir (Soul Add)» queda como tarjeta aparte con el mismo contenido de antes. Ambas tienen su botón «Aislar».
- **Opción para separarlo en «Qué hacer ahora»**: nuevas pestañas **Todo / Soul Add / Rolear líneas** en la sección de mejoras; cada acción de alma lleva su tipo (`soul-add` o `soul-reroll`) y el filtro deja ver solo las de añadir línea o solo las de rolear (en Sistemas ya van en tarjetas separadas).
- **Reconstrucciones conservan los sistemas de Questlog**: al rehacer un personaje desde la API de NC se conservan Genus, alas, mascotas, Panteón, monolitos, apariencias, Abismo, títulos en colección, checklist y monedas que ya tuviera (la API oficial no los trae), para que «Actualizar» no vacíe esos sistemas.
- `GET /api/overview` añade `soulReroll` por pieza y `soulroll` en `systems`.

## Novedades v1.8.2: arreglo de los «huecos de piedra de maná» fantasma (datos viejos de las piezas) y «Actualizar» que relee el equipo

- **Por qué salía «Rellenar 8 hueco(s) de piedra de maná» sin haber huecos**: la app guardaba el detalle de cada pieza tal como estaba al analizarla y solo volvía a analizar si cambiaba el equipo de nivel (objeto, +nivel o ampliación). Meter o cambiar piedras de maná (o líneas de alma) no cambia el +nivel, así que el análisis se quedaba con las piedras viejas: en un personaje de ejemplo faltaban las 4 piedras del casco y las 4 del segundo pendiente (8 huecos fantasma, +1.792 CP). Además, la caché de detalles de objeto de la API oficial se guardaba por objeto+ranura+nivel sin el personaje y duraba 30 días, así que un análisis podía reutilizar datos viejos (o de otro personaje) al reconstruirse.
- **Caché de detalles por personaje**: `lib/nc.js` guarda ahora los detalles de objeto con servidor y personaje en la clave y descarta las claves antiguas sin personaje; la pieza equipada (nivel actual) se pide siempre fresca a la API al analizar (`useCache: false` en `lib/builder.js`), así que piedras de maná, líneas de alma y tasa de vinculación se releen en cada análisis.
- **«Actualizar» rehace el análisis siempre**: el botón «Actualizar» envía `force: true` a `/api/update/sync` y reconstruye el personaje aunque el +nivel del equipo no haya cambiado (releyendo las piezas); la auto-actualización de cada 5 min sigue siendo ligera (solo reconstruye si cambia el equipo de nivel).
- **Trazabilidad de huecos de piedra de maná**: el sistema *Piedras de maná y sagradas* indica ahora en el resumen «N hueco(s) libre(s)» o «sin huecos libres», añade un detalle «Huecos de piedra de maná (N de M ranuras)» con las piezas y cuántos huecos tiene cada una, y la acción «Rellenar N hueco(s)» lista esas piezas y muestra su coste Kinah (antes salía como «Sin Kinah»).
- Personajes ya analizados antes del arreglo: al pulsar «Actualizar» se reconstruyen con las piedras y líneas reales (el personaje de ejemplo pasa de 56/64 a 64/64 piedras y desaparece la acción de rellenar huecos).

## Novedades v1.8.1: guía PvE de Kanonxo integrada (líneas ideales, topes de Accuracy/Crítico, BIS de Genus, Arcanas, Daevanion y alas)

- **Fuente estructurada**: `data/guide-pve.json` y `lib/guide.js` recogen la guía PvE de Kanonxo (Global, actualizada el 17-dic-2026; `docs.google.com/document/d/11u4wLCG1WfL-xSka2Aze0rI9vYRa7mq3N3Gp1bt0AWY`). Los datos de la guía complementan a la tabla de soulbind y al modelo empírico de CP: no cambian el CP, afinan la información y las recomendaciones.
- **Líneas de alma recomendadas («Guía PvE») por ranura**: cada línea actual del detalle de pieza y cada opción de Soul Add indican ahora si son de las recomendadas por la guía para esa ranura (arma/guardia: Amplificación de daño, Velocidad de combate, Amplificación de arma, Fuerza, Golpe múltiple, Precisión, Ataque; casco/capa: Doble oportunidad, Aumento de ataque, Ataque; hombreras: Doble oportunidad, Amplificación de crítico, Ataque; peto: Perfecto, Amplificación de daño, Ataque; grebas: Aumento de ataque, Perfecto, Tolerancia al daño, Ataque; guantes: Perfecto, Velocidad de combate, Ataque; botas: Perfecto, Velocidad de movimiento, Ataque; collar: Velocidad de combate, Fuerza, Ataque y Acierto si hace falta; pendientes: Velocidad de movimiento, Fuerza, Precisión, Ataque y Acierto si hace falta; anillos: Fuerza, Precisión, Ataque; el resto, habilidades). Se muestra con la etiqueta azul **«Guía»** (y «Guía PvE ✓» en las líneas actuales), junto a la etiqueta verde **«Buena»** (las 3 de más CP) y al % de la tabla de soulbind. La guía ordena por rareza de tirada, no por valor de daño.
- **Requisitos de Accuracy y Crítico por raid** en *Contenido eficiente*: Forja Abismal: Ludra Hard (jefes 1-2 Rahu/Ketu: 1200 Accuracy / 1600 Crítico; jefe 2 Ludra: 1200 / 1750), Corroded (KR: 2350 / 2500), Chalice of Muspel Normal (sin datos) y Hard (KR: 2800 / 3150). Incluyen todas las fuentes (atributos, PvE Accuracy, buffs) y el tope de Crítico en Global es el 50 %.
- **Genus Insight**: las acciones y el detalle usan las líneas BIS de Global de la guía por tablero y ranura (Línea 4 primero: Cogni daño %, Fera amplificación de arma, Natura daño JcE > golpe múltiple > Perfecto, Varian amplificación frontal/trasera, Especial Golpe demoledor; Líneas 1/5 Ataque máximo > Ataque adicional; Líneas 3/6/9 Crítico/Acierto > Daño de fragmento de poder si ya llegas a los topes; Línea 7 Tolerancia al daño > Aguante; Líneas 2/8 PV % marcadas como no prioritarias y fuera de las acciones) y los pasos de la guía (subir los tableros a nivel 9 sin bloquear, Auto Analyze de la Línea 4 en Único, priorizar el tablero Especial y orden Línea 4 > 1/5 > 6/9 > 7 > 2/8). Las acciones siguen mostrando el CP del modelo empírico y avisan cuando una estadística BIS no da CP en el modelo.
- **Más notas de la guía en Sistemas**: Daevanion (prioridad de habilidades activas a nivel 12/16/20 y nodos sin valor PvE: Resistencia a golpe demoledor en Triniel, Tolerancia al daño crítico en Vaizel y Tolerancia al daño de arma en Marchutan; Azphel es PvP; Ariel es el tablero PvE), Arcanas (setups Global de Golpe demoledor y CDR, líneas clave Cáliz/Campana/Espejo, craftear primero el Cáliz, cada nivel da +1 a una línea aleatoria hasta nivel 5) y Alas (Alas de ola abismal de Ludra son BIS en Global; top de alas por clase en KR; al subir nivel solo mejoran la primera línea «Owned» y la última oculta).
- **Fuentes y método**: nueva sección **«Guía PvE de Kanonxo»** con las prioridades de estadísticas de daño en Global (Golpe demoledor > Amplificación frontal/trasera > Amplificación de arma % > Amplificación de daño % > Amplificación de crítico %; Ataque > Ataque máximo > Ataque adicional), notas de Acierto/Crítico/Defensa/Tolerancia/Aguante/Poder de fragmento/Multi-hit y el resumen de la fórmula de daño de la guía.
- `GET /api/overview` añade `guide` (topes de raid, prioridad de estadísticas y textos de la guía para la interfaz). `data/guide-pve.json` y `build/data-clean/guide-pve.json` se incluyen en el instalador.

## Novedades v1.8.0: «Qué hacer ahora» (nueva vista por defecto) y líneas de alma con la tabla de soulbind

### Nueva vista por defecto «Qué hacer ahora»
- La app abre ahora en la pestaña **«Qué hacer ahora»** (primera del menú; **Resumen** se mantiene como segunda pestaña). Reúne en una sola pantalla lo próximo que más te conviene:
  - **Mejoras: cuánto mejoras y cuánto Kinah cuesta.** Lista las acciones con CP (el siguiente paso de cada pieza de equipo + las acciones de sistemas: Soul Add, Arcanas, Daevanion, habilidades, piedras de maná…). Cada fila muestra **+CP**, **% de mejora** (CP que da ÷ tu CP actual × 100), **coste en Kinah** y **% de tu Kinah actual** (coste ÷ el Kinah que indiques × 100), con aviso de si te llega o cuánto te falta y las horas estimadas de farmeo en tu mejor mazmorra de Kinah. Puedes ordenar por **% de mejora** (lo que más sube tu CP) o por **% de Kinah** (lo que menos parte de tu Kinah gasta). El Kinah actual se escribe en la propia vista y se guarda en el navegador por personaje.
  - **Contenido para CP.** Qué mazmorra te da más rentabilidad para avanzar en CP y **por qué**: cuánto cubre por día de energía de los materiales que piden tus próximas mejoras (equipo y sistemas), con el detalle de cada material, cobertura %, runs que faltan y para qué mejora sirve; incluye las 5 mejores, la siguiente mazmorra bloqueada por CP y cuánto falta.
  - **Contenido para Kinah.** Qué mazmorra da más Kinah y **por qué**: Kinah neto por hora, por cubo y por día después del coste de la energía Odyle, con las 5 mejores y su desglose.
- Resumen superior con las 3 recomendaciones clave (mejor mejora, mejor contenido para CP, mejor contenido para Kinah) clicables.
- `GET /api/overview` añade `whatNow` (calculado en `lib/whatNow.js`). Los objetivos de colección a largo plazo («Completar colección de títulos») no entran como acción inmediata; las runas de enfrentamiento siguen fuera por defecto.

### Líneas de alma (soulbind) valoradas con la tabla de escalado
- **El CP de cada línea de alma sale ahora de la tabla «Soulbind Stat Scaling»** (hoja `Combined` del vídeo *Why You are Missing 100k+ Combat Power*, guardada en `data/soulbind-stats.json`): CP que da cada estadística por ranura (14 ranuras), por etapa de engranaje (**IL 86**, **IL 86 mejorado**, **IL 98 mejorado**, **IL 110 mejorado**, **IL 126 mejorado**) y por tirada, más la probabilidad («Chance %») de cada línea en su ranura.
- **Columna por pieza**: IL 86 sin mejorar (sin ampliar y por debajo de +15) → «86 IL Gear»; IL 86 mejorada (+15 o ampliada) → «86 IL Gear Enhanced»; IL 98/110/126 → su columna «Enhanced»; IL intermedias (94, 102, 118…) → interpoladas entre las dos columnas más cercanas. Las piezas por debajo de IL 86 o sin tabla (pulseras) siguen usando el modelo empírico de atreia.app como respaldo.
- **CP de una línea = CP de la tabla × valor de la tirada**: los valores de la hoja son para la tirada máxima; la app guarda el CP por unidad de cada estadística y lo multiplica por tu valor real (p. ej. Velocidad de combate 14,5 % en arma IL 126 = 10.000 CP; 13 % en una daga IL 102 = 7.163 CP, frente a los 2.579 CP que daba antes el modelo empírico).
- **Solo suman las estadísticas que la tabla considera CP**: PV, MP, bloqueo, ataque trasero/frontal, evasión, resistencias, regeneración, etc. se muestran como «Sin CP» y no suman. La tabla también valora líneas que antes daban 0 o muy poco: Tolerancia al daño de arma, Tolerancia al daño, Tolerancia al daño crítico, Aumento de ataque/defensa, Recibido de curación, Golpe demoledor, Doble resistencia, etc.
- **Detalle de pieza**: cada línea muestra su CP, su **% de salir** y una insignia con la columna de la tabla usada («Tabla · IL 98 mejorado», «IL 102 · interpolado»…). En un personaje de ejemplo, las líneas de alma de su equipo pasan de sumar 26.383 CP con el modelo empírico a 53.361 CP con la tabla.
- **Soul Add (línea adicional)**: las líneas posibles (las estadísticas del objeto + la línea de habilidad: activa +200 CP en armas/guardia/anillos, pasiva +100 CP en armaduras/accesorios) se ordenan de mayor a menor CP, las 3 mejores se marcan como **«Buena»** y cada una indica su CP medio (a tirada media), su CP máximo y su **% de salida**. La media de Soul Add sigue siendo simple entre todas las líneas posibles (no se pondera por el %), y se muestra aparte la media si toca línea con CP.
- **Sistema «Líneas de alma (Soul Add)»**: total actual, margen y acciones usan la tabla; el detalle indica las columnas usadas por tus piezas, las mejores líneas de cada Soul Add y el respaldo empírico para pulseras/IL < 86.
- `data/soulbind-stats.json` y `build/data-clean/soulbind-stats.json` incluyen la tabla (CP GAIN por ranura/columna, Chance %, tirada máxima de referencia del catálogo y CP por unidad); `lib/soulbind.js` contiene la lógica.

## Novedades v1.7.9: tiempos de enrage corregidos por variante (Decaying Durvati en Hard son 4:00, no 5:00)

- **El timer de enrage ya usa el tiempo real de cada variante de jefe**. Los tiempos anteriores salían de una guía de Aion2Data que daba un único valor por jefe y se aplicaba a todas sus variantes; por eso **Decaying Durvati** (`2300155`, Conquest [Hard]) mostraba 5:00 cuando en el juego enfurece a los **4:00** (y la variante de Conquest `2310509` se quedaba sin timer, y la de Exploration `2300509` mostraba 5:00 cuando no tiene).
- Se han revisado las **342 variantes** contra la ficha de cada NPC en **aion2.gg** (cliente Global) y corregido 26:
  - **Decaying Durvati**: `2300155` Hard **04:00**; `2310509` Conquest **05:00**; `2320509` Stage 1 05:00; `2300509` Exploration sin enrage.
  - **Awakened Alturadon** Hard `2300243` 04:00; **Afflicted Bakarma** Conquest `2311301` 05:00 / Hard `2321301` 04:00; **Nathara** Conquest `2311403` 05:00 / Hard `2321403` 04:00; **Ultimate Berk** Transcendence `2330171` 05:00; **Divine Auldor** Transcendence `2330218` 05:00; **Transcendent Bakarma** `2330424` 05:00.
  - **Terminator Bargott** `2301208` 10:00; **Vakron** `2300582` 03:30; variantes de Exploration/antiguas sin enrage (Atiel `2300601`, Alturadon `2300188`, Bakarma `2301301`, Nathara `2301403`, Basilus `2301603`, Kaldrix `2301061`/`2301091`, Berk `2300172-174`/`2320172-174`).
- **Jefes restaurados de la caché**: su rage se toma siempre de `bosses.json` actualizado, no del valor guardado en `live-cache.json`, para que un reinicio no recupere un tiempo viejo.
- `data/bosses.json` y `build/data-clean/bosses.json` actualizados (82 variantes con Enrage propio; el resto sin enrage).

## Novedades v1.7.8: morir y revivir en un combate ya no pierde el DPS al jefe

- **`CharDie_NT` (`0x8D04`)**: se decodifica la muerte de personajes y NPCs. Si muere tu personaje se marca la muerte (y «caído» en los marcos de grupo) **sin cerrar el combate**; si muere un compañero se marca caído pero su daño y el combate siguen.
- **Revivir conserva todo el combate**: al elegir revivir, el juego manda `MyCharAppear_NT` al recargar el mapa; si acabamos de morir y el combate sigue vivo (jefe vivo), ese paquete ya **no reinicia el medidor**: se conservan el daño total, el **daño/DPS aplicado al jefe**, su vida y rage, los participantes y el grupo, actualizando sólo la clave de entidad propia (nueva o la misma). Los golpes posteriores a revivir se suman al mismo combate.
- Funciona también si `MyCharAppear_NT` llega con la misma clave o si llega un primer `MyCharAppear_NT` aún con vida 0: sigue constando la muerte y el siguiente (ya con vida) conserva el combate.
- Un `MyCharAppear_NT` con clave nueva **sin haber muerto** (cambio de zona/teletransporte) sigue cerrando el combate como antes; morir y cambiar de conexión/zona (`lock`) también lo cierra; y si el jefe muere mientras estás caído, al volver el combate se cierra normalmente.
- **`MyCharAppear_NT` más completo**: ahora se leen también `dbid` (identidad fiable del personaje), `mapId`, `state` (vida/máxima) y efecto de teletransporte; el `dbid` propio sale siempre de ahí y se usa para detectar cambios de personaje. Si un parche cambiara el formato, se conserva al menos `key/detail` (lectura parcial tolerante).

## Novedades v1.7.7: filtros del sistema de DPS para que no se rompa con datos raros o cambios del juego

- **Filtros de daño** (`SkillEffect_NT` / `SkillEffectByAbnormal_NT`): se descartan los golpes fallados o resistidos (`hitType` 1 y 6), valores no finitos o absurdos (> 1.000.000.000 en un golpe), objetivos inválidos (`key` 0) y auto-golpes. Se mantienen las exclusiones de efectos (`data/effect-exclusions.json`: curas, escudos, barreras, aturdimiento…). Si un parche del juego cambia algo, los valores raros se ignoran en vez de ensuciar el total.
- **Filtros de atribución y claves de grupo**:
  - **Cambio de personaje**: si entra otro personaje de la cuenta (cambia nombre, clase o servidor), se limpia por completo el contexto del anterior (party, sala, entidades, jefes, combate y `dbid` propio); antes podía heredar el `dbid` del personaje anterior y arrastrar su party. La caché guarda ahora `partyOwner`/`roomOwner` (nombre + servidor + clase) y solo restaura party/sala si coinciden con el personaje actual.
  - Las claves de entidad restauradas de la caché al abrir la app quedan **sin verificar** y no atribuyen daño hasta que las confirma un paquete de la sesión (un `PartyUpdateMemberHPMP_NT` coherente, un `CharAppear_NT` con su `dbid` o un `PartyInfo_NT`). En cuanto se confirman, el daño del grupo cuenta con normalidad.
  - **Colisión de claves**: si un `PartyUpdateMemberHPMP_NT` llega con una vida máxima que no cuadra con la del miembro (la clave pasó a otra entidad), no se le asigna esa vida y se desenlaza la clave; si el registro de entidad era sintético (creado desde el miembro y no por `CharAppear`), se borra para que los golpes de esa clave no se le atribuyan.
  - Los miembros del grupo con clave confirmada en la zona siguen atribuyendo daño aunque salgan del rango de visión; las claves viejas se descartan cuando `CharAppear_NT` muestra que pertenecen a otro jugador (con `keyVerified` por miembro).
- **Filtros de jefes**:
  - Un NPC desconocido (sin ficha en `bosses.json`) con vida de jefe que aparece **en oleada** (≥ 2 ejemplares vivos con el mismo `npcId`, p. ej. varios mobs de 20 M) se degrada a monstruo normal y no se muestra como jefe; el `npcId` queda vetado en esa zona hasta cambiar de zona/conexión. Si era el jefe de la barra, la barra se retira.
  - La caché de jefes (`bossNpcs` de `live-cache.json`) solo guarda y restaura **jefes conocidos** de `bosses.json`: los «Jefe» genéricos de NPCs desconocidos ya no se cuelan en la caché ni reaparecen tras reiniciar.
- **Diagnóstico**: `GET /api/live/debug` añade `filters` (contadores de golpes ignorados por fallo/inválidos, lanzadores ignorados, claves sin verificar, colisiones de clave y jefes degradados) y `multiNpcIds` (NPCs vetados como jefes por aparecer en oleada).

## Novedades v1.7.6: el DPS vuelve a contar a todos los compañeros del grupo (Party Finder / caché de otra sesión)

- **Party desde la sala del Party Finder**: cuando la sala ya está en la mazmorra (`dungeonState` 2 o 3), sus miembros se usan para reconstruir la party si no han llegado los paquetes `PartyInfo_NT` / `PartyAddMember_NT` (por ejemplo, si abres la app con el grupo ya formado dentro) o si la party guardada no coincide; las claves de entidad se enlazan por `dbid` con los `CharAppear_NT` de la zona. El **Mini DPS** y **«En vivo»** vuelven a mostrar el daño y DPS de todos los miembros, no solo el tuyo.
- **Caché de party/sala/entidades sólo de la misma sesión**: antes, al abrir la app horas después (p. ej. al día siguiente), se restauraba la party de la sesión anterior (12 h de margen) y el medidor sólo atribuía daño a tu personaje; ahora party, sala y entidades se restauran solo si se confirmaron hace menos de 30 min (`partyAt` / `roomAt`). Un reinicio rápido de la app en la misma sesión sigue conservando grupo y claves.
- Al salir o ser expulsado de la sala se limpia la party derivada de ella; si cambias de sala se rehace con la nueva; los paquetes reales de grupo (`PartyInfo_NT`, `PartyAddMember_NT`) siguen teniendo prioridad y confirman la party.
- **Barra blanca de enrage también en jefes sin `Spawn_NT`**: si un jefe solo se detecta por sus `Gauges_NT` (barra genérica «Jefe») y su vida máxima (del servidor o estimada con la primera vida vista) coincide con la de jefes de la base que comparten el mismo rage — por ejemplo 15.504.000 PV = Kromede's Desire / Ferocious Horn Nuakum, ambos 300 s — se adopta ese tiempo de rage y se muestra la barra blanca con su cuenta atrás aunque no llegue el spawn (si la vida no identifica a un jefe con rage, o varios candidatos no coinciden, no se inventa rage).
- **Diagnóstico**: `GET /api/live/debug` añade ahora `party` (miembros con su clave de entidad, `fromRoom`, `at`) y `room.dungeonState` / `room.at`.

## Novedades v1.7.5: barra blanca de enrage en los jefes (estilo Questlog) y solicitudes del Party Finder que se limpian al rechazarlas o caducar

- **Barra blanca del tiempo de rage encima de la vida del jefe**, como en Questlog: una tira blanca sobre la barra del jefe y una línea vertical luminosa en su borde que se van desplazando de derecha a izquierda conforme baja el tiempo de enrage restante (al empezar ocupan todo el ancho y al llegar el rage desaparecen y se muestra `ENRAGED`). Está en el **Mini DPS** (horizontal y vertical) y en la barra de jefe de **En vivo**; solo aparece cuando el jefe tiene rage pendiente (no en jefes sin rage, muertos ni ya enfurecidos).
- **Las solicitudes del Party Finder ya no se quedan estáticas**:
  - **Al rechazar** a un solicitante en el juego, el líder recibe la respuesta `DungeonRoomApplyResponse_RS` (`0x9709`); si en la ventana de gracia no llega un alta (`DungeonRoomAddMember_NT`), se descarta la solicitud más antigua pendiente (mismo criterio que Questlog). Al **aceptar** se quita por id el miembro que entra y no se toca a los demás.
  - **Al no aceptarla**, cada solicitud caduca con el `expireTime` que trae `DungeonRoomApply_NT` (`0x9707`), convertido al reloj local con el reloj del servidor (`MapFrame_NT`, `0x3600`); un barrido por segundo y el propio snapshot eliminan las caducadas. Si el paquete no trae caducidad se usa un margen de 60 s. La cancelación del solicitante (`0x9725`) y el alta (`0x970b`) siguen quitándolas al instante.
  - Con la lista vacía, el mini panel muestra «Grupo publicado · esperando solicitudes» (o se oculta si ya no diriges el grupo) y «En vivo» pasa a «0 solicitudes».
  - **Reconocimiento del líder corregido**: si el `dbid` propio guardado no coincide con el de las listas de grupo/sala (p. ej. procedente de `CharAppear_NT`), se identifica por nombre + servidor y se corrige, de modo que `isLeader`, el aviso «Tú diriges» y el mini panel funcionan aunque el dbid inicial fuese otro. `GET /api/live/debug` añade ahora sala, solicitantes con su caducidad y `serverOffset`.

## Novedades v1.7.4: barra de jefe con vida estimada si no llega el `Spawn_NT` y jefes persistentes entre reinicios

- **La barra del jefe ya baja y muestra vida aunque no se conozca su vida máxima**: si el jefe se detecta solo por sus `Gauges_NT` (por ejemplo, la app se abrió con el jefe ya delante y su `Spawn_NT` no llegó), se estima la vida máxima con la primera vida vista o con `vida actual + daño recibido` (máximo histórico, para que la barra no repunte). El porcentaje y el total se muestran con `~` (`~53,6%`, `11,53 M / ~15,04 M`), la barra rellena disminuye con la vida y el tiempo de muerte sigue funcionando.
- **Jefes persistentes entre reinicios**: los jefes identificados (nombre, NPC, vida máxima, rage) se guardan hasta 1 hora en `live-cache.json` y se restauran al abrir la app; se limpian al cambiar de zona/puerto. Si reinicias la app dentro de la mazmorra, el siguiente pull conserva la barra real de Kromede (nombre, %, rage y vida máxima) aunque no vuelva a llegar su `Spawn_NT`.
- **Diagnóstico**: `GET /api/live/debug` devuelve los últimos `Spawn_NT` decodificados, jefes conocidos, objetivos del combate y estadísticas de captura para comprobar qué llegó.
- Se mantiene el lector de `Spawn_NT` para los formatos antiguo y 2.0.16 (parche del 16-dic-2026) y el resto de mejoras de jefes de v1.7.2.

## Novedades v1.7.3: las Runas de enfrentamiento (Clash Rune) son opcionales, no se recomiendan siempre

- **Las runas ya no se recomiendan por defecto**: subir una Runa de enfrentamiento no siempre es una opción (se destruye si falla la mejora, sin bonificación por fallos, y gasta `Pergamino de mejora de Runa de enfrentamiento (vinculado)`). Quedan fuera de:
  - las **mejores mejoras** del Resumen, la insignia de Mejoras y **el Mini overlay**;
  - el ranking «Solo siguiente paso», el **planificador por presupuesto** y los **materiales pendientes** de «Fuentes»;
  - los **totales** de CP potencial, coste y pasos con coste.
- En **Mejoras CP/Kinah** se muestra aparte el bloque de runas (pasos, CP y coste potencial, con el aviso de destrucción y pergaminos ligados) y hay una casilla **«Incluir runas de enfrentamiento»** (desactivada por defecto, se recuerda) para verlas en el ranking y planificarlas si quieres; en ese caso aparecen marcadas como «Runa · opcional» junto a su riesgo de destrucción.
- El planificador indica en su nota si las runas quedan fuera o si se han incluido.

## Novedades v1.7.2: ocultar/mostrar el Mini DPS, nuevo orden del medidor y arreglo de la barra de jefe (Kromede)

- **Ocultar y volver a mostrar el Mini DPS**: nuevo botón en los controles rápidos de la barra superior (`Ocultar DPS` / `Mostrar DPS`). Al ocultarlo la ventanita desaparece de la pantalla y se desactiva el modo colocar; el botón queda visible para volver a mostrarlo cuando quieras. También se puede alternar con `Ctrl+Mayús+D`, desde la bandeja o con el interruptor «Visible/Oculto» de «En vivo», y el estado se recuerda al reiniciar.
- **Nuevo orden del Mini DPS**: primero la fila del último combate (estado, tiempo, daño total y DPS total), después los indicadores de DPS por jugador y **debajo la barra de vida del jefe**; se aplica en horizontal y en vertical.
- **Barra de jefe en Kromede (Fire Temple) y tras el parche del 16-dic-2026**:
  - El cliente 2.0.16 cambió el paquete `Spawn_NT` (`0x3641`) añadiendo dos bytes delante del flag de nombre; por eso ya no se leían los spawns de los jefes y la barra desaparecía. El lector acepta ahora los dos formatos (antiguo y 2.0.16) validando el trailer de vida `64 00 00 00 64 00 00 00`, comprobado también con tráfico real del juego.
  - `data/bosses.json` añade la vida base de los jefes y marca los escalados por tamaño de grupo (`ps`), como **Kromede's Desire** en Exploración (360.000 × jugadores); también completa el tiempo de Frenzy de la variante 2330371 (300 s).
  - Un nombre en el spawn ya no descarta al jefe; se ignora la «Roca gaseosa» de Fire Temple (entidad de mecánica con vida de jefe) y el jefe se recupera si sus `Gauges_NT` vuelven a marcar vida tras un 0 puntual.
  - Si al abrir la app el jefe ya estaba delante y no llega su `Spawn_NT`, los `Gauges_NT` de vida alta crean una barra genérica «Jefe» (con su vida actual) que se completa con nombre, rage y vida máxima en cuanto llega el `Spawn_NT` o un gauge con máximo.

## Novedades v1.7.1: «Habilidades y estigmas» tiene en cuenta las Arcanas y si la habilidad te renta

- **Límites reales por Arcanas** en Sistemas de progresión → Habilidades y estigmas:
  - El margen ya no promete subir todo a Nv.20: en activas y pasivas los **puntos de habilidad** llegan hasta **Nv.10**, los **nodos Daevanion** (se leen tus nodos abiertos y a qué habilidad sube cada uno) suman hasta **+4** (Nv.14), los **anillos** hasta **+2** (Nv.16) y las **Arcanas** cubren el resto hasta **Nv.20**. Las Arcanas **nunca** suben estigmas.
  - Se muestran tus **cartas Arcana equipadas** y cuántos niveles de habilidad aportan (líneas por grado + mejoras `+N`). El **margen «sin Arcanas»** (el que suma al total de sistemas) solo cuenta niveles alcanzables con puntos, nodos Daevanion y anillos; el **techo «con Arcanas»** es condicional (no se suma) y depende de tener una línea Arcana en esa habilidad: Cáliz + Pergamino/Brújula en activas, Cáliz + Campana/Espejo en pasivas (la Balanza cuenta como Cáliz).
  - Las subidas que tocan Arcanas (de Nv.16 en adelante) salen en su propio bloque, marcadas **«requiere Arcanas»**, indican si la habilidad ya tiene niveles que solo pueden venir de Arcanas y qué carta habría que mejorar; no entran en las recomendaciones principales del inicio.
- **Solo se recomiendan habilidades que te rentan**:
  - Se priorizan activas equipadas que escalan con el nivel (daño/sanación) o ya están invertidas (nivel alto, nodos Daevanion abiertos, Arcanas), pasivas alineadas con tu rol (DPS / tanque / sanador) y estigmas equipados dentro del top 4 y cerca de su siguiente hito (Nv. 5/10/15/20).
  - Se descartan activas sin equipar, activas de utilidad sin escalado o de nivel bajo sin invertir, pasivas de utilidad/defensa fuera de rol y estigmas fuera del top 4 o con saltos pequeños lejos de su hito. Todo lo descartado aparece en **«No compensan ahora»** con el motivo.
  - Cada acción explica por qué renta, qué desbloquea el siguiente nivel (hitos de especialización Nv. 8/12/16/20; estigmas 5/10/15/20) y de dónde sale: puntos de habilidad (con su coste), nodos Daevanion sin abrir, línea de anillo o línea Arcana.
- **Datos**: catálogos `skills` y `daevanion` ampliados (tipo de efecto, escalado, hitos de especialización y nodo Daevanion → habilidad + nivel) y copiados a la plantilla del instalador.

## Novedades v1.7.0: barra de vida del jefe y tiempo de rage (¿llegamos con este DPS?), estilo Questlog

- **Barra de vida del jefe en tiempo real** (en el **Mini DPS** horizontal y vertical y en la tarjeta **DPS del combate** de «En vivo»): nombre del jefe, mazmorra, vida actual / máxima, porcentaje y barra rellena según la vida restante, con el mismo lenguaje visual que el medidor de Questlog (barra roja, porcentaje grande a la derecha y aviso de estado).
- **Tiempo de rage (Frenzy / enrage) y veredicto con el DPS actual**:
  - Cuenta atrás del rage desde el primer golpe al jefe (`Rage en 04:17`), tiempo estimado de muerte con el DPS actual al jefe (`Muere en 00:49`), y veredicto claro: **«✓ Llegas antes del rage (+03:27)»** en verde o **«✗ No llegas con este DPS (faltan 00:32)»** en rojo.
  - En «En vivo» se muestra además el **DPS necesario** para matarlo antes del rage y cuánto DPS falta (`DPS necesario 48,2 K/s · te faltan 25,2 K/s`). Al agotarse el tiempo sin morir pasa a **ENRAGED · el jefe se ha enfurecido**; al morir pasa a **DERROTADO** (indicando si fue antes o después del rage).
- **Datos propios, sin depender de Questlog en ejecución**:
  - La vida del jefe se lee de los paquetes del juego con decodificación propia: `Spawn_NT` (`0x3641`: NPC, vida y vida máxima al aparecer) y `Gauges_NT` (`0x8D00`: cambios de vida del jefe); si aún no llegó ningún `Gauges_NT`, se estima con la vida del spawn menos el daño del grupo al jefe.
  - `data/bosses.json` incluye 342 variantes de NPC de los 19 jefes finales de mazmorra y jefes intermedios (Global, dic 2026), con 82 variantes con tiempo de Enrage propio (ficha de cada NPC en aion2.gg, cliente Global; p. ej. Conquest 5:00 / Hard 4:00, Ludra 10:00, Bargott 10:00). Se identifica al jefe por el **ID de NPC de la variante** que llega en `Spawn_NT`, así que el tiempo de rage se ajusta a la dificultad (Exploration sin rage, Conquest 5:00, Hard 4:00…).
  - El daño al jefe y su DPS se calculan sólo con los golpes del grupo al objetivo jefe (no cuentan adds). Si el jefe muere y se golpea a otro jefe, la barra cambia al nuevo jefe y su rage empieza en su primer golpe. Al cambiar de zona/teletransportarse se limpian los NPC de la zona anterior.
- **Tamaño**: en el Mini DPS horizontal, mientras hay jefe la ventana pasa a 370 px de ancho mínimo (o el ancho de las columnas si hay más jugadores) y crece en alto (~120 px); sin jefe vuelve a su tamaño compacto LOA Logs.

## Novedades v1.6.1: el instalador comprueba Npcap y ofrece instalarlo si falta

- Durante la instalación, el instalador **comprueba si Npcap ya está instalado** (DLL `wpcap.dll` en `System32`/`SysWOW64`/`Npcap` o registro de Npcap).
- Si **ya está instalado**, no muestra nada y sigue con la instalación normal.
- Si **falta**, muestra un aviso explicando que Npcap es necesario para la captura en vivo (Party Finder, solicitudes y Mini DPS) y pregunta **«¿Quieres descargar e instalar Npcap ahora?»**:
  - **Sí**: descarga el instalador oficial desde `npcap.com` (sin incluirlo en nuestro instalador, respetando su licencia), abre su asistente oficial (pedirá permisos de administrador) y, al terminar, comprueba si Npcap quedó instalado. Si la descarga falla, ofrece abrir `npcap.com` en el navegador.
  - **No**: continúa la instalación de la app; se puede instalar Npcap más tarde desde `npcap.com`.
- En instalaciones silenciosas (`/S`) no pregunta ni descarga nada.
- El instalador resultante es `dist/Aion2-Mejora-Setup-1.6.1.exe`.

## Novedades v1.6.0: instalador para compartir (sin datos personales) y bienvenida en instalaciones nuevas

- **Instalador Windows** (`dist/Aion2-Mejora-Setup-1.6.0.exe`, NSIS x64, instalación por usuario sin permisos de administrador): accesos directos en Escritorio y Menú Inicio, desinstalador y opción de abrir la app al terminar. Al desinstalar **no borra los datos del usuario**.
- **Distribución limpia, sin datos de nadie**: el instalador NO incluye personajes, equipos guardados, registro de personajes añadidos, personajes ocultos, caché en vivo, cachés de red, ajustes ni rutas/nombres personales. Sólo empaqueta el código, los catálogos públicos, el modelo de CP y una plantilla `seed.json` sin personajes (`characters: {}`).
- **Datos por usuario**: en la app instalada todo lo que se guarda (personajes analizados, registro, caché en vivo, cachés de red y ajustes) va a `%APPDATA%` (`<userData>\data`, `<userData>\cache` y `aion2-mejora-settings.json`), nunca dentro de la carpeta de instalación (que es de sólo lectura). La plantilla limpia se copia ahí la primera vez y se actualiza con cada versión sin tocar los datos del usuario.
- **Bienvenida en instalación nueva**: si no hay personajes, la app muestra una pantalla de bienvenida con «Añadir personaje» (búsqueda por nombre/servidor con la API oficial de NC) y explica que la captura puede detectar el personaje automáticamente al entrar en Aion 2. El botón de actualizar queda desactivado mientras no haya personaje.
- **La captura en vivo (Party Finder y Mini DPS) necesita Npcap** instalado en el equipo (gratuito en npcap.com, modo compatible con WinPcap). Sin Npcap el resto de la app (equipo, mejoras, mercado, contenido) funciona igual.
- **Verificado con la app instalada desde cero**: instalación silenciosa, arranque con carpeta de usuario vacía (sin personajes ni ajustes), captura Npcap funcionando con `koffi` empaquetado, búsqueda/importación/análisis de un personaje con la API oficial desde la instalación limpia y desinstalación limpia (quita accesos directos y carpeta de instalación). Para regenerar el instalador: `npm run dist` (antes `npm run pack` para probar sin instalador).

## Novedades v1.5.5: controles rápidos del Mini DPS en la barra superior y combates completos sin cortes

- **Nuevos controles rápidos del Mini DPS en el programa principal** (barra superior, visibles en cualquier pestaña mientras uses la app de escritorio):
  - **Desbloquear movimiento / Bloquear movimiento**: activa o desactiva el modo colocar del Mini DPS sin tener que entrar en la pestaña «En vivo». Desbloqueado, arrastra el Mini DPS desde su barra azul; al bloquearlo vuelve a quedar fijo y no clicable y guarda la posición.
  - **Horizontal | Vertical**: cambia la orientación del Mini DPS con un clic. Al cambiar de orientación se **conserva la posición** donde lo tengas (también la personalizada) y se recuerda el último ancho usado en vertical.
- **Corregido que el Mini DPS se reiniciara en mitad de un combate y no mostrara todo el combate**:
  - Antes, 7 s sin daño contabilizado cerraban el combate: si el jefe entraba en una fase sin daño (invulnerable, mecánica, transición) o había una pausa, el medidor lo daba por terminado y al volver el daño empezaba de cero, perdiendo la parte anterior.
  - Ahora el combate sigue abierto hasta **25 s sin daño**. A partir de **5 s sin daño** pasa a mostrarse como **«EN PAUSA»** (punto y texto en ámbar, con aviso en la pestaña «En vivo»), pero conserva daño, jugadores y duración; cuando vuelve el daño continúa el **mismo combate** con el total acumulado.
  - Sólo se cierra el combate (y el siguiente golpe abre uno nuevo) si pasan más de 25 s sin daño, si cambias de zona/teletransportas la entidad propia (`MyCharAppear_NT`, aunque la clave sea la misma) o si cambia la conexión/puerto del servidor (`lock`). Así no se mezclan zonas ni se cortan las fases del jefe.
  - Los paquetes con marca de tiempo ligeramente anterior (reordenación de red) ya no reinician el combate; se integran en el combate en curso.

## Novedades v1.5.4: DPS de todo el grupo tras teletransportes/cambios de zona y arrastre fiable del HUD

- **Corregido que el Mini DPS sólo mostrara el DPS propio** tras entrar/salir de una mazmorra, teletransportarse o cambiar de zona. El motor en vivo conservaba las claves de entidad de los compañeros de forma frágil: al desaparecer su entidad (`CharDisappear_NT`, p. ej. al salir de rango de visión o en una carga de zona), al cambiar la entidad propia (`MyCharAppear_NT`), al cambiar el puerto de captura o al llegar un `PartyInfo_NT` sin claves se perdía la relación clave → miembro y sus golpes ya no se atribuían.
  - Ahora las claves de entidad de los miembros del grupo se conservan a través de `CharDisappear_NT`, de los cambios de entidad propia/zona y de los cambios de conexión; se arrastran de un `PartyInfo_NT` al siguiente si el nuevo no trae claves, y `CharAppear_NT`/`PartyInfo_NT`/`PartyUpdateMemberHPMP_NT` las actualizan cuando cambian.
  - Si un miembro sale del rango de visión y su entidad no está en el mapa, sus golpes se atribuyen igualmente por la clave confirmada del grupo. Las claves viejas se descartan cuando `CharAppear_NT` muestra que pertenecen a otro jugador, para no atribuir daño ajeno.
  - **Auto-recuperación al reiniciar la app en mitad de una mazmorra**: si la caché guardada ya no tenía las claves de los compañeros, los paquetes periódicos `PartyUpdateMemberHPMP_NT` (que traen clave de entidad y vida máxima) vuelven a enlazar automáticamente cada clave con su miembro cuando la vida máxima lo identifica de forma única; si hay empate (p. ej. dos personajes con la misma vida máxima) no se adivina y se espera a `CharAppear_NT`/`PartyInfo_NT`.
- **Corregido el arrastre del HUD en modo Mover** (Mini DPS y mini solicitudes):
  - La barra azul «Arrastra para mover» ya no usa `-webkit-app-region: drag` (poco fiable en ventanas transparentes y que se rompía con los refrescos en vivo): el arrastre es propio. Al pulsar la barra, el renderer captura el puntero (`setPointerCapture`) y envía el desplazamiento del cursor; el proceso principal mueve la ventana con `setPosition` (con límites para no perderla fuera de pantalla) y al soltar se guarda como posición **Personalizada** (`x`/`y`).
  - La barra de edición y el contenido viven ahora en nodos separados y persistentes: los refrescos del combate (~2/s) actualizan sólo el contenido y no destruyen la barra ni el `pointer capture` mientras arrastras.
  - Si el contenido cambia de tamaño durante el arrastre (p. ej. empieza un combate), la ventana mantiene su posición actual en vez de volver a la posición guardada. También se detiene el arrastre con seguridad si se suelta el ratón fuera o se pierde el foco.

## Novedades v1.5.3: mini icono de clase en el DPS

- Cada jugador del **Mini DPS horizontal** lleva ahora un **mini icono de clase** (insignia de 14×14 px con el color de su clase y el símbolo correspondiente) delante del nombre, en lugar del punto de color: **Gladiador** (espada), **Templario** (escudo con cruz), **Asesino** (daga), **Explorador** (arco y flecha), **Hechicero** (llama), **Elementalista** (estrella arcana), **Clérigo** (cruz), **Cantor** (nota musical) y **Luchador** (puño).
- Los iconos son SVG propios incluidos en la app (no dependen de recursos externos ni de Questlog) y se tiñen con el color de clase; también aparecen en la lista **Vertical** y en la tabla **DPS del combate** de la pestaña **En vivo**.

## Novedades v1.5.2: mini DPS compacto al estilo del mini overlay de LOA Logs

- El **Mini DPS horizontal** se rediseña tomando como referencia el mini overlay de **LOA Logs** (`snoww/loa-logs`, ruta `(mini)/mini`: `MiniPlayers` + `MiniEncounterInfo`): **sin tarjeta, sin marco, sin cabecera ni pie**; sólo una tira fina translúcida sobre el juego.
- **Columnas de jugador** de 112×43 px, centradas y en una fila (hasta 6; si hay más, saltan a otra fila): punto de color de clase + nombre (y «TÚ» en tu columna, nombre en dorado) arriba; abajo el **DPS/s** a la izquierda y el **% de daño** a la derecha, sobre dos barras del color de la clase: fondo al 30 % y barra de daño al 62 % con ancho proporcional al primer jugador (como LOA Logs).
- Debajo, una **franja de información** centrada de 300×20 px: `● EN COMBATE / ÚLTIMO COMBATE · tiempo · daño total` a la izquierda y el **DPS total** a la derecha.
- **Ancho automático según el número de jugadores** (ya no ocupa 640 px fijos): 1–2 jugadores ≈ 310 px, 3 ≈ 352 px, 4 ≈ 467 px, 5 ≈ 582 px, 6+ ≈ 697 px; alto ≈ 48 px en espera y ≈ 80 px en combate (antes 640×129). En horizontal desaparece el selector de Ancho (sólo aplica al modo Vertical).
- La barra azul del modo colocar también es más fina; se mantiene el flujo Mover → arrastrar → Bloquear (no clicable) y la orientación Vertical opcional.
- La información ampliada (CP, clase, daño, Party Finder) sigue en la pestaña **En vivo**.

## Novedades v1.5.1: mini DPS horizontal y mover ventanitas antes de bloquearlas

### Mini DPS en horizontal
- El **Mini DPS** pasa a formato **horizontal** por defecto: una tira ancha (640 px, hasta 920 px) y baja (~130 px) con una **columna por jugador**: puesto, punto de color de clase, nombre (con «TÚ» en tu columna), DPS grande, % de participación, CP y daño, y barra horizontal proporcional al daño.
- En **En vivo → Mini DPS → Orientación** puedes cambiar entre **Horizontal** (tira ancha, por defecto) y **Vertical** (la lista compacta anterior). Al cambiar de orientación se ajusta el ancho (640 / 340 px) y se recoloca en la posición predefinida elegida.
- La cabecera horizontal muestra estado (EN COMBATE / ÚLTIMO COMBATE), duración, daño total, nº de jugadores y DPS total. Los estados de espera/sin conexión siguen siendo una píldora discreta.

### Mover las ventanitas y luego bloquearlas (no clicables)
- Cada ventanita (**Mini DPS** y **Mini solicitudes**) tiene un botón **Mover** en **En vivo** y en la bandeja del sistema (**Mover mini DPS…**, atajo `Ctrl+Mayús+E`; **Mover mini solicitudes…**).
- Al pulsar **Mover**, esa ventanita pasa a **modo colocar**: se puede clicar y enfocar, muestra arriba una **barra azul «Arrastra para mover»** (se arrastra desde ahí con el ratón) y un botón **Bloquear**. Mientras una está en modo colocar, la otra queda bloqueada.
- Al pulsar **Bloquear** (en la propia ventanita, en `En vivo`, en la bandeja o con `Esc` dentro de la ventanita), vuelve a quedar **fija y no clicable**: `focusable: false` + `setIgnoreMouseEvents(true, { forward: true })`, con los estilos `WS_EX_TRANSPARENT` / `NOACTIVATE` y siempre encima. Los clics vuelven a pasar al juego.
- La posición arrastrada se guarda automáticamente como **«Personalizada (arrastrada)»** (coordenadas `x`/`y` en `%APPDATA%\aion2-mejora\aion2-mejora-settings.json`), se mantiene al reiniciar y se recoloca dentro de la pantalla si cambia la resolución. Elegir una posición predefinida en el desplegable vuelve a anclarla a esa esquina/lado.
- El modo colocar **nunca** se queda activo al arrancar la app: siempre se inicia bloqueado.

## Novedades v1.5.0: captura propia de Aion 2 (sin el programa Questlog)

### Captura y protocolo propios
- La app **ya no usa el puente local de Questlog ni lee sus archivos para el estado en vivo**. Nuevo motor `lib/aionCapture.js` + `lib/aionProtocol.js` + `lib/aionLive.js`:
  - **Npcap** (vía `koffi`, dependencia nueva del proyecto) abre los adaptadores de red con IPv4 (incluido loopback) y lee en modo no bloqueante el tráfico TCP del servidor de Aion 2 (filtro `tcp and not port 443 and not port 80 and not port 1935`).
  - Detecta solo el flujo del juego por las firmas continuas del servidor (`0e 00 36` / `06 00 36`), reordena los segmentos TCP por número de secuencia (retransmisiones, huecos, cambio de servidor/puerto) y separa los paquetes del protocolo: marco `varint` + opcode `u16` LE + **bundles LZ4** descomprimidos en JS.
  - Decodifica los paquetes que necesita (lectores propios verificados byte a byte contra capturas reales): `PartyInfo_NT`, `PartyAddMember_NT`, `PartyReconnectMember_NT`, `PartyUpdateMemberStatus_NT`, `PartyUpdateMemberHPMP_NT`, `PartyNewLeader_NT`, `PartyMemberOffline_NT`, `PartyKickout_NT`, `PartyDisband_NT`, `PartyLeave_RS`; `DungeonRoomInfo_NT`, `DungeonRoomApply_NT`, `DungeonRoomAddMember_NT`, `DungeonRoomReady_NT/RS`, `DungeonRoomApplyCancel_NT`, `DungeonRoomKickout_NT`, `DungeonRoomLeave_RS`; `CharAppear_NT`, `CharDisappear_NT`, `MyCharAppear_NT`; `SkillEffect_NT` y `SkillEffectByAbnormal_NT` (daño y DoT).
  - Las capturas reales confirman 0 paquetes inexactos en estos lectores; las exclusiones de efectos (curas, barreras, escudos, golpes de aturdimiento…) están en `data/effect-exclusions.json`.
- **Detección automática de tu personaje**: al entrar/cambiar de zona o iniciar sesión llega `MyCharAppear_NT` con tu nombre, servidor, clase, nivel y GS. La app lo detecta, lo marca como personaje activo y, si aún no está en tu lista, lo **añade y analiza sola con la API oficial de NC** (búsqueda + ficha + equipo; ya no depende de `characters.json` de Questlog). Si lo quitas a propósito, no se vuelve a añadir.
- **Continuidad**: `data/live-cache.json` guarda tu identidad, grupo y entidades mientras juegas para que, al reiniciar la app a mitad de sesión, siga sabiendo quién eres y quiénes son tus compañeros. Si la app se abre por primera vez ya dentro del juego, la pestaña **En vivo** lo indica: entra o cambia de zona (o únete a un grupo) para sincronizar.

### Party Finder, grupo y DPS con datos propios
- **Party Finder**: lee la sala (`DungeonRoomInfo_NT`: título, id, líder, miembros con CP/GS/clase/nivel) y las **solicitudes** (`DungeonRoomApply_NT` con su caducidad `expireTime`), así como altas, cancelaciones, rechazos/aceptaciones (`DungeonRoomApplyResponse_RS`) y estado listo; las solicitudes rechazadas o caducadas desaparecen solas del panel y del mini panel. Si diriges el grupo ves a los solicitantes en directo; si te unes al grupo de otro, ves los miembros. El **equipo de cada solicitante/miembro** se sigue consultando en la **armadura oficial de NC** (`lib/aionArmory.js`, caché 10 min, cola de 2), con iconos, encantamientos, superación, rareza y media; botón **Actualizar equipo**.
- **Grupo actual** (marcos de grupo): miembros, clase, nivel, GS, CP y vida/MP a partir de `PartyInfo_NT` y actualizaciones de estado/vida.
- **DPS**: el daño de `SkillEffect_NT` (directo, multi-golpe) y `SkillEffectByAbnormal_NT` (DoT) se atribuye por entidad a **ti y a los miembros de tu grupo** (en solo, solo a ti). El combate empieza con el primer golpe y se cierra tras 7 s sin daño; se conserva el último combate. El mini DPS y la tabla de **En vivo** muestran DPS, daño, %, clase, CP, barras por clase y «TÚ» en tu fila; ventana no clicable igual que la de solicitudes.
- La pestaña **En vivo** pasa a llamarse **«En vivo · captura propia (sin Questlog)»** y muestra: estado de la captura Npcap (adaptadores/puerto), tu personaje detectado, Party Finder y medidor DPS.

### Independencia de Questlog (programa)
- Eliminados `lib/questlogBridge.js` y el antiguo `lib/live.js`; el servidor usa `lib/aionLive.js`. Endpoints iguales: `GET /api/live`, `GET /api/live/stream` (SSE), `POST /api/live/armory`; `/api/health` añade `own-capture` e `independent`.
- Al añadir personajes, `lib/builder.js` busca primero en la **API oficial de NC** y solo usa la búsqueda de Questlog como respaldo si la oficial falla.
- Los archivos locales del programa Questlog **ya no se leen**: `lib/questlog.js` devuelve datos vacíos (inventario, checklist, runs y loot locales quedan fuera). Los personajes guardados conservan como caché lo que ya tuvieran calculado; los nuevos se analizan con la API oficial de NC y catálogos incluidos. El **mercado** sigue usando los endpoints públicos de Questlog (servicio web, no el programa).
- **Requisito nuevo**: tener **Npcap** instalado (ya lo instala Questlog; si no, descárgalo gratis en npcap.com en modo compatible con WinPcap). Si falta, la app lo indica en **En vivo** y en el mini DPS.

### Límites conocidos de la captura propia
- Solo se lee el flujo **S2C por TCP IPv4** (conexión directa o VPN que pase por un adaptador capturable); túneles tipo ExitLag que envuelven los paquetes en otro protocolo aún no se desempaquetan.
- El daño de **mascotas/invocaciones** que no sean el jugador todavía no se suma al dueño (los actores NPC/invocación se ignoran).
- Si abres la app por primera vez en mitad de una zona sin datos en caché, tu personaje y el grupo se detectan en la siguiente carga de zona, inicio de sesión o cambio de grupo (los marcos se ven en cuanto llega `PartyInfo_NT`).
- El DPS cuenta daño directo y DoT de jugadores del grupo; no muestra escudos, absorciones, curas ni mitigación.

## Novedades v1.4.0: Party Finder en vivo, equipo de solicitantes y mini DPS no clicable

> Nota: la v1.4.0 leía estos datos del puente local de Questlog; la v1.5.0 lo sustituye por captura propia. Se conserva esta sección como historial.

### En vivo (nueva pestaña)
- Nueva pestaña **En vivo** en la app con el estado del **puente local de Questlog** (Party Finder, marcos de grupo y combate) y el control de las dos ventanitas superpuestas.
- La app se conecta sola al puente OBS local de Questlog (`ws://127.0.0.1:<obs.port>/obs/bridge`, puerto y token leídos de `Questlog/state.json`): se reconecta si Questlog se cierra o reinicia y relee el token si rota. Nuevo motor `lib/questlogBridge.js` + `lib/live.js` y endpoints `GET /api/live`, `GET /api/live/stream` (SSE) y `POST /api/live/armory`.
- Si no estás dirigiendo ningún grupo de Party Finder, muestra tu **grupo actual** (marcos de grupo de Questlog con clase, nivel, GS y CP).

### Solicitudes del Party Finder (panel + ventanita)
- Cuando publicas un grupo de **Party Finder**, la app muestra en tiempo real a **quién se está postulando**, en orden de solicitud: nombre, clase, nivel, GS (nivel de equipo), CP, servidor y estado **Listo/Pendiente**, con una barra que compara su CP con el tuyo.
- **Equipo completo de cada solicitante**: Questlog solo expone clase/nivel/GS/CP del solicitante, así que la app consulta la **armadura oficial de NC** por nombre + servidor (`lib/aionArmory.js`: búsqueda por región del servidor → ficha → `/api/character/equipment`) con caché de 10 min y cola de 2 consultas concurrentes. Muestra las 25-26 piezas con icono, rareza (Común/Raro/Heroico/Único/Épico/Legendario/Especial), nivel de encantamiento (+N) y superación, además de armas, media de encantamiento y título. Si la ficha no existe o la API falla, lo indica y permite **Actualizar equipo**.
- **Mini solicitudes** (ventanita independiente): aparece automáticamente al recibir solicitudes (o una píldora «Grupo publicado · esperando solicitudes» si diriges un grupo sin solicitudes), se autoajusta en altura, muestra hasta 3 solicitantes con sus iconos de equipo, CP y % respecto a tu CP (el resto se resume en una línea `(+N aplicantes)` para no tapar la pantalla), y **no se puede clicar** (`focusable: false` + `setIgnoreMouseEvents(true)`, estilos `WS_EX_TRANSPARENT`/`NOACTIVATE`/topmost). Cuando no hay grupo ni solicitudes queda vacía/invisible.
- Solo se muestran solicitudes cuando **tú diriges** el grupo (Questlog solo las recibe para el líder del Party Finder).

### Mini medidor de DPS (estilo Loa Logs, no clicable)
- **Mini DPS** (ventanita independiente, siempre encima, sin recibir clics): cabecera con DPS total, duración y daño; filas ordenadas por daño con barra proporcional al primero, color de clase, nombre (tu fila resaltada con «TÚ»), clase, CP, DPS, % de participación y daño; estado EN COMBATE / ÚLTIMO COMBATE y pie con jugadores/en pie.
- Datos del medidor en vivo de Questlog (`encounter.brief`, cada 0,5 s, `players: 'party'`): incluye a ti y a tu grupo (también en solo), con el mismo criterio de combate que Questlog. Al terminar un combate conserva el **último combate** hasta que empiece otro; cuando no hay combate muestra una píldora discreta «En espera de combate»; sin Questlog avisa y se reconecta.
- La misma información aparece en la pestaña **En vivo** (DPS del grupo, daño total, duración, tabla por jugador con CP, DPS, % y daño).

### Ventanitas y atajos
- Las dos ventanitas se controlan desde **En vivo** (visible/oculto, posición, ancho 320–440 px, opacidad) y desde la **bandeja del sistema**; atajos globales: `Ctrl+Mayús+D` mini DPS · `Ctrl+Mayús+A` mini solicitudes. Posiciones: arriba/izquierda/derecha/abajo/centro; se recolocan si cambia la pantalla.
- Se autoajustan en alto según el contenido y se muestran sin robar foco (`showInactive`), en todos los escritorios y sobre juegos a pantalla completa.
- **Corrección**: el contexto de CP de `buildOverview` usaba `cp.*` en lugar de `cpWeightsModel.*` y fallaba al refrescar (`[cp context] cp is not defined`); ahora actualiza bien el contexto de CP de personajes locales.

## Novedades v1.3.9: más sistemas cuantificados, Nido del Dramata y aislar sistemas

### Habilidades y estigmas con CP real
- **Habilidades y estigmas** deja de ser «sin CP cuantificable»: se usan las **tablas de nivel del modelo Global de atreia.app** (peso habilidad 0,916 · estigma 1,0) y el factor de nivel de objeto del personaje.
- Cuentan las **habilidades activas equipadas**, todas las **pasivas** con nivel ≥2 y los **4 estigmas de mayor nivel** (como el modelo).
- Muestra el CP actual por tipo (p. ej. un personaje de ejemplo: activas ~27 k, pasivas ~16 k, estigmas ~34 k) y un **margen teórico hasta Nv.20**; las acciones indican el CP del siguiente nivel y el **próximo hito** (Nv.12/16/20 en activas: +500/+900/+1.000; Nv.5/10/15/20 en estigmas: +491/+1.200/+1.900/+2.800).
- También lista las activas sin equipar, pasivas de utilidad Nv.1 y estigmas fuera del top 4 que no cuentan mientras no entren en él.

### Mascotas (colección)
- Nuevo sistema **Mascotas (colección)**: cada mascota poseída aporta las estadísticas de su familia (Intelecto, Naturaleza, Feral, Transformación) según su nivel 1-3, con las tablas de mascotas de atreia.app. En personajes importados se usa la colección de la cuenta local de Questlog como referencia.
- Muestra CP actual por familia, top de mascotas con más CP, margen al nivel 3 y acciones para subir las mascotas con más ganancia (p. ej. un personaje de ejemplo: ~2.092 CP actuales y hasta +2.922 CP al nivel 3).

### Daevanion: tablero de Marchutan
- Añadido el pool **Cristales de Daevanion: Marchutan** (`season02crystal01`, 232 pts) de la Temporada 2, con su etiqueta y notas (fragmentos en Cuna de la Nada y Nido del Dramata Muerto). Los personajes de ejemplo ya tenían nodos abiertos en ese tablero y ahora su margen se calcula.

### Nido del Dramata Muerto disponible (23 dic 2026)
- Se eliminó de la lista de contenido futuro: ya entra en tablas, guías y recomendaciones con acceso **Normal 180.000 CP / Hard 220.000 CP**, energía Odyle de 40 E y recompensas actualizadas (`dungeonsDb` refrescado: 247 registros).
- Se excluye solo su modo Exploración (no existe en Global, solo Normal y Hard), igual que en Cuna de la Nada.

### Aislar sistemas
- En **Sistemas** hay una barra **«Aislar sistema»** con botones para todos los sistemas y un botón **Aislar** en cada tarjeta: filtra la vista a un único sistema, abre su detalle completo y muestra un aviso con «Ver todos» para volver.
- Los catálogos se refrescaron de nuevo (112 cartas / 5 sets, 221 mascotas, 63 tableros Daevanion, 247 mazmorras).

## Novedades v1.3.8: asesor de sets de cartas (Arcana) y más recomendaciones

- **Catálogo de arcanas actualizado** desde Questlog: 112 cartas y **5 sets** (antes 40 cartas y 2 sets), incluidos los sets de la Temporada 2: **Obertura del castigo**, **Alma protegida** y **Dedicación indomable**, y la nueva ranura **Balanza (ranura 46)**, que cuenta como pieza del set. También se actualizaron el resto de catálogos (equipo, mascotas, Daevanion…).
- **Asesor de sets de cartas** en Sistemas → Arcanas y en el Resumen:
  - Evalúa las **12.500 combinaciones** posibles de 5 cartas principales + Balanza con tu contexto de CP.
  - Recomienda el **mejor set según tu rol** (DPS / tanque / sanador) combinando CP de cartas + valor de las pasivas condicionales: p. ej. **Obertura del castigo 4 piezas + Alma protegida 2 piezas** (+100 Ataque JcE y +5 % daño a jefes con PV ≥70 %, +5 % Tolerancia al daño JcE, +5 % recuperación).
  - Muestra los **cambios concretos por ranura** (qué carta cambiar por cuál y cuánto CP gana), el **objetivo al máximo** (mejor grado del catálogo y +5 / nivel máximo de la Balanza), las pasivas activas y una explicación por rol.
  - Añade alternativas: **máximo CP bruto en cartas** y **opción PvP** (Dedicación indomable 4 piezas + Obertura del castigo 2 piezas).
- En el **Resumen** hay un panel nuevo **«Recomendaciones de cartas y sistemas»**: set de cartas recomendado para tu personaje + las 4 mejores acciones del resto de sistemas (títulos, líneas de alma, piedras de maná, Daevanion…).
- Las acciones de cambio de set se integran en el ranking de sistemas y el margen de Arcanas pasa a ser el objetivo del set recomendado (+708 CP, +1.242 CP y +1.640 CP con los datos de ejemplo).

## Novedades v1.3.7: líneas de vinculación (alma) con CP real por línea

- En **Equipo → Ver detalle** de cada pieza aparece el bloque **«Líneas de vinculación (alma)»**: cada línea actual (Precisión, Fuerza, Velocidad de combate %, Amplificación de arma %, Ataque, etc.) con su **CP** o **«Sin CP»**, y la línea añadida (Soul Add) marcada aparte. Se muestra el total de CP de las líneas y cuántas de ellas aportan CP.
- Estadísticas que el modelo Global de atreia.app **no cuenta** (evasión, regeneración de PV/MP, resistencia crítica, resistencia a estados, ataque/defensa trasera, aumento de curación recibida, etc.) se marcan como **«Sin CP»** en lugar de mezclarse con las que sí dan CP.
- **Soul Add** ahora desglosa las líneas posibles del objeto: cuántas dan CP y cuántas no, la media estimada entre todas (las que no dan CP cuentan 0) y la media si toca una línea con CP. Ejemplo (daga de ejemplo): 13 de 16 líneas posibles dan CP; media +684 CP, y +842 CP si toca una con CP.
- Corregido el mapeo de `Block`/`Bloqueo` y añadidas etiquetas en español para las líneas no incluidas en el modelo; el sistema **Líneas de alma (Soul Add)** muestra también el resumen de líneas actuales y las opciones sin CP.

## Novedades v1.3.6: quitar y restaurar personajes

- El botón lateral pasa a **«Añadir / quitar»** y el modal **Añadir o quitar personajes** lista todos tus personajes (locales de Questlog e importados) con una **papelera** para quitarlos de la lista.
- **Personajes importados (NC):** se eliminan de la lista y se borran sus datos importados guardados; puedes volver a añadirlos cuando quieras.
- **Personajes locales de Questlog:** no se toca nada de Questlog; se ocultan de la app (archivo `data/hidden-characters.json`) y aparecen en la sección **«Personajes ocultos»** con botón **Restaurar**. Si vuelves a buscarlos y añadirlos, se restauran en vez de duplicarse.
- Endpoints nuevos: `POST /api/characters/remove` (ahora acepta locales e importados), `POST /api/characters/restore`; `GET /api/characters` devuelve también `hidden`.
- Si quitas el personaje activo, la app cambia automáticamente al siguiente; si quitas todos, muestra el aviso y permite añadir o restaurar desde el modal.

## Novedades v1.3.5: elegir servidor al añadir personaje

- El modal **Añadir personaje** incluye ahora un selector de **servidor** (además de región y nombre), con la lista oficial de servidores de NC para cada región (Europa 46, NA Este 18, NA Oeste 10, Asia 20, Latinoamérica 12), agrupados en Elyos / Asmodian.
- Por defecto busca en **Todos los servidores** de la región; si eliges un servidor concreto (p. ej. Kaisinel 1304), la búsqueda se filtra por ese servidor y los resultados indican el filtro aplicado. Al cambiar de región se recarga la lista de servidores.
- Nuevo endpoint `GET /api/characters/servers?region=…` y filtro `serverId` en `GET /api/characters/search?q=…&region=…&serverId=…` (`lib/nc.js#getServers` con caché de 30 días).

## Novedades v1.3.4: CP realista, energía Odyle y acceso por Poder de Combate

### Modelo de CP reemplazado (atreia.app)
- El modelo anterior (`E_300k × (CP/300 000)^k` de Atool) sobreestimaba mucho las subidas: en un personaje de ejemplo predecía **+1.240 CP** al ampliar el arma/escudo de Ampliar 4 a 5 cuando el juego dio **+600 CP**.
- Ahora se usa el **modelo empírico de CP de atreia.app** (Global, ajustado semanalmente sobre 9.527 personajes, error medio 1,86 %; copia del 16-dic-2026 en `data/cp-model.json`, con atribución):
  - Pesos por punto/por 1 % de cada estadística (ataque 15, crítico 8, acierto 6, daño PvE 30,3, velocidad de combate 410, amp. de daño 352,6, amp. de arma 294,3, PV 0,15, defensa 0,483…).
  - **Escalado por nivel de objeto**: `Scale = 1 + 0,08 × (IL − 2500) / 1000` (mínimo 0,5). Subir una pieza de IL también sube el CP de todas las estadísticas, habilidades y estigmas: se muestra como línea «Nivel de objeto» en el detalle del paso.
  - **Factor de ofensiva** `clamp(Ofensiva / 170 000, 0,05–1,5)` para los porcentajes ofensivos (daño, velocidad de combate, daño crítico, PvE, recarga…) y **factor de guardia** `clamp(Guardia / 15 700, 0,05–1,5)` para los defensivos (tolerancia, restauración).
  - **Líneas «share»** (Might, Destrucción, Precisión, Muerte, Vida, PV %, aumento de ataque/defensa…) se valoran como un % del total correspondiente del personaje.
  - **Aumentos** (Attack increase, crítico, acierto, PV, defensa) multiplican el valor de cada punto.
- **Contexto por personaje**:
  - Personajes locales de Questlog: se usan sus **stats reales del juego** (`characters.json`), como hace atreia.
  - Personajes importados (solo API de NC): se reconstruye el contexto con equipo actual (stats principales + líneas de alma + piedras de maná), atributos finales del perfil (Might/Precisión/Divinos), nodos Daevanion abiertos y títulos equipados, y se marca como «equipo+sistemas estimado».
- **Resultado validado**: Un arma/escudo de ejemplo Ampliar 4 → 5 pasa de +1.240 CP a **+600 CP** (el juego dio ~600), desglosado en Ataque +15, Amplificación de daño +1 % y Nivel de objeto +5. El peto épico `Ancient Spirit Breastplate` ahora se muestra como **+20 · Ampliar 1** (antes «+15 · Ampliar 6») con pasos hasta Ampliar 5.
- **Corrección de piezas Heroicas/Épicas**: el umbral de ampliación usa el `maxEnchantLevel` oficial de cada pieza (Único/Legendario +15; Heroico/Épico +20) en lugar de asumir 15; `maxParam = maxEnchant + maxExceed`, etiquetas `+20 · Ampliar N`, costes de ampliación y cálculo de `amplifyLevel` corregidos.

### Energía Odyle en mazmorras (Temporada 2)
- Reclamar el cubo de recompensa **gasta Energía Odyle**: 40 E en nivel 45 (Cuna de la Nada, Templo Divino, Ludra y demás), 20 E en Exploración de Krao/Urugugu y 30 E en Templo de Fuego. La energía regenera **+15 cada 3 h = 120 E/día = 840 E/semana**; tope 560 E (840 con membresía). Desde el 16-dic-2026 sin membresía se inyecta 1 vez por cubo; con membresía hasta 2 (80 E).
- La pestaña **Contenido eficiente** muestra un aviso con tu energía actual (si eres personaje local de Questlog, p. ej. 1.655 E), la regeneración, el tope y las referencias.
- Las recomendaciones y tablas usan **valor neto** = valor bruto de mercado − coste de oportunidad de la energía (40 E = 100.000 Kinah en el Mercader de la Brisa → **2.500 Kinah/E**), y añaden **avance por día de energía** (3 cubos/día de 40 E), cubos/día, valor neto/día y energía por run/clear. Ya no se recomienda farmear en bucle mazmorras de bajo valor cuyo cubo cuesta más de lo que da (p. ej. Draupnir Fácil queda con valor neto negativo).
- Los objetivos de mejora muestran la **energía Odyle necesaria**, los **días de regeneración** (descontando tu energía actual) y los días de Kinah; las guías de materiales indican la energía por mazmorra/clear.
- Se excluye la entrada de **Exploración de Cuna de la Nada** (el cliente coreano la trae, pero Global solo abrió Normal y Hard) y se mantiene el filtro de contenido no disponible.

### Acceso por Poder de Combate (Temporada 2, 16-dic-2026)
- Las Expediciones y Trascendencia ya no piden nivel de objeto: usan la **tabla oficial de CP** del parche del 16-dic-2026 (p. ej. Cuna de la Nada Normal 180.000 / Hard 220.000; Templo Divino Fases 1-2: 180.000 / 210.000; Deus y Arkanis Fases 1-2: 60.000 / 100.000; Hard de Temporada 1: 120.000; Normal: 40.000–80.000).
- **Ludra** (Santuario): NC no publicó su CP; se usan referencias de jugadores (~180.000 Normal, ~235.000 Hard) marcadas como «est.» en la interfaz.
- Los desbloqueos, tablas, guías y recomendaciones usan el CP del personaje y muestran el chip «CP …» con su requisito.

### Fuentes consultadas
- Modelo CP y datos de stats: `github.com/Exelter/atreia-app` (`cp_data.json`, `CpCalc.cs`, `CpWhole.cs`) y modelo público en vivo `atreia.app/armory/assets/cp-model-data.js?levels=1` (16-dic-2026).
- Parche oficial Global del 16-dic-2026 (NC): nueva Cuna de la Nada, cambios de Odyle Energy, tabla de CP de acceso, consolidación de recompensas garantizadas, límite de cubos sin reclamar 20.
- Energía Odyle: guías de Global (aion2dex, aion2.mgn.gg, nerfplz, herom76) contrastadas con el catálogo de Questlog (`odyleCost` por mazmorra).

## Novedades v1.3.3: solo contenido disponible en Global

El catálogo público de Questlog incluye contenido del cliente/coreano que **aún no ha salido en Global**. La app ahora lo excluye de tablas, guías, objetivos, mascotas y recomendaciones para no pedir que se haga algo que no existe todavía (revisado el **16 dic 2026**, inicio de la Temporada 2):

- **Raids disponibles ahora:** solo **Forja Abismal: Ludra** (Fácil/Normal/Hard, semanal).
- **Excluidas por no disponibles / evento terminado:**
  - **Cáliz de Muspel** — aún no disponible en Global; prevista para el **27 ene 2027**. Antes aparecía como raid recomendada para un personaje de ejemplo porque su `progressPerRun` (4,9 %) superaba al de Ludra (4,0 %) y su valor por clear es mucho menor (287 K vs 4,38 M). Ahora recomienda **Ludra · Hard**.
  - **Purificatorio de Erosión** — raid de evento del 25 nov al 15 dic 2026, ya finalizada.
  - **Nido del Dramata Muerto** (23 dic 2026), **Corredor de la Ilusión** (13 ene 2027), **Isla del Aliento Azul** (20 ene 2027), **Espejo de Deseo Rojo** fases 1-2 (3 feb 2027; fase 3 más adelante), **Templo Divino de Vida Hundido · Fase 3** (más adelante), **Caverna del Cuerno Abismal** y **Ciudadela del Daeva Corrupto** (sin fecha).
- **Sí disponibles desde hoy (16 dic 2026):** **Cuna de la Nada** y **Templo Divino de Vida Hundido · Fases 1-2** (Temporada 2), además de las expediciones de la Temporada 1. Siguen entrando en tablas y recomendaciones.
- La tabla de raids muestra ahora solo las 3 dificultades de Ludra (27 mazmorras repetibles + 3 raids tras el filtro) y añade una nota con todo lo excluido y su fecha prevista; la tarjeta de raid semanal y su KPI explican cuando no hay ninguna raid disponible (p. ej. Ludra bloqueada por IL).
- La lista está en `GLOBAL_RELEASE` (`lib/farm.js`): al salir nuevo contenido basta con quitar su entrada (o cambiar su estado) y reiniciar. Las fechas son las publicadas por NC para Global (calendario de Temporada 2, 11 dic 2026) y pueden cambiar.

## Novedades v1.3.2: zonas por fases y tope real de Daevanion

### Zonas por fases (ya no pone «Hard» donde no lo hay)
- **Base de Investigación Deus**, **Arkanis Fragmentado**, **Templo Divino de Vida Hundido**, **Espejo de Deseo Rojo** y **Caverna del Cuerno Abismal** no tienen dificultad Fácil/Normal/Hard: el catálogo de Questlog las marca con `stage` (fase) y su `difficulty: hard` no es una dificultad real. Ahora se muestran como **«Fase N»** (p. ej. `Base de Investigación Deus · Fase 2`, `Templo Divino de Vida Hundido · Fase 3`) en recomendaciones, tablas, guías, objetivos y mascotas, y las variantes sin recompensas ya no ensucian la lista.
- **Requisito IL por fase**: se usa `stageItemLevel` cuando existe (p. ej. Caverna del Cuerno Abismal: Fase 1 IL 3800, Fase 2 IL 4100, Fase 3 IL 4500, Fase 4 IL 4800). Si una fase no trae IL propio, hereda el de la entrada final de su zona (Templo Divino de Vida Hundido IL 2400, Espejo de Deseo Rojo IL 3200).
- **Catálogo de mazmorras refrescado** con `npm run update-database -- --dungeons --fresh`: 225 registros con recompensas actuales (varias entradas tenían antes tablas genéricas de 72-73 recompensas y ahora traen sus recompensas reales; las entradas de fase sin recompensas quedan fuera de las tablas).
- El buscador de runs locales asocia las runs de una zona por fases a su ficha (p. ej. las runs de `Base de Investigación Deus` con dificultad «Normal» en Questlog cuentan para su Fase 2) y el clear observado se sigue usando cuando existe.

### Daevanion: no todos los nodos se pueden obtener
- Los **4 tableros clásicos** (Nezekan, Zikel, Vaizel y Triniel) comparten Cristales de Daevanion. El **máximo obtenible es 416 puntos** (niveles 12-45: 136 · misiones regionales: 58 · mazmorras selladas: 122 · tienda de Pesadilla: 50 · tienda del Festival Shugo: 50), pero **abrirlos enteros cuesta 570**: no se pueden obtener todos los nodos. En un personaje de ejemplo los clásicos ya están a **416/416 (agotados)**: su margen en esos tableros es **0 CP**, no los ~7.500 CP que sumaba antes contar todos los nodos cerrados.
- **Ariel (PvE)** y **Azphel (PvP)** usan su propia moneda (232 puntos cada uno) y sí se pueden completar; sus puntos no compiten con los clásicos. Un personaje de ejemplo tiene Ariel 180/232 y Azphel 42/232.
- El **margen de CP** de los tableros clásicos se estima con los puntos que aún quedan: simula abrir nodos desde los abiertos (adyacencia ortogonal, pagando también los nodos de paso) empezando por los de mayor CP por punto. Ya no suma todos los nodos cerrados.
- Las **acciones recomendadas** solo aparecen en grupos con puntos disponibles y usan nodos frontera ortogonalmente adyacentes a uno abierto. El detalle muestra por tablero los nodos de stats/habilidad cerrados, puntos gastados y puntos restantes de su grupo.
- Resultado en el Resumen: el potencial total de sistemas baja de ~40.700 CP a ~38.600 CP en un personaje de ejemplo (Daevanion ~5.300 CP: solo Ariel y Azphel; clásicos agotados).

## Cómo abrirla

1. Doble clic en **`Iniciar.bat`**.
   - Se abre el **overlay** (ventana pequeña, sin bordes, siempre encima, arriba a la derecha) y el **panel principal**.
   - La app queda en la **bandeja del sistema**: al cerrar el panel, el overlay sigue activo.
2. Versión solo navegador: **`Iniciar Navegador.bat`** → http://localhost:3210

> **Overlay y pantalla completa:** funciona sobre Aion 2 en **ventana** o **ventana sin bordes** (borderless). En pantalla completa exclusiva el juego puede tapar cualquier overlay de Windows. Usa modo ventana sin bordes.

## Novedades v1.3.1: contenido eficiente, mazmorras repetibles y raids semanales

La pestaña **Contenido eficiente** responde a «¿qué hago ahora para mejorar mi equipo y ganar Kinah?» con datos del catálogo público de Questlog (`dungeon.get`, `item.get`), tus runs locales, tu inventario y el mercado de Kaisinel. **Lo repetible y lo semanal van separados**: las mazmorras en grupo se valoran por hora; las raids de 10 jugadores (Forja Abismal: Ludra, Cáliz de Muspel, Purificatorio de Erosión) son **semanales** y se valoran por clear, porque no se pueden farmear en bucle.

### Recomendaciones principales

- **Mazmorra repetible más rentable por valor/hora**: mazmorra en grupo con mayor valor de mercado esperado por hora (Kinah + Odyles observados en tus runs + objetos comerciables a precio de mercado, multiplicado por las probabilidades del catálogo) y su clear (tu mediana observada o una estimación marcada como tal). Si hay empate, se indica con cuáles.
- **Mazmorra que más avanza tus mejoras**: % de tus materiales pendientes que cubre cada hora. Los materiales pendientes salen de tus 12 próximas mejoras (materiales y runas consumidas al fallar) más las líneas de alma y el potencial de Abismo.
- **Raid semanal (no repetible)**: mejor raid desbloqueada por avance y valor **por clear** (p. ej. `Forja Abismal: Ludra · Hard`, ≈ 4,39 M Kinah de valor de mercado por clear y 4,3 % de materiales por clear: 6,5 fragmentos + 0,5 Piedra filosofal). Se indica que es una raid semanal de 10 jugadores y que se hace una vez por reset semanal.
- **Mascotas, almas y apariencias**: mazmorra con más almas/mascotas por run y mejor drop observado, con el progreso de tu colección (p. ej. 202/216, 93,5 %).
- **KPIs**: mazmorra repetible más rentable (con Kinah/h, Piedras de mejora/h y fragmentos/h que da), avance en mazmorras/h, raid semanal recomendada (Kinah y % de materiales por clear) y qué da el Despertar garantizado.

### Tus próximas mejoras: cómo conseguir lo que falta

Para cada mejora de tu ranking (Kinah + materiales) se muestra:

- Kinah necesario, el que tienes y cuánto falta, con la mejor mazmorra repetible de Kinah/hora y las horas estimadas.
- Cada material: cuánto necesitas, cuánto tienes, cuánto falta y en qué se farmea: mejor **mazmorra repetible** (% por run, runs y horas estimadas) y, aparte, **raids semanales** (% por clear, clears y semanas a 1 clear/semana), o si lo cubre tu inventario.
- Aviso si la mejora destruye la runa al fallar (runas de enfrentamiento).

### Fuentes para tus materiales

Guías por material (ordenadas por lo que más te falta) con:

- **Mazmorras repetibles** donde cae, con probabilidad, cantidad esperada por run, por hora, requisito de nivel de objeto y runs/horas para cubrir lo que falta.
- **Raids semanales** donde cae, marcadas como «Raid semanal», con probabilidad, cantidad por clear, clears necesarios y **semanas estimadas a 1 clear/semana** (sin horas). Ejemplo: la Piedra filosofal: Revelación cae 1 % en mazmorras Hard (≈ 2.800 runs) y 50 % en Ludra Hard (0,5/clear ≈ 46 semanas).
- **Recompensa garantizada** en Despertar/Diarias cuando el catálogo no registra probabilidad.
- **Drops de enemigos y jefes** (nº de enemigos, probabilidad máxima y mejores ejemplos).
- **Cofres y paquetes** y de dónde salen (misiones, pase Daeva, suministros, logros…). Ejemplo: el Pergamino de mejora de Runa de enfrentamiento sale de «Cofre de runa de enfrentamiento» (8 misiones, 6 pase Daeva) y «Paquete de Runas de enfrentamiento» (108 pase Daeva).
- **Conversión**: la Piedra de superación (único) se obtiene convirtiendo «Pedazo de Piedra de superación (único)»; el catálogo no publica el ratio, así que las cifras de mazmorra se muestran como referencia 1:1.
- Misiones, logros, recolección y otras fuentes del catálogo.

### Tablas de contenido: mazmorras repetibles y raids semanales

Dos tablas separadas (53 mazmorras en grupo y 6 raids en el catálogo, más crecimiento, diarias, sellos y despertar):

- **Mazmorras repetibles**, ordenadas por **avance/hora** y luego por valor: Clear (observado/estimado) y runs tuyos; **Valor/hora** y valor/run; **Kinah/hora**; **Materiales/hora** (Piedra de mejora, fragmentos de superación, Piedra filosofal, piedras de maná y de potencial de Abismo); **Avance/hora** (% de tus materiales pendientes que cubre cada hora y qué material aporta); **Botín observado en tus runs** (almas, mascotas y apariencias); requisito de nivel de objeto junto al nombre.
- **Raids semanales**, ordenadas por **avance/clear** y valor/clear: **Valor/clear** (valor de mercado por clear), **Kinah/clear**, **Materiales/clear**, **Avance/clear**, Clear y botín observado. No se muestran valores por hora para no hacer creer que se pueden repetir. Las raids bloqueadas por nivel de objeto aparecen atenuadas con su IL.

### Diarias y Despertar

Recompensas **garantizadas** por clear (el catálogo no les asigna probabilidad): zonas de Despertar con sus dificultades y recompensas (según el catálogo actual, p. ej. Altar de Pesadilla: 10.500 Piedras de mejora, 21 fragmentos de superación, 30 cofres de mascota de progreso y 15 cofres de vinculación de ascenso; varía con cada parche) y las 3 diarias (10.000 Piedras de mejora, 50 cofres de cristales del Repositorio de Odylium, 500.000 Kinah). El juego puede limitar entradas diarias/semanales.

### Mascotas, almas y apariencias

- Drops observados en **todos los runs de tu cuenta** (cualquier personaje): mazmorras con más almas/mascotas por run, % de runs en los que cae, media por run y por hora. Las raids semanales aparecen marcadas como tales.
- Top de almas/mascotas/apariencias: si ya la tienes, su familia y la probabilidad del enemigo que la suelta según Questlog DB.
- Mascotas que te faltan: separa las que tienen fuente de farmeo conocida de las especiales de evento/tienda sin fuente en el catálogo.

### Overlay y resumen

El **Resumen** incluye una tarjeta «Farmeo recomendado» (mazmorra más rentable, mazmorra que más avanza, **raid semanal** y mascotas/almas) y el KPI de mejor mazmorra repetible por valor/hora. El **overlay** muestra la mazmorra repetible más rentable, la de más avance, la raid semanal por clear y el mejor contenido de almas/mascotas.

### Catálogos nuevos y actualización

- `data/catalogs/dungeonsDb.json.gz`: 225 registros (53 mazmorras en grupo, 6 raids, 3 de crecimiento, 3 diarias, 122 sellos, 38 de despertar) con recompensas, probabilidades, jefes, dificultad, `stage`/`stageItemLevel` (fases e IL por fase), miembros, coste de Odyle y `ceiling` (techo de cubos hasta la elección garantizada; **no** es un límite semanal).
- `data/catalogs/sources.json.gz`: 407 registros de fuentes de obtención (materiales clave, equipo con piedras de maná, arcanas, panteón, objetos de tus runs y los 52 contenedores que los reparten).

```powershell
npm run update-database                 # actualiza ambos catálogos (incremental)
npm run update-database -- --fresh      # vuelve a descargar todo
npm run update-database -- --dungeons   # solo mazmorras
npm run update-database -- --sources    # solo fuentes
```

## Novedades v1.2: materiales y todos los sistemas

### Coste real con materiales

Cada paso de mejora usa el **catálogo público de Questlog** (`itemEnchant`, `exceedEnchants`, `surpasses`, `itemSoulAdd`): Kinah directo, **materiales exactos**, probabilidad base, corrección por intento e intentos esperados. Funciona también para **runas, cinturón, amuleto y pulseras** (antes sin coste).

- **Coste total** = Kinah directo + valor de mercado de los materiales comerciables (Piedra de superación, piedras de maná/alma, etc.).
- Los **materiales ligados** (Piedra de mejora, pergaminos de runa/cinturón/amuleto, piedra de potencial de Abismo, Piedra filosofal) no tienen precio de subasta: se muestra cuántos necesitas y cuántos tienes en tu inventario de Questlog (`tickets.json` + `currencies.json`) sin inventarles precio.
- El **planificador** tiene la casilla **«Usar mis materiales del inventario»**:
  - Activada: solo suma al presupuesto el Kinah directo y lo que falte comprar de materiales comerciables; si un material ligado no te alcanza, ese paso no entra en el plan.
  - Desactivada: valora todos los materiales comerciables a precio de mercado como si los compraras.
- El ranking usa **Coste total / CP** y **CP por 1M de coste total**; cada fila muestra materiales necesarios y si te alcanza el inventario o cuánto falta comprar.

### Riesgo de rotura y probabilidad de fallo

- **Runas de enfrentamiento (Clash Rune): únicas que se destruyen.** +0→+1 es 100% segura; desde +1→+2 hay **80%** de éxito y baja hasta **10%** en +9→+10, **sin bonificación por fallos**. Si falla, la runa desaparece y pierdes lo invertido. El coste esperado de cada paso ya incluye reconstruir la runa desde +0 tras cada rotura, y se muestra el riesgo: runas adicionales esperadas, runas frescas para alcanzar el nivel, probabilidad de supervivencia y aviso rojo «Se destruye si falla».
- **Resto del equipo (armas, armadura, accesorios, cinturón, amuleto, pulseras): no se rompe ni baja de nivel.** Hasta +10 es 100%; en +11…+15 el éxito es 65%, 50%, 35%, 25% y 20% y **cada fallo suma +5%** al siguiente intento (máximo 17 intentos en +15). En Ampliar 1…5 el éxito es 66%, 50%, 33%, 25% y 20% y cada fallo suma +5/+4/+3/+2/+1%. Solo se consumen Kinah y materiales; los pasos con riesgo muestran «Fallo X% · no se rompe».
- El **potencial de Abismo**, las **líneas de alma** y las **arcanas** no tienen fallo aleatorio en el catálogo (100% / coste fijo).

### Sistemas incluidos (pestaña «Sistemas»)

| Sistema | Qué se calcula |
| --- | --- |
| **Equipo** | Mejora +1…+15, ampliación (+16…+20), runas, cinturón, amuleto, pulseras, línea de alma adicional (Soul Add) y potencial PvP de Abismo, con materiales exactos. |
| **Piedras de maná y sagradas** | CP actual de cada piedra, margen hasta el mejor valor de su estadística en grado máximo, huecos vacíos, precios de piedras de maná superiores/abismales en mercado, piedras en inventario. Las piedras sagradas se listan con su efecto (no tienen CP numérico). |
| **Arcanas y conjuntos** | Nivel de cada carta, CP estimado actual y por nivel restante, y bonus de conjunto activos/siguientes (Vitalidad primordial, Armadura mágica). |
| **Daevanion** | Nodos abiertos por tablero, CP estimado de nodos abiertos, margen estimado con los puntos que aún se pueden obtener (clásicos: tope 416 de 570 pts necesarios para abrirlos enteros; Ariel y Azphel: 232 pts cada uno), puntos restantes por grupo, nodos frontera ortogonales candidatos y tipos de cristal por tablero. |
| **Títulos** | CP de los 3 títulos equipados, mejor título poseído por categoría (cambio gratis), colección poseída y CP restante por conseguir. |
| **Alas** | CP del ala equipada con su nivel, siguiente nivel, mejor ala poseída y colección de alas. |
| **Genus Insight y mascotas** | CP de cada línea de Genus, margen hasta la mejor opción posible por ranura, progreso de mascotas nivel 3 por familia. |
| **Líneas de alma (Soul Add)** | Piezas sin línea adicional, coste fijo (1M Kinah + 2× Piedra filosofal) y ganancia media estimada. |
| **Potencial de Abismo (PvP)** | Pasos de potencial por pieza con Puntos de Abismo + piedra de potencial; CP PvP estimado (aparte, no suma al total). |
| **Habilidades y estigmas** | Número de habilidades, activas/pasivas/estigmas, equipadas, nivel medio y especializaciones; recomendaciones cualitativas (el CP por nivel no es público). |
| **Panteón / Monolitos / Colección de apariencias** | Estado (piezas colocadas, tokens, aspectos) y explicación; sin CP cuantificable por falta de mapeo/API pública. |

Cada sistema tiene su tarjeta con CP actual, margen estimado, acciones recomendadas con coste y detalles desplegables. El **Resumen** muestra el potencial total en sistemas y los 5 mayores márgenes; el **overlay** añade una sección «Otros sistemas».

### Catálogos actualizables

Los catálogos compactos están en `data/catalogs/*.json.gz` (equipo, genus, títulos, alas, mascotas, Daevanion, conjuntos, habilidades, monolitos, resumen de apariencias y estadísticas). Para actualizarlos tras un parche:

```powershell
npm run update-catalogs
npm run update-database
```

`update-catalogs` regenera los catálogos de objetos, sistemas y equipo (~30 s). `update-database` actualiza mazmorras, recompensas y fuentes de obtención (ver arriba).

## Actualización de personajes

- **Botón Actualizar**: comprueba si cambió tu equipo (huella de piezas/niveles); si cambió reconstruye el análisis con barra de progreso y si no refresca perfil, precios, monedas e inventario.
- **Automática**: panel cada 5 minutos; overlay con intervalo configurable (1–30 min).
- **`npm run build-seed`**: regenera `data/seed.json` de tus personajes locales.

## Añadir otros personajes

- Botón **`+ Añadir`** en la barra lateral → buscar por nombre y región (Europa, NA Este, NA Oeste, Asia, Latinoamérica) → **Añadir y analizar**.
- Los personajes de Questlog se añaden solos; los importados se guardan en `data/characters/` y `data/custom-characters.json` y se pueden quitar desde el modal.
- En personajes importados de otras cuentas no hay inventario, checklist, runs ni datos locales de sistemas (títulos poseídos, Genus, alas…); el resto (equipo, costes, maná, arcanas, Daevanion, títulos equipados, PvP) sí funciona con API oficial + catálogos.

## Overlay

- Arrastrable desde la cabecera; se redimensiona solo.
- Modo compacto, ajustes de opacidad, ancho, auto-actualización, siempre encima y bloquear clic.
- Atajos: `Ctrl+Mayús+O` mostrar/ocultar · `Ctrl+Mayús+L` bloquear/desbloquear clic · `Ctrl+Mayús+M` panel principal · `Ctrl+Mayús+D` mini DPS · `Ctrl+Mayús+A` mini solicitudes · `Ctrl+Mayús+E` mover/bloquear mini DPS.
- Bandeja del sistema: abrir panel, mostrar overlay, modo compacto, mini DPS, mini solicitudes, mover mini DPS/solicitudes, bloquear clic, siempre encima, iniciar con Windows, salir.

## Mini ventanitas en vivo (DPS y solicitudes)

- **Mini DPS** (`public/dps.html`) y **Mini solicitudes** (`public/applicants.html`) son ventanas transparentes independientes. **Bloqueadas** (estado normal): `setIgnoreMouseEvents(true, { forward: true })`, `focusable: false`, `alwaysOnTop: 'screen-saver'`, sin tarea: **no reciben clics**, todo pasa al juego. En **modo colocar** (botón Mover / `Ctrl+Mayús+E` / bandeja) se vuelven clicables y enfocables para arrastrarlas desde la barra azul; al pulsar **Bloquear** (o `Esc`) vuelven al estado no clicable. Su contenido se actualiza por SSE (`/api/live/stream`) y la altura se autoajusta por IPC (`livewin:resize`).
- El **Mini DPS** es horizontal por defecto (tira fina estilo LOA Logs: columnas de 112 px por jugador y **ancho automático** según cuántos haya) con opción Vertical; su posición puede ser predefinida (8 posiciones) o **Personalizada** tras arrastrarlo.
- Posición, ancho, opacidad y visibilidad se guardan en `%APPDATA%\aion2-mejora\aion2-mejora-settings.json` (claves `dps` y `applicants`).
- **Requisitos**: **Npcap** instalado (captura de paquetes; si falta, se indica en la pestaña En vivo y en el mini DPS) y conexión a internet para la armadura oficial (equipo de solicitantes y análisis de personajes). No hace falta el programa Questlog.
- Los datos salen de la **captura propia del tráfico de Aion 2** (Npcap + decodificador propio) y se sirven por SSE (`/api/live/stream`). La altura se autoajusta por IPC (`livewin:resize`).

## De dónde salen los datos

- **Captura propia de Aion 2 (Npcap, sin Questlog)**: tráfico S2C del servidor del juego → `PartyInfo_NT`, paquetes de Party Finder (`DungeonRoom*`), `MyCharAppear_NT`/`CharAppear_NT` y `SkillEffect*` (daño y DoT) → `lib/aionLive.js` construye grupo, solicitudes y DPS. Los hechos de protocolo (marcos varint/LZ4, opcodes y disposición de campos) se contrastaron con la investigación pública del protocolo de Aion 2 (`aion2-protocol-research`, MIT; medidores DPS de la comunidad); la implementación es propia.
- **Datos locales del programa Questlog: no se usan** (la v1.5.0 dejó de leer `characters.json`, `tickets.json`, `checklist.json`, `runs/`, `loot-sessions/`…). Lo que ya estuviera calculado y guardado dentro de cada personaje se conserva como caché; lo nuevo sale de la API oficial, los catálogos incluidos y la captura propia.
- **API oficial de NC (Aion 2 Global)**: perfil, equipo, estadísticas reales de cada objeto en cada nivel, detalle Daevanion, búsqueda de personajes y armadura de los solicitantes del Party Finder; también se usa para añadir/analizar automáticamente el personaje detectado en el juego.
- **Catálogos públicos de Questlog (tRPC)**: objetos y costes, Genus, títulos, alas, mascotas, Daevanion, conjuntos, habilidades, monolitos, apariencias.
- **Base de datos pública de Questlog (tRPC `database`)**: `dungeon.get` (mazmorras, raids, diarias, despertar: recompensas, probabilidades, jefes), `item.get` (fuentes: drops de enemigos/jefes, mazmorras, misiones, logros, pase Daeva, suministros, cofres, recolección, conversiones).
- **Runs de Questlog**: clear medio, Odyles y drops observados (almas, mascotas, apariencias por mazmorra y por cuenta).
- **Mercado Questlog (tRPC)**: listings (todos los precios comerciables) y tipo de cambio del servidor.
- **Atool**: respaldo de costes si un objeto no estuviera en el catálogo.
- **Comunidad (CFNBoost, dic. 2026)**: requisitos de nivel de objeto de mazmorras y raids.

### Modelo de CP

```
E_current = E_300k × (CP_actual / 300 000)^k
ΔCP = Σ E_current × Δstat
```

La tabla de pesos sale de Atool; los cambios de stats del equipo son los reales de la API oficial y los de sistemas salen de los catálogos de Questlog. Los stats sin peso público (PvP, algunas resistencias, raciales, etc.) usan pesos aproximados marcados como **estimados**. **No es la fórmula oficial de NC**: sirve para comparar opciones.

### Límites

- Los «márgenes» de sistemas (Genus, maná, títulos…) son techos teóricos (mejor opción/valor posible), no ganancias medias garantizadas.
- En **Daevanion**, el margen de los 4 tableros clásicos es una estimación con los puntos aún obtenibles (tope 416): no se pueden abrir todos los nodos. El margen de Ariel/Azphel asume que se pueden completar (232 pts cada uno). El orden de apertura simulado (mayor CP por punto primero) no garantiza el óptimo, y los puntos se obtienen de contenido de un solo uso (niveles, misiones regionales, mazmorras selladas y cupos de tienda).
- Los costes son valores esperados según probabilidades publicadas.
- El **valor/hora de una mazmorra repetible es una esperanza matemática**: incluye drops raros valiosos (p. ej. alas selladas) que suben la media aunque no caigan en la mayoría de runs; no incluye objetos ligados ni el coste de oportunidad de Odyles. El clear sin runs tuyos es una estimación por tipo de contenido. En las **raids semanales** el mismo cálculo se hace **por clear** (sin multiplicar por horas).
- El % de **avance/hora** (mazmorras repetibles) o **avance/clear** (raids semanales) se calcula solo sobre los materiales de tus 12 próximas mejoras y sistemas cuantificados; los fragmentos de superación se asumen 1:1 con Piedra de superación porque el juego no publica el ratio de Conversión.
- Las recompensas de **Despertar y Diarias** figuran como garantizadas porque el catálogo no les asigna probabilidad; el catálogo tampoco publica su frecuencia máxima (diaria/semanal) ni el contenido de los cofres de mascota de progreso.
- Solo se incluye **contenido disponible en Global** a la fecha de revisión (`GLOBAL_RELEASE` en `lib/farm.js`, 16 dic 2026): Cáliz de Muspel, Nido del Dramata Muerto, Corredor de la Ilusión, Isla del Aliento Azul, Espejo de Deseo Rojo, Templo Divino Fase 3, Caverna del Cuerno Abismal, Ciudadela del Daeva Corrupto y el evento finalizado Purificatorio de Erosión quedan fuera hasta que salgan (o vuelvan). Las fechas de la hoja de ruta pueden cambiar.
- Las **raids de 10 jugadores disponibles** (Ludra) se tratan como **semanales** y se valoran por clear; las estimaciones de guías asumen **1 clear por semana y raid/dificultad**. El catálogo no publica el número exacto de clears semanales por dificultad ni si las dificultades comparten lockout, así que no se extrapola a por hora. El campo `ceilingCount` del catálogo es el techo de cubos para la elección garantizada, no un límite semanal.
- Algunos materiales ligados (pergaminos y runas de enfrentamiento) solo tienen fuentes indirectas (cofres, misiones, pase Daeva): se muestran sus cofres y de dónde salen, sin inventar una probabilidad por run.
- Las **mascotas** faltantes sin fuente en el catálogo (especiales) suelen venir de eventos o tienda; no se estima su coste.
- Habilidades, Panteón, monolitos y apariencias no tienen CP cuantificable fiable y se muestran como estado.
- **En vivo (Party Finder y DPS)**: se lee con **captura propia (Npcap)**, sin el programa Questlog; requiere Npcap instalado y Aion 2 en ejecución. Solo se decodifica el flujo del servidor por TCP IPv4 (los túneles tipo ExitLag que envuelven los paquetes aún no se desempaquetan). Las solicitudes del Party Finder solo las recibe el líder del grupo; el equipo se consulta en la armadura pública de NC y puede no estar disponible si el personaje no tiene ficha pública o la API falla. El DPS actual incluye daño directo y DoT de ti y tu grupo, pero no mascotas/invocaciones ni escudos/curaciones. Al abrir la app por primera vez a mitad de zona, tu personaje/grupo se sincronizan en la siguiente carga de zona, inicio de sesión o cambio de grupo. Las ventanitas mini DPS y mini solicitudes están bloqueadas (no reciben clics) por diseño; solo durante el modo colocar (Mover / `Ctrl+Mayús+E`) se pueden clicar para arrastrarlas y se vuelven a bloquear con Bloquear/Esc.
- En personajes importados (o sin archivos locales de Questlog) no hay inventario local: el planificador valora todos los materiales comerciables a mercado.
- La app es local y no automatiza nada dentro del juego.

## Estructura

```
aion2-mejora/
├─ Iniciar.bat / Iniciar Navegador.bat
├─ electron/main.js + preload*.js        Ventanas overlay/mini DPS/solicitudes, bandeja, atajos
├─ server.js                           Servidor HTTP local + API + SSE en vivo
├─ data/
│  ├─ seed.json                        Personajes base precalculados
│  ├─ catalogs/*.json.gz               Catálogos Questlog compactos
│  ├─ dungeons.json                    Zonas, requisitos y guía semanal
│  ├─ characters/                      Caché de personajes reconstruidos/importados
│  └─ custom-characters.json
├─ lib/
│  ├─ catalogs.js                      Carga de catálogos
│  ├─ costModel.js                     Costes esperados + materiales + inventario/mercado
│  ├─ qlStats.js                       Stats de catálogo → CP
│  ├─ systems.js                       Análisis de todos los sistemas
│  ├─ farm.js                          Contenido eficiente: valor/h, avance/h, fuentes, mascotas
│  ├─ aionCapture.js / aionProtocol.js / aionLive.js  Captura Npcap propia, protocolo Aion 2 y estado en vivo
│  ├─ aionArmory.js                    Armadura oficial de NC (equipo de solicitantes/miembros)
│  ├─ builder.js                       Construye/reconstruye personajes
│  ├─ plan.js / content.js / cp.js / nc.js / market.js / questlog.js / costs.js / util.js
├─ public/                             Panel (index/app/styles) + overlay (overlay.*) + mini DPS (dps.*) + solicitudes (applicants.*)
└─ scripts/build-seed.js + update-catalogs.js + update-database.js
```
