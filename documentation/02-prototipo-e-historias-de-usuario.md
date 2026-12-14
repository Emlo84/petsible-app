# Prototipo Funcional e Historias de Usuario — Pet-sible

**Institución:** Corporación Universitaria Iberoamericana  
**Entrega:** Actividad IV  
**Asignatura:** Proyecto de Software  
**Estudiantes:** Emmanuel Loaiza Muriel, Estevan Zarkar Galvis, Mateo Ernesto Pimienta Insuasty  
**Docente:** Ana Milena Mosquera Sevilla  
**Ciudad y fecha:** Bogotá, 8 de noviembre de 2026

---

## Tabla de Contenidos

1. [Elaboración del prototipo y stack](#elaboración-del-prototipo-y-stack)
2. [Criterios de aceptación](#criterios-de-aceptación)
3. [Historias de usuario (HU-01 a HU-10)](#historias-de-usuario)
4. [Video validación criterios de aceptación](#video-validación-criterios-de-aceptación)
5. [Repositorio y despliegue](#repositorio-y-despliegue)
6. [Conclusiones](#conclusiones)
7. [Referencias](#referencias)

---

## Elaboración del prototipo y stack

El desarrollo del prototipo funcional de *Pet-sible* consta de un despliegue web diseñado para evaluar funcionalidades y diseño del sitio web. Para la construcción del software se seleccionó el siguiente stack con el fin de responder a las necesidades de interactividad, escalabilidad y mantenimiento del proyecto:

- **TypeScript** (Microsoft, s. f.): núcleo de la aplicación, permitiendo definir interfaces de datos claras (perfiles de usuario, mascotas y citas), prevenir errores durante la compilación y estructurar la lógica de negocio como el algoritmo de compatibilidad.
- **React** (Meta Platforms, s. f.): construcción de la interfaz de usuario y gestión reactiva de las interacciones del usuario.
- **Vite**: entorno de desarrollo y empaquetado optimizado para la puesta en producción.
- **Tailwind CSS**: diseño visual, maquetación y adaptabilidad (*responsive*), manteniendo una estructura modular que separa componentes visuales, servicios de conexión, utilidades lógicas y definiciones de tipos.
- **Supabase (BaaS)**: persistencia de datos sobre PostgreSQL en la nube y gestión segura de usuarios a través de su cliente oficial (Supabase, s. f.-a).

---

## Criterios de aceptación

Se retoman los criterios de aceptación delimitados en la primera entrega para verificar de forma comprobable los módulos construidos (Sommerville, 2011). En la tabla, la letra al final de cada ID indica el estado en el momento de esta entrega intermedia: cumple (**S**) o en desarrollo (**N**).

### Tabla 1: Criterios de aceptación del prototipo

| ID | Criterio verificable | Evidencia de aceptación |
| :--- | :--- | :--- |
| **CA01S** | El sitio web debe permitir hacer un registro, login, cierre de sesión. Correo duplicado y credenciales inválidas se controlan. | Pruebas positivas y negativas; contraseñas almacenadas con hash, nunca texto plano. |
| **CA02S** | Un perfil menor de 18 años no puede enviar ni agendar una adopción. Ninguna visita se habilita sin verificación humana de identidad. | Casos de fecha límite, documento pendiente y adulto verificado. Sin prometer conexión con registros oficiales. |
| **CA03S** | El perfil guarda datos del form sobre las preferencias y se usa para filtrar las mascotas según el perfil que se tenga. | Pruebas de validación y edición; autorización de datos registrada. |
| **CA04N** | Solo perfiles de refugios verificados y mascotas disponibles aparecen en el catálogo. | Pruebas con refugios pendientes, suspendidos y mascotas en estado “adoptada”. |
| **CA05S** | Los botones son funcionales y se tiene la función del Swipe; la interfaz muestra avisos sobre el estado del form o el catálogo filtrado de mascotas disponibles. | Pruebas táctiles, de teclado y catálogo con resultados. |
| **CA06N** | La solicitud no se envía sin cuestionario completo y requisitos exigibles. | Pruebas con respuestas faltantes y flujo de corrección. |
| **CA07N** | Dos usuarios intentando reservar el mismo perro solo producen una reserva activa exitosa. | Prueba concurrente de múltiples solicitudes y validación de integridad en base de datos. |
| **CA08N** | Una cita solo se confirma dentro de franjas habilitadas y sin superar cupos; conserva fecha, hora y refugio. | Casos de franja ocupada, día cerrado, cancelación y reprogramación. |
| **CA09N** | Cada refugio administra únicamente sus perros, documentos, solicitudes y agenda. | Pruebas cruzadas entre dos organizaciones y acceso de adoptantes a expedientes ajenos. |
| **CA10S** | La entrega incluye código, instrucciones, documento y evidencias; no incorpora documentos personales ni secretos al repositorio. | Lista de revisión, prueba de instalación y confirmación de publicación autorizada. |

*Nota: Elaboración propia. Los valores y metas corresponden a la propuesta del proyecto.*

---

## Historias de usuario

Las historias de usuario se escribieron con la estructura *“Como…, quiero…, para…”* (Cohn, 2004) y los criterios de aceptación con el formato *“Dado que…, cuando…”* del desarrollo guiado por comportamiento (North, 2006).

### HU-01. Autenticación de usuarios
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como persona interesada en adoptar, quiero registrarme e iniciar sesión con mi correo electrónico para acceder de forma segura a mi perfil y guardar el progreso de mi proceso.
- **Criterio de aceptación (CA01S – Acceso seguro y validación de credenciales):** Dado que el usuario diligencia el formulario de acceso, cuando intente registrarse o iniciar sesión, la aplicación debe validar las credenciales, guardar la contraseña con hash y bloquear el acceso si el correo ya existe o si los datos no son válidos.
- **Estado:** **Cumple.** En el prototipo ya se puede crear la cuenta, iniciar sesión y cerrarla. La contraseña se almacena con hash en Supabase (OWASP Foundation, s. f.) y el registro exige aceptar la política de tratamiento de datos personales conforme a la Ley 1581 de 2012 (Congreso de la República de Colombia, 2012).

### HU-02. Verificación de edad e identidad
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como futuro adoptante responsable, quiero registrar mi fecha de nacimiento y validar mi identidad para cumplir con los requisitos legales exigidos en el proceso de adopción en Colombia.
- **Criterio de aceptación (CA02S – Restricción de procesos para menores de edad):** Dado que el usuario intenta avanzar en su solicitud o agendar una visita, cuando el sistema evalúe su perfil, la aplicación debe bloquear la acción si la persona es menor de 18 años o si su identidad no ha sido verificada por una persona.
- **Estado:** **Cumple.** El formulario de registro solicita la fecha de nacimiento, valida mayoría de edad (+18 años) y pide autorización previa para el tratamiento de datos personales (Congreso de la República de Colombia, 2012).

### HU-03. Guardado de preferencias y filtrado
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como adoptante con un estilo de vida específico, quiero llenar un formulario con mis datos de vivienda y tiempo disponible para que la plataforma me recomiende únicamente perros que se adapten a mis posibilidades.
- **Criterio de aceptación (CA03S – Personalización del catálogo según el perfil):** Dado que el usuario completó el formulario de preferencias, cuando ingrese a la vista principal, la aplicación debe guardar esta información en su perfil y utilizarla para filtrar el catálogo de mascotas disponibles.
- **Estado:** **Cumple.** El formulario guarda tipo de vivienda, tiempo diario disponible, convivencia con niños y con otras mascotas; el catálogo muestra únicamente las mascotas compatibles y refleja los filtros activos y conteo disponible.

### HU-04. Visualización segura del catálogo
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como persona en búsqueda de una mascota, quiero ver solamente animales que realmente estén buscando hogar y que pertenezcan a fundaciones certificadas para sentirme seguro en el proceso.
- **Criterio de aceptación (CA04N – Filtro de seguridad para refugios y mascotas):** Dado que el usuario explora la sección de adopción, cuando el catálogo se cargue, la aplicación debe mostrar únicamente mascotas disponibles y ocultar automáticamente a los animales adoptados o vinculados a refugios suspendidos.
- **Estado (en esta entrega):** **En desarrollo.** Las tarjetas muestran la etiqueta de refugio verificado y se proyecta completar la integración con base de datos y políticas RLS en Supabase (Supabase, s. f.-b). *(Completado en la entrega final).*

### HU-05. Interacción dinámica con el catálogo
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como usuario desde mi celular o computador, quiero usar botones rápidos o deslizar las tarjetas (swipe) para indicar fácilmente si un perrito me interesa o si prefiero omitirlo.
- **Criterio de aceptación (CA05S – Navegación interactiva y alertas de estado):** Dado que el usuario interactúa con una tarjeta del catálogo, cuando presione un botón o haga swipe, la aplicación debe registrar la acción, mostrar la siguiente mascota y emitir un aviso visual sobre el estado del catálogo.
- **Estado:** **Cumple.** Se soportan los botones “Omitir” y “Me interesa”, avisos visuales de confirmación y pantalla de finalización de opciones, cumpliendo con la heurística de visibilidad del estado del sistema (Nielsen, 1994).

### HU-06. Validación de solicitudes de adopción
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como solicitante, quiero que el sistema me alerte si he olvidado llenar algún dato importante en mi cuestionario para poder corregirlo antes de enviar mi petición al refugio.
- **Criterio de aceptación (CA06N – Bloqueo de solicitudes incompletas):** Dado que el usuario hace clic en el botón de enviar solicitud, cuando el sistema revise el formulario, la aplicación debe impedir el envío si faltan respuestas o requisitos exigibles, activando el flujo de corrección.
- **Estado (en esta entrega):** **En desarrollo.** Orientado a la prevención de errores desde el diseño (Nielsen, 1994). *(Completado en la entrega final).*

### HU-07. Gestión de reservas concurrentes
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como adoptante interesado en un perro específico, quiero que mi reserva sea exclusiva para asegurar que ninguna otra persona pueda apartar a la misma mascota exactamente al mismo tiempo que yo.
- **Criterio de aceptación (CA07N – Prevención de duplicidad en las reservas):** Dado que dos usuarios intentan apartar a la misma mascota de manera simultánea, cuando las peticiones lleguen al servidor, la aplicación debe procesar exitosamente solo una reserva activa y rechazar la otra, validando la integridad en la base de datos.
- **Estado (en esta entrega):** **En desarrollo.** Depende de la integración y control de concurrencia en PostgreSQL (PostgreSQL Global Development Group, s. f.). *(Completado en la entrega final).*

### HU-08. Agendamiento de visitas al refugio
- **Actor:** Usuario adoptante.
- **Historia de usuario:** Como candidato a adopción, quiero ver un calendario con los horarios reales del refugio para programar mi visita presencial en un momento en el que puedan atenderme sin cruces con otras personas.
- **Criterio de aceptación (CA08N – Confirmación de citas según disponibilidad):** Dado que el usuario selecciona una fecha y hora para su encuentro, cuando confirme la cita, la aplicación debe aprobarla únicamente si está dentro de las franjas habilitadas por el refugio, sin superar los cupos y conservando la hora exacta.
- **Estado (en esta entrega):** **En desarrollo.** Módulo de agendamiento en integración con franjas horarias y base de datos. *(Completado en la entrega final).*

### HU-09. Panel de administración por refugio
- **Actor:** Administrador del refugio.
- **Historia de usuario:** Como miembro de una fundación, quiero tener un espacio privado dentro de la plataforma para subir los datos de mis perros y gestionar mis citas sin que otros refugios puedan acceder a mi información.
- **Criterio de aceptación (CA09N – Aislamiento de datos y gestión privada):** Dado que el administrador del refugio ingresa a su panel de control, cuando intente gestionar la información, la aplicación debe permitirle administrar únicamente sus propias mascotas, documentos y solicitudes, restringiendo el acceso a expedientes ajenos.
- **Estado (en esta entrega):** **En desarrollo.** Planificado con políticas RLS de Supabase (Supabase, s. f.-b). *(Completado en la entrega final).*

### HU-10. Seguridad y entrega del código fuente
- **Actor:** Evaluador del sistema.
- **Historia de usuario:** Como docente que evalúa el proyecto, quiero acceder a un repositorio con las instrucciones de instalación claras para probar el sistema, asegurándome de que no haya datos personales expuestos.
- **Criterio de aceptación (CA10S – Auditoría de instalación y seguridad del repositorio):** Dado que el evaluador descarga el entregable, cuando realice el proceso de instalación, la aplicación debe ejecutarse correctamente siguiendo las instrucciones, evidenciando que el código no contiene documentos personales ni secretos almacenados.
- **Estado:** **Cumple.** El repositorio en GitHub incluye el código, instrucciones para ejecutar con `npm run dev` y exclusión de credenciales (`.env`) en `.gitignore` (GitHub, s. f.).

---

## Video validación criterios de aceptación

En el siguiente video se revisa el prototipo web validando los criterios de aceptación implementados y detallando los módulos en proceso de integración con la base de datos:

https://drive.google.com/file/d/1wazbRUQk0nZ5I24bKO52N7XVnjEVJaJN/view?usp=sharing

---

## Repositorio y despliegue

- **Repositorio en GitHub:** https://github.com/Emlo84/petsible-app
- **Despliegue funcional en Vercel:** https://petsible-app.vercel.app/

---

## Conclusiones

Con este prototipo se evidenció que definir primero las historias de usuario y sus criterios de aceptación facilita delimitar qué construir y cómo verificar su funcionamiento. De los diez criterios planteados, cinco se cumplieron en esta entrega intermedia: registro e inicio de sesión, restricción por edad, formulario de preferencias con filtrado, interacción con el catálogo y entrega del repositorio sin datos sensibles.

Los cinco restantes avanzaron bajo un enfoque incremental (Schwaber y Sutherland, 2020), priorizando la integración completa con PostgreSQL en Supabase, el control de concurrencia en reservas y el aislamiento de datos para el panel de refugios en la entrega final.

---

## Referencias

- Cohn, M. (2004). *User stories applied: For agile software development*. Addison-Wesley.
- Congreso de la República de Colombia. (2012, 17 de octubre). *Ley Estatutaria 1581 de 2012, por la cual se dictan disposiciones generales para la protección de datos personales*. Diario Oficial 48.587.
- GitHub. (s. f.). *Ignorar archivos*. GitHub Docs. Recuperado el 8 de noviembre de 2026, de https://docs.github.com/es/get-started/git-basics/ignoring-files
- Meta Platforms. (s. f.). *Quick start. React*. Recuperado el 8 de noviembre de 2026, de https://react.dev/learn
- Microsoft. (s. f.). *TypeScript documentation*. Recuperado el 8 de noviembre de 2026, de https://www.typescriptlang.org/docs/
- Nielsen, J. (1994, 24 de abril). *10 usability heuristics for user interface design*. Nielsen Norman Group. Recuperado el 8 de noviembre de 2026, de https://www.nngroup.com/articles/ten-usability-heuristics/
- North, D. (2006, 20 de septiembre). *Introducing BDD*. Dan North & Associates. https://dannorth.net/blog/introducing-bdd/
- OWASP Foundation. (s. f.). *Password storage cheat sheet*. OWASP Cheat Sheet Series. Recuperado el 8 de noviembre de 2026, de https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- PostgreSQL Global Development Group. (s. f.). *Concurrency control*. PostgreSQL Documentation. Recuperado el 8 de noviembre de 2026, de https://www.postgresql.org/docs/current/mvcc.html
- Schwaber, K. y Sutherland, J. (2020). *La guía de Scrum*. https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Spanish-European.pdf
- Sommerville, I. (2011). *Ingeniería de software* (9.ª ed.). Pearson Educación.
- Supabase. (s. f.-a). *Supabase docs*. Recuperado el 8 de noviembre de 2026, de https://supabase.com/docs
- Supabase. (s. f.-b). *Row level security*. Supabase Docs. Recuperado el 8 de noviembre de 2026, de https://supabase.com/docs/guides/database/postgres/row-level-security

