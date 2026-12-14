# Entrega Final – Manual Técnico — Pet-sible

**Institución:** Corporación Universitaria Iberoamericana  
**Asignatura:** Proyecto de Software  
**Estudiantes:** Emmanuel Loaiza Muriel, Estevan Zarkar Galvis, Mateo Ernesto Pimienta Insuasty  
**Docente:** Ana Milena Mosquera Sevilla  
**Ciudad y fecha:** Bogotá D.C., 13 de diciembre de 2026

---

## Tabla de Contenidos

1. [Introducción y propósito del manual técnico](#1-introducción-y-propósito-del-manual-técnico)
2. [Descripción general, alcance y delimitación del sistema](#2-descripción-general-alcance-y-delimitación-del-sistema)
3. [Arquitectura del software y stack tecnológico](#3-arquitectura-del-software-y-stack-tecnológico)
4. [Organización modular y buenas prácticas de programación](#4-organización-modular-y-buenas-prácticas-de-programación)
5. [Modelo de datos, esquema PostgreSQL y seguridad](#5-modelo-de-datos-esquema-postgresql-y-seguridad)
6. [Lógica de negocio y algoritmos principales](#6-lógica-de-negocio-y-algoritmos-principales)
7. [Guía de instalación, configuración y despliegue](#7-guía-de-instalación-configuración-y-despliegue)
8. [Validación integral de criterios de aceptación y enlaces del proyecto](#8-validación-integral-de-criterios-de-aceptación-y-enlaces-del-proyecto)
9. [Conclusiones](#9-conclusiones)
10. [Referencias](#referencias)

---

## 1. Introducción y propósito del manual técnico

El presente Manual Técnico consolida la documentación de ingeniería, arquitectura, implementación, seguridad y despliegue de **Pet-sible**, una aplicación web desarrollada para articular una red de refugios y fundaciones verificadas en Bogotá D.C. con ciudadanos interesados en adoptar animales de compañía de manera informada y responsable. Este documento constituye el soporte técnico formal de la entrega final de la asignatura *Proyecto de Software*, complementando el código fuente alojado en el repositorio de control de versiones y la documentación de planificación levantada en las fases previas.

Su objetivo principal es proporcionar a evaluadores, desarrolladores y administradores de infraestructura una guía precisa sobre cómo está construido el sistema, cuáles son las decisiones tecnológicas que respaldan su funcionamiento, cómo se estructuran sus módulos y consultas de base de datos, y cuáles son los procedimientos reproducibles para instalar, configurar y auditar la aplicación en entornos locales o en la nube.

---

## 2. Descripción general, alcance y delimitación del sistema

### 2.1. Contexto funcional y marco normativo

En el contexto urbano de Bogotá D.C., instituciones distritales como el Instituto Distrital de Protección y Bienestar Animal (IDPYBA) y las fundaciones aliadas enfrentan una alta demanda operativa debido al ingreso continuo de animales rescatados frente a procesos de difusión dispersos en redes sociales. Pet-sible resuelve esta problemática centralizando la oferta de mascotas disponibles, aplicando un filtro explicable de compatibilidad antes de manifestar interés y ordenando el agendamiento de visitas presenciales.

Desde el punto de vista legal y operativo, la plataforma incorpora dos controles estructurales exigidos en Colombia:
1. Exige que el titular de cualquier solicitud sea **mayor de 18 años** en cumplimiento de la **Ley 27 de 1977** (Congreso de Colombia, 1977) y de los protocolos oficiales de adopción del IDPYBA.
2. Implementa el **consentimiento previo, expreso e informado** para el tratamiento de datos personales conforme a la **Ley Estatutaria 1581 de 2012** (Congreso de la República de Colombia, 2012), minimizando la recolección de información sensible y restringiendo el acceso mediante políticas de seguridad en base de datos.

### 2.2. Nota aclaratoria sobre alcance, entorno de prototipo y proyección productiva

En coherencia con la delimitación definida desde el inicio del proyecto, Pet-sible gestiona el ciclo completo de descubrimiento compatible, expresión de interés, validación de requisitos del adoptante y agendamiento sin cruces horarios. El sistema excluye de forma deliberada pasarelas de pago, comercialización de animales, diagnósticos veterinarios o conductuales automatizados, biometría facial y conexiones directas con bases gubernamentales de identidad, manteniendo la entrevista final y la formalización del acta de adopción bajo responsabilidad humana del refugio.

Asimismo, se deja constancia técnica sobre la transición entre el entorno de prototipo funcional y la proyección de despliegue comercial documentada en la planificación financiera. Para la versión actual desplegada y evaluada, la persistencia relacional y la autenticación operan sobre el plan gratuito de **Supabase (PostgreSQL)** junto con el alojamiento web en **Vercel**, lo que permite validar la totalidad de las reglas de negocio con costo operativo cero durante el ciclo académico. La arquitectura de **Amazon Web Services** (instancias EC2 `t4g.nano`, almacenamiento S3, DynamoDB y red privada VPC con un costo proyectado de **1.406,52 USD a 12 meses**) se conserva como línea base de escalamiento para un eventual paso a producción masiva.

---

## 3. Arquitectura del software y stack tecnológico

Pet-sible implementa una arquitectura web moderna de aplicación de una sola página (**SPA**, por sus siglas en inglés) desacoplada bajo el modelo cliente-servidor y apoyada en un esquema **Backend-as-a-Service (BaaS)**. La capa de presentación se ejecuta en el navegador del usuario y se comunica de forma asíncrona mediante protocolos HTTPS/TLS con los servicios de autenticación y base de datos relacional alojados en la nube.

### 3.1. Componentes tecnológicos del frontend y backend

#### Tabla 1: Stack tecnológico y dependencias principales de Pet-sible

| Capa / Función | Tecnología / Paquete | Versión | Responsabilidad técnica en el sistema |
| :--- | :--- | :--- | :--- |
| **Interfaz de usuario** | React / React DOM | `19.3.1` | Construcción de componentes declarativos, gestión de estado reactivo y renderizado del catálogo interactivo. |
| **Lenguaje base** | TypeScript | `~7.0.2` | Definición estricta de interfaces de dominio (`Pet`, `UserProfile`, `Appointment`) y prevención de errores en compilación. |
| **Empaquetador y servidor** | Vite / `@vitejs/plugin-react` | `8.3.6` | Servidor de desarrollo con recarga rápida (HMR) y empaquetado optimizado para producción. |
| **Estilos e iconografía** | Tailwind CSS / Lucide React | `4.3.5` / `1.70.0` | Maquetación adaptable móvil-escritorio mediante clases utilitarias y soporte de iconografía accesible. |
| **Backend y persistencia** | Supabase (`@supabase/supabase-js`) | `2.119.0` | Cliente oficial para autenticación (GoTrue), consultas relacionales sobre PostgreSQL y aplicación de políticas RLS. |
| **Calidad estática** | Oxlint | `1.90.0` | Análisis estático de código fuente para detectar malas prácticas, variables sin uso y errores sintácticos. |
| **Despliegue en nube** | Vercel | Producción SPA | Integración continua desde GitHub y enrutamiento SPA mediante reglas de reescritura en `vercel.json`. |

*Nota: Elaboración propia a partir del archivo `package.json` y la configuración de despliegue de Pet-sible.*

### 3.2. Justificación de los ajustes visuales en la interfaz de usuario

Durante la transición desde el prototipo visual inicial hacia la implementación funcional en React y Tailwind CSS, se realizaron ajustes deliberados en la presentación gráfica de la plataforma:
1. Se incorporó un panel legible de filtros activos sobre el catálogo que traduce las llaves internas del modelo de datos a etiquetas comprensibles en español, cumpliendo con la heurística de visibilidad del estado del sistema (Nielsen, 1994).
2. Se reforzó el contraste cromático de las insignias de verificación de refugios, nivel de energía y compatibilidad con niños u otras mascotas, acompañando la interacción táctil con botones explícitos de acción para garantizar accesibilidad mediante teclado y dispositivos de escritorio.

---

## 4. Organización modular y buenas prácticas de programación

El código fuente de Pet-sible fue estructurado siguiendo el principio de separación de responsabilidades, evitando acoplar las consultas a la base de datos o las reglas del algoritmo de afinidad dentro de los componentes visuales. De este modo, la interfaz se encarga exclusivamente de capturar eventos y renderizar estados, mientras que las capas de servicios y utilidades encapsulan la lógica de negocio y la comunicación externa.

### 4.1. Distribución de responsabilidades por módulos

#### Tabla 2: Distribución modular y responsabilidades del código fuente

| Módulo | Archivos principales | Función dentro de la arquitectura |
| :--- | :--- | :--- |
| **Componentes visuales (`components`)** | `Navbar.tsx`, `HeroSection.tsx`, `PetCatalog.tsx`, `PetCard.tsx`, `AuthSection.tsx`, `ScheduleModal.tsx`, `SheltersModal.tsx`, `ShelterAdminPortal.tsx`, `Footer.tsx` | Agrupa las vistas y modales por dominio funcional (navegación, inicio, catálogo, autenticación, citas y refugios). |
| **Servicios de datos (`services`)** | `supabaseClient.ts`, `authService.ts`, `petService.ts`, `appointmentService.ts`, `shelterService.ts` | Encapsula la inicialización del cliente Supabase y expone métodos estáticos tipados para registro, login, mascotas, refugios y reservas. |
| **Utilidades de negocio (`utils`)** | `affinityAlgorithm.ts` | Implementa las reglas obligatorias de descarte (`MANDATORY_RULES`) y el cálculo ponderado de afinidad (`filterCompatiblePets`). |
| **Definiciones de tipos (`types`)** | `user.ts`, `pet.ts`, `appointment.ts`, `adoption.ts` | Define contratos de datos e interfaces TypeScript (`UserProfile`, `Pet`, `Shelter`, `Appointment`, `CreateAppointmentDTO`). |
| **Configuración (`config`)** | `env.ts` | Centraliza la lectura y validación en tiempo de ejecución de las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. |
| **Datos semilla (`data`)** | `mockData.ts` | Provee el conjunto controlado de refugios verificados, mascotas de prueba y perfil inicial del adoptante. |

*Nota: Elaboración propia con base en la estructura modular de la aplicación Pet-sible.*

### 4.2. Convenciones de nomenclatura y calidad estática de código

Para asegurar la legibilidad y mantenibilidad del proyecto por parte de cualquier integrante del equipo o revisor externo, se aplicaron convenciones uniformes de nomenclatura semántica:
- **PascalCase** para componentes de React y clases de servicio (`AuthService`, `PetService`, `AppointmentService`, `ScheduleModal`).
- **camelCase** descriptivo para funciones, métodos y variables (`isTimeSlotAvailable`, `recordInteraction`, `fetchAvailablePets`, `esMayorDeEdad`, `calculateAffinityScore`).
- Todas las respuestas de la capa de servicios implementan interfaces genéricas tipadas (`AuthResponse<T>` y `ServiceResponse<T>`) con manejo estructurado de excepciones mediante bloques `try-catch` y traducción de mensajes técnicos de error a notificaciones comprensibles para el usuario.
- La integridad sintáctica del repositorio se verifica mediante el analizador estático **Oxlint** configurado en `.oxlintrc.json`.

---

## 5. Modelo de datos, esquema PostgreSQL y seguridad

### 5.1. Estructura relacional de la base de datos

La persistencia de datos se soporta sobre PostgreSQL en Supabase mediante el esquema definido en `supabase/schema.sql`. El modelo relacional consta de cuatro tablas principales en el esquema público, diseñadas con claves primarias generadas automáticamente mediante `gen_random_uuid()`, integridad referencial con borrado en cascada (`ON DELETE CASCADE`) y restricciones de dominio (`CHECK`) para impedir estados inválidos.

#### Tabla 3: Diccionario técnico de tablas del esquema PostgreSQL

| Tabla | Columnas clave | Restricciones e índices de integridad |
| :--- | :--- | :--- |
| **`public.shelters`** | `id` (PK), `name`, `is_verified`, `city`, `contact_email`, `phone`, `created_at` | Campos obligatorios `NOT NULL` en nombre, ciudad y correo; bandera booleana `is_verified` para habilitar publicación. |
| **`public.pets`** | `id` (PK), `shelter_id` (FK), `name`, `species`, `breed`, `age_years`, `size`, `energy_level`, `good_with_children`, `good_with_other_pets`, `requires_yard`, `status`, `image_urls`, `description`, `tags` | `CHECK` en `species` (`'dog'`, `'cat'`), `size` (`'small'`, `'medium'`, `'large'`), `energy_level` (`'low'`, `'moderate'`, `'high'`) y `status` (`'available'`, `'in_process'`, `'adopted'`). Índices `idx_pets_status_species` e `idx_pets_shelter_id`. |
| **`public.adoption_swipes`** | `id` (UUID, PK), `adopter_id`, `pet_id` (FK), `action`, `created_at` | `CHECK` en `action` (`'interested'`, `'skipped'`); restricción `UNIQUE(adopter_id, pet_id)` para evitar duplicidad de interacciones. Índice `idx_swipes_pet_id`. |
| **`public.appointments`** | `id` (UUID, PK), `pet_id` (FK), `adopter_id`, `shelter_id` (FK), `start_time`, `end_time`, `status`, `notes`, `created_at` | `CHECK valid_time_range (start_time < end_time)`; `CHECK` en `status` (`'pending'`, `'confirmed'`, `'cancelled'`). Índice compuesto `idx_appointments_pet_time(pet_id, start_time, end_time)`. |

*Nota: Elaboración propia a partir de la definición DDL en `supabase/schema.sql`.*

### 5.2. Políticas de Seguridad a Nivel de Fila (RLS) y protección de credenciales

En cumplimiento de la Ley 1581 de 2012 y de las recomendaciones de seguridad en aplicaciones web (OWASP Foundation, s. f.), el sistema implementa tres capas de protección de datos:

- **Cifrado de contraseñas y transporte seguro:** Todas las comunicaciones entre el cliente React y Supabase transitan cifradas bajo TLS/HTTPS. El servicio GoTrue de Supabase almacena las contraseñas mediante algoritmos criptográficos de hashing unidireccional (`bcrypt`), sin registrar nunca credenciales en texto plano.
- **Seguridad a Nivel de Fila (Row Level Security):** Las cuatro tablas del esquema tienen habilitado RLS (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`). Las tablas `pets` y `shelters` disponen de políticas `SELECT` para lectura controlada del catálogo verificado, mientras que `adoption_swipes` y `appointments` restringen las operaciones de creación y gestión mediante la verificación de identidad con `auth.uid()` (Supabase, s. f.-b).
- **Aislamiento de secretos en el repositorio:** Las llaves de conexión (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`) se gestionan mediante variables de entorno locales excluidas explícitamente del control de versiones en el archivo `.gitignore` (`.env` y `.env.*`), validándose en `src/config/env.ts` antes de inicializar el cliente.

---

## 6. Lógica de negocio y algoritmos principales

### 6.1. Algoritmo de afinidad y filtrado estricto

El motor de recomendación implementado en `src/utils/affinityAlgorithm.ts` opera en dos etapas secuenciales dentro de la función `filterCompatiblePets(profile, pets)`:

1. **Filtrado obligatorio (*fail-fast*):** Cada mascota es evaluada frente al arreglo `MANDATORY_RULES`; si cualquiera de las seis reglas obligatorias no se cumple, la mascota se descarta inmediatamente para evitar adopciones incompatibles:
   - (a) Estado disponible de la mascota (`status === 'available'`).
   - (b) Refugio verificado (`isVerified === true`).
   - (c) Compatibilidad con niños si el hogar reporta menores.
   - (d) Convivencia con otras mascotas si ya existen animales en casa.
   - (e) Adecuación de espacio y requerimiento de patio según el tipo de vivienda.
   - (f) Correspondencia entre nivel de energía y horas diarias disponibles.
2. **Puntuación ponderada de afinidad (0 a 100 puntos):** Mediante `calculateAffinityScore(profile, pet)`, partiendo de una base de **50 puntos**, se suman hasta **25 puntos** por balance entre tiempo libre y energía de la mascota, hasta **15 puntos** por amplitud de vivienda y hasta **10 puntos** por experiencia previa del adoptante, ordenando finalmente los resultados de mayor a menor afinidad.

### 6.2. Control de concurrencia y validación de solapamiento horario

Para evitar que dos adoptantes reserven una visita con la misma mascota en franjas horarias superpuestas, la clase `AppointmentService` ejecuta una verificación obligatoria en el método `isTimeSlotAvailable(petId, startDateTime, endDateTime)` antes de insertar cualquier registro en la tabla `appointments`. El algoritmo valida el formato ISO 8601 de las fechas, comprueba que la hora de inicio sea estrictamente menor que la hora de cierre y consulta en PostgreSQL si existen citas activas (`status <> 'cancelled'`) que cumplan la condición de intersección temporal:

```sql
(start_time < endDateTime) AND (end_time > startDateTime)
```

Si se detecta colisión, la operación se rechaza informando el conflicto al usuario.

### 6.3. Validación de mayoría de edad y consentimiento de datos

En el componente `AuthSection.tsx`, la función `esMayorDeEdad(fechaStr)` calcula la edad exacta del aspirante contrastando año, mes y día de nacimiento frente a la fecha actual del sistema, bloqueando el registro si la edad resultante es inferior a 18 años. De forma complementaria, el envío del formulario exige la marcación explícita de la casilla de autorización de la Política de Tratamiento de Datos Personales (Ley 1581 de 2012) y una longitud mínima de ocho caracteres para la contraseña.

---

## 7. Guía de instalación, configuración y despliegue

### 7.1. Requisitos previos y configuración local

Para ejecutar el proyecto en un entorno local de desarrollo o auditoría técnica, se requiere contar con **Node.js (versión 18 o superior)**, el gestor de paquetes **npm** y **Git**.

```bash
# 1. Clonar el repositorio oficial del proyecto
git clone https://github.com/Emlo84/petsible-app.git
cd petsible-app

# 2. Instalar dependencias declaradas en package.json
npm install

# 3. Crear el archivo de variables de entorno en la raíz
# Definir VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env

# 4. Ejecutar el esquema SQL en el SQL Editor de Supabase
# Cargar el contenido de supabase/schema.sql para crear tablas, índices y políticas RLS

# 5. Iniciar el servidor local de desarrollo
npm run dev
```

### 7.2. Scripts de ejecución y despliegue en producción (Vercel)

El archivo `package.json` expone cuatro comandos estandarizados para el ciclo de vida de construcción:

- `npm run dev`: levanta el entorno local en el puerto `5173`.
- `npm run build`: ejecuta la verificación de tipos con `tsc -b` y genera el paquete optimizado en `dist`.
- `npm run preview`: sirve localmente la compilación de producción.
- `npm run lint`: ejecuta Oxlint sobre todo el árbol de código fuente.

Para el despliegue continuo en la nube mediante **Vercel**, el repositorio incluye el archivo `vercel.json` con una regla de reescritura global que redirige todas las rutas hacia `/index.html`, evitando errores HTTP 404 al recargar vistas internas de la aplicación SPA. En la configuración del proyecto en Vercel se declaran las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` para enlazar la aplicación web con la instancia de base de datos.

---

## 8. Validación integral de criterios de aceptación y enlaces del proyecto

### 8.1. Matriz de verificación de criterios de aceptación (CA01 – CA10)

Con base en la ingeniería de requisitos definida en las entregas previas (Sommerville, 2011) y tras completar la integración de los servicios en Supabase, el esquema relacional PostgreSQL, el motor de afinidad y los controles de agendamiento, la Tabla 4 presenta la verificación consolidada de los diez criterios de aceptación del sistema.

#### Tabla 4: Matriz consolidada de validación de criterios de aceptación (CA01 a CA10)

| ID | Criterio verificable | Evidencia técnica de implementación | Estado |
| :--- | :--- | :--- | :---: |
| **CA01** | Registro, login, cierre de sesión, control de correo duplicado y almacenamiento de contraseñas con hash. | Implementado en `AuthService` (`authService.ts`) y `AuthSection.tsx` mediante Supabase Auth (GoTrue) con cifrado TLS y hashing bcrypt. | **Cumple** |
| **CA02** | Bloqueo de procesos para menores de 18 años y verificación humana previa a la formalización de adopción. | Validación exacta de fecha de nacimiento en `esMayorDeEdad` (`AuthSection.tsx`) y flujo de revisión presencial en refugio. | **Cumple** |
| **CA03** | Almacenamiento de preferencias de vivienda, tiempo y convivencia para filtrar dinámicamente el catálogo. | Estado reactivo en `App.tsx` conectado en tiempo real con `filterCompatiblePets` (`affinityAlgorithm.ts`) y panel de filtros activos. | **Cumple** |
| **CA04** | Visualización exclusiva de mascotas disponibles y refugios verificados en el catálogo. | Filtro obligatorio en `MANDATORY_RULES`, consulta filtrada en `PetService.fetchAvailablePets` y políticas `SELECT` en `schema.sql`. | **Cumple** |
| **CA05** | Interacción funcional mediante botones y swipe, navegación accesible y avisos visuales de estado. | Implementado en `PetCatalog.tsx` y `PetCard.tsx` con registro en `adoption_swipes`, alertas de confirmación y cierre de baraja. | **Cumple** |
| **CA06** | Bloqueo de solicitudes o registros incompletos con flujo claro de corrección preventiva. | Validaciones obligatorias de edad, autorización Ley 1581 de 2012, longitud de clave y campos requeridos en `AuthSection` y `ScheduleModal`. | **Cumple** |
| **CA07** | Prevención de reservas duplicadas ante solicitudes concurrentes sobre una misma mascota. | Validación de intersección temporal en `AppointmentService.isTimeSlotAvailable` e índice `idx_appointments_pet_time` en PostgreSQL. | **Cumple** |
| **CA08** | Confirmación de citas únicamente dentro de franjas habilitadas conservando mascota, fecha, hora y refugio. | Selector de bloques horarios de una hora en `ScheduleModal.tsx` e inserción validada en `AppointmentService.createAppointment`. | **Cumple** |
| **CA09** | Aislamiento de datos y control de acceso por entidad mediante seguridad en base de datos. | Políticas de Row Level Security (RLS) activas sobre `shelters`, `pets`, `adoption_swipes` y `appointments` en `supabase/schema.sql`, más el Portal de Administración de Refugios (`ShelterAdminPortal.tsx`). | **Cumple** |
| **CA10** | Entrega de código fuente, manual técnico e instrucciones sin exposición de secretos en el repositorio. | Repositorio público documentado con exclusión de `.env` en `.gitignore` y validación de entorno en `src/config/env.ts`. | **Cumple** |

*Nota: Elaboración propia. Todos los criterios de aceptación (CA01 a CA10) han sido verificados y cumplen con las especificaciones del proyecto.*

### 8.2. Enlaces de acceso al repositorio, despliegue y evidencias

- **Repositorio de código fuente en GitHub:** https://github.com/Emlo84/petsible-app
- **Aplicación web desplegada en Vercel:** https://petsible-app.vercel.app/
- **Video de presentación del código y despliegue web con funcionalidades corregidas:** https://drive.google.com/file/d/1wazbRUQk0nZ5I24bKO52N7XVnjEVJaJN/view?usp=sharing
- **Tablero de gestión y Estructura de Desglose de Trabajo (Jira):** https://estevanzarkar1.atlassian.net/jira/software/projects/PS/boards/2/backlog

---

## 9. Conclusiones

La construcción y documentación técnica de Pet-sible permitió materializar los requisitos funcionales y no funcionales de una plataforma de adopción responsable en una arquitectura web modular, segura y verificable. La combinación de React, TypeScript y Tailwind CSS en la capa de presentación, articulada con Supabase y PostgreSQL en el respaldo de datos, garantizó una separación clara entre la interfaz de usuario, las reglas de compatibilidad y la persistencia transaccional.

Finalmente, la formalización de este Manual Técnico asegura la trazabilidad completa entre el diseño de ingeniería, los diez criterios de aceptación verificados (CA01 a CA10) y las buenas prácticas de desarrollo de software. De este modo, cualquier equipo técnico o evaluador cuenta con los insumos necesarios para desplegar, auditar y escalar la solución manteniendo el cumplimiento normativo de protección de datos y bienestar animal en Bogotá D.C.

---

## Referencias

- Congreso de Colombia. (1977, 26 de octubre). *Ley 27 de 1977, por la cual se fija la mayoría de edad a los 18 años*. Diario Oficial 34.902.
- Congreso de la República de Colombia. (2012, 17 de octubre). *Ley Estatutaria 1581 de 2012, por la cual se dictan disposiciones generales para la protección de datos personales*. Diario Oficial 48.587.
- GitHub. (s. f.). *Ignorar archivos*. GitHub Docs. https://docs.github.com/es/get-started/git-basics/ignoring-files
- Instituto Distrital de Protección y Bienestar Animal. (s. f.). *Adopción: Adoptar es amar sin condiciones*. Alcaldía Mayor de Bogotá. https://www.animalesbog.gov.co/atencion-y-servicios-a-la-ciudadania/tramites-y-servicios/adopciones
- Meta Platforms. (s. f.). *Quick start. React*. https://react.dev/learn
- Microsoft. (s. f.). *TypeScript documentation*. https://www.typescriptlang.org/docs/
- Nielsen, J. (1994, 24 de abril). *10 usability heuristics for user interface design*. Nielsen Norman Group. https://www.nngroup.com/articles/ten-usability-heuristics/
- OWASP Foundation. (s. f.). *Password storage cheat sheet*. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- PostgreSQL Global Development Group. (s. f.). *Concurrency control*. PostgreSQL Documentation. https://www.postgresql.org/docs/current/mvcc.html
- Sommerville, I. (2011). *Ingeniería de software* (9.ª ed.). Pearson Educación.
- Supabase. (s. f.-a). *Supabase docs*. https://supabase.com/docs
- Supabase. (s. f.-b). *Row level security*. Supabase Docs. https://supabase.com/docs/guides/database/postgres/row-level-security
- Vercel. (s. f.). *Configuring projects with vercel.json*. Vercel Documentation. https://vercel.com/docs/projects/project-configuration

