# Acta de Retrospectiva Final (Sprints 1, 2 y 3) — Equipo 6 (HexaHealth)

**Asignatura:** Procesos de Software · 3.º Grado en Ingeniería del Software (URJC)  
**Módulo:** E6 — Gestor Nutricional y Catálogo de Alimentos (*Healthy Life*)  
**Versión entregada:** Release `v0.3.0` (16 Historias de Usuario · 52 PH acumulados · 48 tests E2E)  
**Integrantes:** Marcos Vidal Castillo, Pablo Villaplana Rodríguez, Paula Sánchez Garduño, Emiliano Sánchez Moreno, David Sebastián Sticea Covaciu, Raúl Tejada Merinero, Rubén Torres Rivero y Alessio Vecchio.  
**Rotación de roles:**  
- **Sprint 1:** SM Marcos Vidal Castillo · PO Pablo Villaplana Rodríguez  
- **Sprint 2:** SM Emiliano Sánchez Moreno · PO Rubén Torres Rivero  
- **Sprint 3:** SM Paula Sánchez Garduño · PO David Sebastián Sticea Covaciu  

---

## 1. Evaluación de la mejora acordada tras el Sprint 2

Al cierre del Sprint 2 detectamos dos problemas operativos claros: la acumulación de tareas en revisión al final del Sprint y la alta variabilidad en las historias de 5 PH con dependencias externas (como ocurrió en `HU 3.4`). Para corregirlo en el Sprint 3 acordamos tres medidas concretas:

1. **Implantación estricta de límites WIP en Jira:** limitar el número de tarjetas simultáneas en `In Progress` e `In Review` para obligar a cerrar trabajo empezado antes de abrir nuevas historias.
2. **Acotación de alcance y tamaño máximo ($\le 5$ PH):** descartar historias de alto riesgo o dependencias externas pesadas mediante MoSCoW e Impacto-Esfuerzo (`HU 4.3` de 5 PH, `HU 6.1` de 5 PH y `HU 6.2` de 8 PH) y dividir el trabajo en subtareas técnicas atómicas.
3. **Revisión cruzada obligatoria y Definition of Done (DoD) estricta:** cada historia se desarrolló en su propia rama (`feature/SCRUM-<n>-<nombre>`) desde `main`, exigiendo Pull Request revisada por otro compañero (*merge commit*, sin *squash*) y batería E2E completa en verde antes de pasar a `Done`.

### Impacto medido en el Sprint 3
- **Cumplimiento del 100 % del compromiso:** se completaron los **22 PH** planificados (6 historias), lo que supone un incremento real de velocidad del **+29,4 %** respecto a los 17 PH del Sprint 2 (y +69,2 % respecto a los 13 PH del Sprint 1).
- **Cero regresiones y entrega estable:** la suite automatizada en Playwright creció de 8 tests (S1) $\rightarrow$ 27 tests (S2) $\rightarrow$ **48 tests E2E en verde** (S3), permitiendo publicar la release final `v0.3.0` sin bloqueos de última hora.
- **Resiliencia ante fallos de integración:** la validación del contrato JSON con el Equipo 1 (`mock_usuarios.json`) se aplicó también a las nuevas sugerencias de recetas (`HU 4.2`), garantizando respuestas controladas `HTTP 503` y valores por defecto sin degradar la experiencia de usuario.

---

## 2. Dinámica de Retrospectiva Global (Sprints 1 – 3): El Barco Velero (*Sailboat*)

### Justificación de la dinámica elegida
Para el cierre del proyecto descartamos dinámicas centradas en un único Sprint y elegimos **El Barco Velero (*Sailboat*)**. Esta técnica permite evaluar de forma visual e integral la evolución completa de los tres Sprints en cuatro dimensiones complementarias: qué prácticas impulsaron nuestra velocidad (**Viento**), qué lastres frenaron el flujo de trabajo (**Anclas**), qué riesgos técnicos o de coordinación supimos esquivar (**Rocas**) y qué valor real entregamos al usuario final (**Isla**).

### Resultados obtenidos por el equipo

#### Viento (Impulsores: qué funcionó bien y nos hizo avanzar)
- **Automatización E2E desde el Sprint 1:** mapear cada criterio de aceptación a un test real en Playwright (`HU X.Y › ACn`) dio confianza total para refactorizar la interfaz en móvil y añadir funcionalidades en el Sprint 3 sin romper lo anterior.
- **Aislamiento de dependencias con contratos JSON mockeados:** simular localmente el perfil médico de E1 (`mock_usuarios.json`) y exponer nuestro resumen calórico para E2/E5 (`GET /api/nutrition/{userId}/daily-summary`) evitó quedarnos bloqueados esperando servidores de otros grupos.
- **Entorno reproducible con Docker y arquitectura limpia:** levantar frontend (`React + TS + Vite`) y backend (`Node + Express`) con un único `docker compose up --build` eliminó problemas de configuración entre los ocho miembros del equipo.
- **Rotación real de Product Owner y Scrum Master:** permitió que distintos compañeros asumieran la validación funcional (PO) y el control de métricas/tablero (SM), repartiendo el conocimiento del proceso.

