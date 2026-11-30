# Sprint 3 · Módulo E6 (Gestor Nutricional)

11 nov – 15 dic. Visión general y cómo ejecutarlo en el [README principal](../README.md).

## Roles

- **Product Owner:** David Sebastián Sticea Covaciu
- **Scrum Master:** Paula Sánchez Garduño

## Sprint Goal

Completar el ciclo de la planificación nutricional de extremo a extremo: que el usuario controle
lo que ya tiene en su despensa, reciba sugerencias de recetas que aprovechen esos productos, y
genere y comparta automáticamente la lista de la compra con lo que realmente necesita —
reduciendo el desperdicio de comida y el tiempo invertido en planificar la compra semanal.

## Historias planificadas

- HU 4.1 Añadir y quitar productos de la despensa virtual (3) · `despensa.spec.js`
- HU 4.2 Recibir sugerencias de recetas basadas en los productos de la despensa (5) · `recetas.spec.js`
- HU 5.1 Generar lista de la compra automática desde el menú (5) · `compra.spec.js`
- HU 5.2 Marcar/tachar ingredientes de la lista (3) · `compra.spec.js`. Se reestimó de 2 a 3
  puntos al ver que había que guardar en el backend qué productos están marcados.
- HU 5.3 Compartir lista de la compra (WhatsApp/Email) (3) · `compra.spec.js`
- HU 5.4 Añadir productos manuales a la lista de la compra (3) · `compra.spec.js`. Historia
  nueva: completa la gestión de la lista y aprovecha el aumento de capacidad del equipo.

22 puntos en total, todos terminados.

### Fuera del producto final (Won't have)

Con MoSCoW y la matriz Impacto-Esfuerzo trazamos la línea de release. Estas historias quedan
fuera de la versión final:

- HU 6.1 Exportar el plan nutricional en PDF (5)
- HU 4.3 Notificaciones de caducidad de los productos de la despensa (5)
- HU 6.2 Escáner de código de barras (8)

Necesitan dependencias externas (generación de PDF, notificaciones, cámara y una base de datos de
códigos de barras) o un esfuerzo que ponía en riesgo una entrega estable en el último Sprint.
Ninguna forma parte de las interfaces pactadas con otros equipos, así que descartarlas no deja a
nadie sin un dato que esperaba.

### Planificación por velocidad histórica

El enunciado del Sprint 3 pide partir de la velocidad del Sprint 2 y comprometer **al menos un
10 % más**, con un máximo de 8 puntos por historia.

| Dato | Puntos |
| ---- | ------ |
| Velocidad del Sprint 2 (entregado) | 17 |
| Mínimo a comprometer (17 × 1,10 = 18,7) | 19 |
| **Comprometido en el Sprint 3** | **22** (+29,4 % sobre el Sprint 2) |

- Ninguna historia pasa de 8 puntos: las mayores (HU 4.2 y HU 5.1) valen 5, así que no hace
  falta dividir ninguna.
- Todas las estimaciones usan la escala de Fibonacci (1, 2, 3, 5, 8) y se comparan con historias
  ya terminadas en los Sprints anteriores.
- La semana del 7 de diciembre no hay clase (festivos de la Constitución y la Inmaculada); el
  trabajo de esos días se organiza sin sesión presencial.

## Tests E2E

- HU 4.1: 3 criterios de aceptación (`despensa.spec.js`)
- HU 4.2: 3 criterios de aceptación (`recetas.spec.js`)
- HU 5.1: 3 criterios de aceptación (`compra.spec.js`)
- HU 5.2: 4 criterios de aceptación (`compra.spec.js`)
- HU 5.3: 4 criterios de aceptación (`compra.spec.js`)
- HU 5.4: 4 criterios de aceptación (`compra.spec.js`)

En total, la batería completa tiene 48 tests (21 de ellos del Sprint 3).

La HU 4.2 cubre que, con productos en la despensa, aparecen las recetas que los
usan ordenadas por los ingredientes que ya se tienen, con los que faltan
marcados; que al añadir o quitar un producto las sugerencias cambian al momento
y que sin productos que encajen se muestra el aviso; y que no se sugieren
recetas con alérgenos del perfil o incompatibles con su dieta (ni en la pantalla
ni en la API), con `404` para un usuario inexistente.

La HU 5.1 cubre que la pestaña "Compra" muestra los alimentos del menú semanal
agrupados, con las veces que aparece cada uno ("2 veces", "1 vez"), que con el
menú vacío se muestra el aviso de lista vacía, y que
`GET /api/menus/{userId}/shopping-list` devuelve cada alimento con su nombre y
el número de veces que aparece en el menú.