#### Anclas (Lastres: qué nos frenó a lo largo del cuatrimestre)
- **Actualización irregular del tablero en Sprints 1 y 2:** mover varias subtareas de golpe al finalizar bloques de código generó mesetas y escalones bruscos en los primeros *Burndown Charts*, dificultando medir el avance diario real.
- **Historias de 5 PH con doble carga (lógica + integración):** agrupar reglas de negocio complejas y cruce de datos externos en una sola historia provocó tiempos de ciclo elevados frente a historias más pequeñas.
- **Fricción inicial en acuerdos entre equipos:** durante los dos primeros Sprints hubo incertidumbre sobre el formato exacto de los payloads intermedios hasta que se consolidaron las interfaces en el mapa de *Team Topologies*.

#### Rocas (Riesgos detectados y cómo los mitigamos)
- **Fallo o indisponibilidad de datos del Equipo 1:** existía el riesgo de que un JSON vacío, corrupto o inexistente bloqueara el catálogo, el menú o las recetas. Se mitigó implementando manejo explícito de errores (`HTTP 503` si el servicio no responde, `HTTP 404` si el usuario no existe y perfil seguro por defecto si faltan campos).
- **Sobrecarga de alcance en el Sprint 3:** intentar incluir el escáner de códigos de barras (`HU 6.2`, 8 PH) o las alertas de caducidad (`HU 4.3`, 5 PH) ponía en peligro la estabilidad de la entrega. Se mitigó aplicando MoSCoW e Impacto-Esfuerzo para dejarlos fuera de la línea de *release* (`Won't have`) sin afectar a ningún equipo vecino.
- **Conflictos en Git por ramas encadenadas:** se evitó prohibiendo PRs entre ramas de funcionalidades y exigiendo ramas limpias desde `main` actualizado.

#### Isla (Meta alcanzada en la versión final `v0.3.0`)
- Entrega de un producto funcional completo que cubre todo el ciclo nutricional del usuario: búsqueda de alimentos con macros y alérgenos (`HU 1.1–1.3`), perfil dietético (`HU 2.1–2.3`), planificación semanal con bloqueo automático de ingredientes peligrosos (`HU 3.1–3.4`), despensa virtual con recetas de aprovechamiento (`HU 4.1–4.2`) y lista de la compra automatizada, marcable y compartible por WhatsApp o correo (`HU 5.1–5.4`).

---

## 3. Lecciones Aprendidas Respaldadas por Métricas (Curva de Rayleigh y Jira)

El análisis cuantitativo de las **16 historias de usuario** completadas entre los Sprints 1, 2 y 3 (junto con el Gráfico de Control y la Curva de Rayleigh) deja cuatro conclusiones clave para futuros proyectos:

1. **El tamaño óptimo de historia está entre 2 y 3 PH (mayor predictibilidad y menor dispersión):**
   - Las historias de **2 PH** ($n = 4$) se completaron en un rango de **2,0 a 2,5 días laborables** (amplitud de solo `0,5` días, media de `2,25` días y P85 de `2,5` días).
   - Las historias de **3 PH** ($n = 8$, la mitad del producto) mantuvieron un rango acotado de **2,5 a 4,0 días** (amplitud de `1,5` días, media de `3,25` días y P85 de `3,5` días).
   - En cambio, las historias de **5 PH** ($n = 4$) dispararon su rango a **5,5 – 8,5 días** (amplitud de `3,0` días, media de `7,00` días y P85 $\approx 8,05$ días), duplicando la dispersión respecto a las de 3 PH. *Regla para futuros proyectos:* dividir sistemáticamente cualquier historia de 5 o más puntos antes de meterla en un Sprint.
2. **Las dependencias externas explican las anomalías de cola larga en el Cycle Time:**
   - Las dos historias con mayor duración real de todo el proyecto fueron `HU 3.4` (*Bloqueo automático de alérgenos*, **8,5 días**) y `HU 4.2` (*Sugerencias de recetas según despensa*, **7,5 días**). Ambas coinciden exactamente con los puntos de integración crítica donde E6 cruza datos con el perfil médico de E1 y gestiona fallos `HTTP 503`. *Lección:* validar los contratos JSON y los casos borde de integración en los primeros días del Sprint.
3. **Los límites WIP estabilizan el flujo y evitan cuellos de botella en revisión:**
   - Al limitar las tarjetas simultáneas en `In Progress` e `In Review` durante el Sprint 3, historias de 3 PH como `HU 4.1` (`3,0` días), `HU 5.2` (`2,5` días) y `HU 5.4` (`3,0` días) fluyeron sin esperas acumuladas en revisión de código.
4. **La automatización de criterios de aceptación reduce el coste de mantenimiento:**
   - Contar con 48 tests E2E automatizados permitió incorporar mejoras de interfaz (barra de navegación móvil, sustitución de emojis por iconos SVG y validaciones en castellano) en la recta final del Sprint 3 con total seguridad de no romper funcionalidades previas.

---

## 4. Compromisos para Futuros Proyectos Ágiles

- **Regla de partición:** ninguna historia de usuario entrará en un Sprint con más de **3 PH** sin haber sido dividida previamente en entregas verticales más pequeñas.
- **Higiene diaria en Jira:** actualizar el estado de las subtareas cada día de trabajo para que el *Burndown* y el *Control Chart* reflejen el ritmo real del equipo.
- **Contratos y mocks desde el día 0:** formalizar los esquemas JSON y códigos de error (`400`, `404`, `422`, `503`) antes de iniciar el desarrollo de interfaces entre equipos.