La HU 5.2 cubre que al marcar un ingrediente en la pestaña "Compra" aparece
tachado y el contador de comprados se actualiza, que la marca se conserva al
recargar la página, que se puede desmarcar (y también se conserva), y que el
endpoint rechaza con `400` un `checked` que no es booleano y con `404` un
producto que no está en la lista o un usuario inexistente.

La HU 5.3 cubre que "Copiar y abrir WhatsApp" copia al portapapeles el título y
todos los productos pendientes (con "(x2)" en un alimento repetido en el menú),
abre `https://wa.me/` en una pestaña nueva y muestra el aviso "Lista copiada";
que "Copiar y abrir correo" copia el mismo texto y es un `mailto:` con el
asunto "Lista de la compra"; que tras marcar un producto y añadir otro a mano
lo que se copia cambia al momento, sin recargar la lista (el comprado
desaparece y el manual aparece); y que sin productos pendientes los dos
controles están desactivados con el aviso "No hay productos pendientes que
compartir", y vuelven a activarse al desmarcar uno. Los tests leen el
portapapeles del navegador; WhatsApp se sirve en local y la navegación al
`mailto:` se cancela, así que nunca se abre WhatsApp ni el correo de verdad.

La HU 5.4 cubre que un producto añadido a mano desde el formulario aparece en
la lista, ordenado junto a los alimentos del menú y con la etiqueta "Añadido a
mano", y se conserva al recargar; que se puede marcar como comprado (cuenta en
el contador) y eliminar, y no vuelve a aparecer al recargar; que con el menú
semanal vacío se puede crear una lista solo con productos añadidos a mano; y
que la API rechaza con `400` un nombre vacío o demasiado largo y el borrado de
un alimento del menú, con `409` un producto que ya está en la lista (sin
distinguir mayúsculas ni tildes, y el formulario muestra el error) y con `404`
un usuario inexistente o el borrado de un producto que no está en la lista.

## Historias implementadas

### HU 4.1 · Añadir y quitar productos de la despensa virtual

La pestaña **Despensa** permite al usuario consultar las existencias que tiene en casa, añadir
ingredientes indicando nombre, cantidad y unidad (`g`, `kg`, `ml`, `l` o `unidades`) —sumando la
cantidad automáticamente si el producto ya figuraba con la misma unidad—, y reducir o eliminar
productos del inventario con actualización inmediata tanto en la interfaz como en el backend.

### HU 4.2 · Recibir sugerencias de recetas basadas en los productos de la despensa

Debajo del inventario, en la pestaña **Despensa**, aparece "Recetas con lo que tienes". E6 cruza
los productos de la despensa con su recetario (`mock_recetas.json`) y muestra las recetas que
usan al menos uno, primero las que aprovechan más de lo que ya hay. Cada receta indica cuántos
ingredientes tienes, cuáles faltan, el tiempo y los pasos. Aquí entra el perfil de E1: se
descartan las recetas con alguno de tus alérgenos o que no encajan con tu dieta, la misma regla
que bloquea alimentos en el catálogo (HU 3.4). Si E1 no responde, la API devuelve `503`. Las
sugerencias se recalculan al añadir o quitar un producto (`GET /api/pantry/{userId}/recipes`).

### HU 5.1 · Generar lista de la compra automática desde el menú

La pestaña **Compra** genera la lista de la compra a partir del menú semanal
del usuario: recorre los siete días y las tres comidas, agrupa los alimentos
repetidos y muestra cada uno una sola vez, ordenados por nombre, con las veces
que aparece en la semana. La lista se calcula en el momento a partir del menú
guardado, así que siempre está al día (el botón "Actualizar" la vuelve a
generar sin recargar la página). Si el menú está vacío, se indica que hay que
añadir alimentos al menú para generarla.

### HU 5.2 · Marcar/tachar ingredientes de la lista

Cada producto de la lista de la compra tiene una casilla para marcarlo como
comprado: al marcarlo aparece tachado, sin cambiar de posición, y un contador
indica cuántos productos se han comprado ya del total. La marca se guarda en
el backend (`mock_shopping_lists.json`), así que se conserva al recargar, y se
puede desmarcar en cualquier momento. Si el guardado falla, la casilla vuelve
a su estado anterior y se muestra el error.

### HU 5.3 · Compartir lista de la compra (WhatsApp/Email)

Debajo de la lista, la tarjeta "Compartir lista" tiene dos botones: "Copiar y
abrir WhatsApp" y "Copiar y abrir correo". Cada uno copia la lista al
portapapeles y abre WhatsApp (`wa.me`, en una pestaña nueva) o un correo nuevo
con el asunto "Lista de la compra"; el usuario elige el chat o el destinatario
y pega la lista. La aplicación no envía nada ni llama a ningún servicio
externo. Solo se copian los productos pendientes, es decir, lo que de verdad
falta por comprar: los del menú (con "(x2)", "(x3)"... si se repiten en la
semana) y los añadidos a mano, en el mismo orden que la lista; los ya marcados
como comprados no se incluyen, y el texto siempre es el del momento en que se
pulsa. Tras copiar se muestra unos segundos el aviso "Lista copiada. Pégala
en...". Si el navegador no deja copiar, se avisa y se muestra el texto en un
cuadro para copiarlo a mano (la app se abre igualmente). Desde el móvil por
`http` con la IP del equipo no existe la API del portapapeles, así que se usa
el método clásico de copiar la selección. Si no queda nada pendiente, los
botones aparecen desactivados con el aviso "No hay productos pendientes que
compartir".

### HU 5.4 · Añadir productos manuales a la lista de la compra

Encima de la lista hay un formulario para añadir productos que no salen del
menú semanal (papel de cocina, detergente...). Aparecen ordenados junto a los
alimentos del menú con la etiqueta "Añadido a mano", se pueden marcar como
comprados igual que el resto y, a diferencia de los alimentos del menú, se
pueden eliminar desde la propia lista. El formulario se muestra aunque el menú
esté vacío, así que se puede hacer una lista solo con productos añadidos a
mano. No se admiten nombres vacíos, de más de 60 caracteres ni productos que
ya estén en la lista (sin distinguir mayúsculas ni tildes); en ese caso se
muestra el motivo. Se guardan en `mock_shopping_lists.json` (`manualItems`).

## Diagramas

- [`01-flujo-aplicacion`](../diagrams/01-flujo-aplicacion.puml): flujo de la versión final,
  de las pestañas del frontend a las rutas, servicios y ficheros `mocks/` del backend. Muestra
  cómo E6 lee el perfil de E1 (`findUser` sobre `mock_usuarios.json`) y qué responde si falla
  (`503`) o si el usuario no está (`404`).
- [`02-proceso-funcional-bloqueo-alergenos`](../diagrams/02-proceso-funcional-bloqueo-alergenos.puml):
  la regla de bloqueo de alérgenos del Sprint 2, que sigue vigente y ahora también filtra las
  recetas de la HU 4.2.
- [`03-proceso-integracion-sprint3`](../diagrams/03-proceso-integracion-sprint3.puml): proceso
  e integración del Sprint 3 (HU 4.1, 4.2, 5.1–5.4), con el punto en el que se lee el JSON de E1 y
  los caminos alternativos: `503` si falla, `404` si llega vacío y valores por defecto
  (`allergies = []`, `dietType = "omnivore"`) si el perfil llega incompleto.

## Mejoras de interfaz

Además de las historias, en este Sprint se ha revisado la interfaz para que sea cómoda en el
móvil y tenga un aspecto más cuidado:

- **Navegación en el móvil:** por debajo de 640 px de ancho, las pestañas pasan a una barra fija
  en la parte inferior, con icono y nombre, que admite cinco pestañas sin cortarse. En
  escritorio se mantiene la barra de pestañas de siempre. Al cambiar de pestaña desde abajo, la
  página vuelve al principio de la sección.
- **Cabecera más compacta en el móvil:** las tarjetas del perfil se muestran en dos columnas, así
  que el contenido de cada pestaña aparece en la primera pantalla.
- **Controles cómodos de pulsar:** botones, casillas y filas del selector de alimentos de al menos
  44 px de alto, y sin desbordamiento horizontal en el diseñador de menús.
- **Explicaciones en cada sección:** bajo el título de Despensa y Compra, una línea explica para
  qué sirve y cómo se usa (por ejemplo, que "2 veces" es el número de comidas del menú en las que
  aparece el alimento). En la despensa, eliminar un producto es una papelera, como en la lista de
  la compra, y los errores de cantidad se muestran en castellano.
- **Sin emojis:** todos los emojis y símbolos se sustituyen por iconos SVG con un mismo estilo
  (`frontend/src/components/icons.tsx`). Los alérgenos de cada alimento se muestran como
  etiquetas con un icono de aviso y su nombre (HU 1.2), y las dietas ya no llevan icono.
