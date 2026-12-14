# Planificación, Alcance, Riesgos y Presupuesto — Pet-sible

**Institución:** Corporación Universitaria Iberoamericana  
**Entrega:** Actividad IV  
**Asignatura:** Calidad de Software  
**Estudiantes:** Emmanuel Loaiza Muriel, Estevan Zarkar Galvis, Mateo Ernesto Pimienta Insuasty  
**Docente:** Ana Milena Mosquera Sevilla  
**Ciudad y fecha:** Bogotá, 3 de octubre de 2026

---

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [Descripción del problema](#descripción-del-problema)
3. [Alcance y restricciones del proyecto](#alcance-y-restricciones-del-proyecto)
4. [Cronograma](#cronograma)
5. [Estructura de Desglose de Trabajo (EDT)](#estructura-de-desglose-de-trabajo-edt)
6. [Criterios de aceptación](#criterios-de-aceptación)
7. [Protección de datos y seguridad](#protección-de-datos-y-seguridad)
8. [Objetivos](#objetivos)
9. [Justificación](#justificación)
10. [Matriz de riesgos](#matriz-de-riesgos)
11. [Presupuesto](#presupuesto)
12. [Referencias](#referencias)

---

## Introducción

*Pet-sible* es una propuesta de aplicación web que reúne una red de refugios y fundaciones verificadas en Bogotá para acercar a las personas interesadas en adoptar a perros compatibles con su hogar y su estilo de vida. La idea utiliza tarjetas interactivas con desplazamiento táctil, similares a las de aplicaciones de afinidad, pero adapta esta experiencia a un proceso de adopción responsable. Es importante mencionar que a pesar de la gestión de conectar posibles adoptantes con una oferta de mascotas centralizada, no se deja de lado la revisión documental, la entrevista ni la decisión del refugio.

La solución del sitio web planea integrar el registro del adoptante, brindarle un catálogo filtrado de mascotas dadas una serie de preguntas preliminares, la recepción de documentos y la programación de encuentros. El propósito principal es mejorar la calidad de la información y ordenar la comunicación entre quienes buscan un compañero animal y quienes lo tienen bajo su cuidado.

El Instituto Distrital de Protección y Bienestar Animal (IDPYBA) cuenta con un programa de adopciones que recibe animales después de su recuperación física y emocional. Entre algunos de sus requisitos se encuentran: tener la mayoría de edad, documento de identidad (para probar el estado de residencia), un recibo de servicio público (para validar la dirección) y una cita en el refugio. La validación de estos antecedentes ayuda a orientar el diseño del sitio web y sus funcionalidades.

La propuesta invita a reflexionar sobre dos asuntos: una interfaz entretenida no debe fomentar decisiones impulsivas, y un puntaje o afinidad con la mascota no garantiza una convivencia exitosa. Para esto, el sitio explicará sus recomendaciones, protegerá la información personal y mantendrá la evaluación final en manos del refugio.

---

## Descripción del problema

En Colombia, se estima que existen más de un millón de perros y gatos en condición de calle o abandono. En las principales ciudades del país, principalmente Bogotá, siendo uno de los centros urbanos con mayor concentración de animales rescatados y en espera de un hogar. Instituciones oficiales como el Instituto Distrital de Protección y Bienestar Animal (IDPYBA) y las fundaciones aliadas **operan frecuentemente al límite de su capacidad, debido al ingreso constante de animales recuperados de maltrato, desnutrición o abandono en vía pública**. Esto, sumado a la alta rotación y el flujo de nuevos rescates, supera la velocidad de adopción.

Una de las principales barreras identificadas en la gestión institucional y de fundaciones independientes es que la difusión se realiza de manera aislada, es decir, en redes sociales, publicaciones que se actualizan con baja frecuencia, catálogos físicos o chats. Esto tiende a generar poca fricción en el proceso, información desactualizada sobre la disponibilidad real de cada animal y una baja tasa de conversión efectiva en adopciones frente al volumen de solicitudes recibidas.

En general, se observa poca orientación y falta de centralización de los procesos, al igual que la carencia de filtros automatizados de compatibilidad, lo que termina provocando que los refugios o instituciones inviertan una cantidad excesiva de tiempo administrativo filtrando solicitudes no viables, mientras que los adoptantes experimentan frustración por la demora o la falta de trazabilidad en el estado de sus trámites.

A raíz de lo anterior nos hacemos la siguiente pregunta orientadora:

> ¿Cómo desarrollar una aplicación web para refugios verificados de Bogotá, que organice la información de las mascotas, recomiende opciones compatibles con el adoptante y permita gestionar solicitudes y visitas de forma clara, segura y trazable?

---

## Alcance y restricciones del proyecto

La primera versión será una aplicación web adaptable para adoptar mascotas en la ciudad de Bogotá. Se incluirán funciones como autenticación, recuperación de acceso, persistencia de la información, perfil del adoptante, catálogo de mascotas interactivo, recomendaciones según el formulario de preguntas, documentos privados, panel de refugios, estados de solicitud y agenda.

Se excluyen funcionalidades de pagos, compra o venta de animales, atención veterinaria, diagnóstico de conducta, reconocimiento facial, consulta de bases oficiales de identidad, firma electrónica del contrato de adopción, integración institucional automática y recomendaciones mediante modelos de aprendizaje automático. La aprobación y formalización de la adopción serán responsabilidad del refugio a cargo de la mascota; el sistema solo registrará su decisión.

### Restricciones

Solo se publicarán mascotas o perfiles de refugios verificados. Se iniciará la aplicación con un conjunto controlado de datos ficticios o autorizados. Como meta de dimensionamiento se plantea cuatro refugios, 40 perfiles de mascotas y 5 usuarios de prueba. La plataforma exigirá que el titular de la solicitud sea mayor de edad. La Ley 27 de 1977 fija la mayoría de edad en 18 años (Congreso de Colombia, 1977), y el IDPYBA la exige en su proceso de adopción, por lo que el sitio web se adopta al marco institucional.

### Catálogo y algoritmo de afinidad

Cada tarjeta mostrará fotografías recientes, nombre, edad aproximada, tamaño, energía, localidad del refugio, necesidades conocidas y compatibilidad evaluada con niños y otros animales. El refugio indicará fecha de actualización, fuente de la valoración, vacunación, esterilización y necesidades médicas. Un dato desconocido se mostrará como “Por evaluar”; no se convertirá automáticamente en una compatibilidad favorable.

El catálogo aplicará primero restricciones obligatorias individualizadas: perro disponible, refugio verificado, ubicación en Bogotá, ausencia de incompatibilidades conocidas con la convivencia y posibilidad de cubrir sus necesidades de tiempo, vivienda y cuidados. No se excluirá a todos los perros grandes de apartamentos ni se asumirá que trabajar desde casa garantiza buen cuidado. Una incompatibilidad económica se asociará a necesidades concretas y a la ausencia de un plan viable tras revisión, no a un umbral general de salario.

Un gesto a la derecha o el botón “Me interesa” guardará el perro; el gesto a la izquierda permitirá omitirlo. Existirán botones y navegación por teclado para no depender del gesto táctil. Si no hay opciones se mostrará: *“Por ahora no hay perros disponibles compatibles con tu perfil. Revisa tu información y mantente pendiente de próximas adopciones”*. El sistema no relajará restricciones de seguridad para llenar el catálogo.

### Match con la mascota

El match inicial será una coincidencia de perfil y una expresión de interés, no una aprobación. El usuario responderá preguntas sobre frecuencia de paseos, alimentación indicada, presupuesto veterinario, ausencias, adaptación, distribución del cuidado y aceptación del seguimiento del refugio. Podrá explicar dudas y aportar un plan de apoyo. Las respuestas insuficientes quedarán pendientes de revisión o ajuste; no se ocultarán como un rechazo definitivo sin explicación.

### Agenda y disponibilidad

La pantalla de encuentro mostrará fotografía y nombre del perro, nombre y dirección del refugio, fecha, hora, instrucciones y estado de la cita. Los horarios procederán de la configuración de cada organización, incluidos fines de semana si esta los habilita. Se usará la zona horaria `America/Bogota` y no se ofrecerán franjas fuera de disponibilidad.

---

## Cronograma

El cronograma se realizó dentro de la plataforma **Jira**, especificando cada una de las fases y delegando tareas a cada uno de los miembros del equipo de modo que se pueda tener un mejor seguimiento de la realización de las actividades.

**Enlace para visualizar el cronograma y EDT en Jira:**  
https://estevanzarkar1.atlassian.net/jira/software/projects/PS/boards/2/backlog?atlOrigin=eyJpIjoiZmI3NjI0NjJjODlmNDI0MWJkNDI4ZTg0NGIyYjVhMDMiLCJwIjoiaiJ9

### Fases registradas en Jira

- **Fase 1 – Análisis y Planeación:** Levantamiento de requisitos con refugios y adoptantes, validación de flujo de procesos, HITO: Requisitos aprobados.
- **Fase 2 – Módulo de Usuarios:** Construcción del registro e inicio de sesión, creación del perfil del adoptante y formulario de vivienda/preferencias.
- **Fase 3 – Catálogo y Match:** Implementación del catálogo de tarjetas (Swipe), aplicación de reglas y match de afinidad, HITO: Prototipo base de catálogo aprobado.
- **Fase 4 – Gestión de Adopciones:** Panel de refugios (cargue de documentos y solicitudes), revisión documental y generación de ficha PDF, sistema de agendamiento sin reservas duplicadas.
- **Fase 5 – Pruebas y Cierre:** Ejecución de pruebas funcionales, concurrencia y accesibilidad, salida a repositorio (código, documentación y evidencias), HITO: Aplicación entregada.

---

## Estructura de Desglose de Trabajo (EDT)

Esta herramienta organiza y define el alcance total del proyecto mediante una descomposición jerárquica estructurada en paquetes de trabajo manejables. El desarrollo de la plataforma web se divide en cinco fases principales:

```text
1. Desarrollo de la Plataforma Pet-sible
├── 1.1 Gestión del Proyecto
│   ├── Acta de inicio
│   ├── Plan de proyecto
│   ├── Seguimiento de progreso
│   └── Cierre del proyecto
├── 1.2 Análisis y Definición
│   ├── Identificación de partes interesadas
│   ├── Requisitos funcionales
│   ├── Requisitos no funcionales
│   ├── Casos de uso
│   └── Modelo de datos
├── 1.3 Diseño y Arquitectura
│   ├── Arquitectura de software
│   ├── Diseño de interfaz de usuario (IU)
│   ├── Diseño de base de datos
│   ├── Diagramas de flujo
│   ├── Diagramas de clase
│   └── Diseño de seguridad
├── 1.4 Desarrollo y Construcción
│   ├── Front-end
│   ├── Back-end
│   ├── Integraciones
│   ├── Codificación de módulos
│   └── Control de versiones
└── 1.5 Pruebas e Implementación
    ├── Pruebas de aceptación
    ├── Corrección de errores
    ├── Despliegue de producción
    ├── Capacitación y manuales
    └── Lanzamiento final
```

---

## Criterios de aceptación

Los siguientes criterios definen resultados comprobables. Las metas de desempeño y seguridad son compromisos propuestos para el prototipo funcional:

| ID | Criterio verificable | Evidencia de aceptación |
| :--- | :--- | :--- |
| **CA01** | El sitio web debe permitir hacer un registro, login, cierre de sesión. Correo duplicado y credenciales inválidas se controlan. | Pruebas positivas y negativas; contraseñas almacenadas con hash, nunca texto plano. |
| **CA02** | Un perfil menor de 18 años no puede enviar ni agendar una adopción. Ninguna visita se habilita sin verificación humana de identidad. | Casos de fecha límite, documento pendiente y adulto verificado. Sin prometer conexión con registros oficiales. |
| **CA03** | El perfil guarda datos del form sobre las preferencias y se usa para filtrar las mascotas según el perfil que se tenga. | Pruebas de validación y edición; autorización de datos registrada. |
| **CA04** | Solo perfiles de refugios verificados y mascotas disponibles aparecen en el catálogo. | Pruebas con refugios pendientes, suspendidos y mascotas en estado “adoptada”. |
| **CA05** | Los botones son funcionales y se tiene la función del Swipe; la interfaz muestra avisos sobre el estado del form o el catálogo filtrado de mascotas disponibles. | Pruebas táctiles, de teclado y catálogo con resultados. |
| **CA06** | La solicitud no se envía sin cuestionario completo y requisitos exigibles. | Pruebas con respuestas faltantes y flujo de corrección. |
| **CA07** | Dos usuarios intentando reservar el mismo perro solo producen una reserva activa exitosa. | Prueba concurrente de múltiples solicitudes y validación de integridad en base de datos. |
| **CA08** | Una cita solo se confirma dentro de franjas habilitadas y sin superar cupos; conserva fecha, hora y refugio. | Casos de franja ocupada, día cerrado, cancelación y reprogramación. |
| **CA09** | Cada refugio administra únicamente sus perros, documentos, solicitudes y agenda. | Pruebas cruzadas entre dos organizaciones y acceso de adoptantes a expedientes ajenos. |
| **CA10** | La entrega incluye código, instrucciones, documento y evidencias; no incorpora documentos personales ni secretos al repositorio. | Lista de revisión, prueba de instalación y confirmación de publicación autorizada. |

*Nota: Elaboración propia. Los valores y metas corresponden a la propuesta del proyecto.*

---

## Protección de datos y seguridad

El tratamiento de identidad, domicilio y situación económica se usará para filtrar las mascotas según las posibilidades del potencial adoptante y para compartir con el refugio una vez se tenga iniciado el proceso de registro de adopción. Al ser información sensible, exige una finalidad clara y acceso restringido. La Ley 1581 de 2012 contempla autorización previa e informada, seguridad, confidencialidad y derechos de los titulares (Congreso de Colombia, 2012). El proyecto tendrá aviso de privacidad, política de tratamiento, registro de consentimiento y un canal para consultas, actualización, rectificación y solicitudes de supresión, de acuerdo con los deberes y límites aplicables.

No se recolectarán nombres ni documentos de los niños que conviven con el adoptante. Se usarán rangos de edad y presencia de menores únicamente para valorar la convivencia. Los datos de personalidad se limitarán a preferencias y hábitos relacionados con el cuidado; se excluyen diagnósticos, historial clínico, religión y otras categorías innecesarias. No habrá biometría ni publicación de ingresos o domicilio del usuario.

---

## Objetivos

### Objetivo general

Desarrollar y validar, en un ciclo estimado de 12 semanas, un prototipo funcional de *Pet-sible* para Bogotá, que permita conectar a posibles adoptantes con mascotas de refugios verificados mediante filtros explicables de compatibilidad, centralizando así la gestión del proceso, desde el interés inicial hasta la visita e inicio del registro de adopción.

### Objetivos específicos

1. Levantar los requisitos y validar el flujo con una meta de dos refugios y cinco potenciales adoptantes durante las primeras dos semanas, sujeto a su participación voluntaria.
2. Construir el registro, inicio de sesión y perfil del adoptante con datos de vivienda, convivencia, disponibilidad, preferencias y capacidad de cuidado, incorporando autorización para tratar datos personales.
3. Implementar un catálogo de tarjetas que aplique reglas obligatorias y ordene las opciones por afinidad, con explicación de los resultados y del estado sin disponibilidad.
4. Desarrollar un panel para el cargue de documentos, solicitudes y disponibilidad.
5. Incorporar preguntas de compromiso, revisión documental, notificaciones, generación de ficha PDF y agendamiento sin reservas duplicadas.
6. Validar el producto mediante pruebas funcionales, de permisos, accesibilidad y concurrencia, y entregar el documento, código y evidencias de calidad en el repositorio autorizado.

---

## Justificación

La utilidad de *Pet-sible* consiste en transformar publicaciones aisladas en un proceso estructurado. Para el adoptante, la solución reúne perfiles actualizados y aclara compromisos y requisitos. Para el refugio, reduce la necesidad de solicitar la misma información por distintos canales y permite administrar visitas. Para las mascotas, busca priorizar decisiones compatibles con sus necesidades individuales, sin prometer que la tecnología por sí sola resolverá el abandono o la sobrepoblación.

- **En el corto plazo** (desarrollo y piloto): se espera una aplicación con las primeras funcionalidades como login, registro, una *landing page* con información confiable, filtros comprensibles y solicitudes trazables.
- **En el mediano plazo** (segunda revisión del entregable): agregar la información de los animales en los refugios en *cards* y conectar el primer apartado del formulario al filtrado de mascotas y proceso de adopción, ajustando las reglas con resultados observados.
- **En el largo plazo** (última entrega): pulir las funciones de agendamiento de cita, bloqueo de mascota por estado según su proceso de adopción y cargue de documentos dentro del sitio web. Como extra futuro (fuera del MVP), expandir el sitio web a más ciudades de Colombia.

La elección de una aplicación web adaptable permite concentrar el desarrollo en un solo producto para computador y teléfono. Las tarjetas animadas ayudan a explorar opciones, mientras que las preguntas y la revisión humana introducen una pausa deliberada antes de avanzar. No se utilizarán etiquetas de personalidad del usuario como diagnóstico psicológico ni se realizará selección por ingresos altos: se evaluará un plan de cuidado concreto y revisable.

---

## Matriz de riesgos

El nivel de riesgo se calcula multiplicando la probabilidad por el impacto en una escala de 1 (más bajo) a 3 (más alto):

| Resultado | Nivel |
| :--- | :--- |
| 1 a 2 | Bajo |
| 3 a 4 | Medio |
| 6 a 9 | Alto |

*Nota: Tabla de referencia de nivel de riesgo tomada de la clase (autoría de la docente Ana Milena Mosquera).*

### Valoración de riesgos del proyecto

| Riesgo | Probabilidad | Impacto | Nivel | Respuesta |
| :--- | :---: | :---: | :--- | :--- |
| Exposición de documentos personales | 2 | 3 | 6 (Alto) | Restringir el acceso y guardar los archivos de forma privada. |
| Citas duplicadas para una misma mascota | 2 | 3 | 6 (Alto) | Verificar disponibilidad antes de confirmar una reserva. |
| Información de mascotas desactualizada | 3 | 2 | 6 (Alto) | Solicitar al refugio actualizar los perfiles periódicamente. |
| Adopción incompatible con las necesidades de la mascota | 2 | 3 | 6 (Alto) | Revisar cuidados, espacio y convivencia según la especie y cada mascota. |
| Retraso en el desarrollo | 3 | 3 | 9 (Muy Alto) | Priorizar funciones básicas y revisar avances cada semana. |
| Falta de refugios verificados para validar | 3 | 2 | 6 (Alto) | Contactar organizaciones desde el inicio y documentar la limitación si no hay aliados. |
| Caída del sistema o del servicio de correo | 2 | 2 | 4 (Medio) | Hacer copias de seguridad y conservar avisos internos con reintentos registrados. |

*Nota: Elaboración propia para Pet-sible.*

---

## Presupuesto

Para la generación del presupuesto de referencia en producción se utilizó la **AWS Pricing Calculator**, contemplando los servicios de cómputo, almacenamiento, base de datos y red privada necesarios para un despliegue comercial real. Para el prototipo académico se utilizan herramientas gratuitas como Supabase y Vercel hasta llevar el despliegue a producción masiva.

**Enlace al estimado oficial en AWS Pricing Calculator:**  
https://calculator.aws/#/estimate?id=d0c46740c4371e09c9023cc9c07716938d593354

### Resumen de costos estimados (AWS — Región South America / São Paulo)

| Concepto | Costo inicial (Upfront) | Costo mensual | Total 12 meses |
| :--- | :---: | :---: | :---: |
| **Resumen total estimado** | **270.00 USD** | **94.71 USD** | **1,406.52 USD** *(incluye upfront)* |

### Desglose por servicio

| Servicio AWS | Región | Costo inicial | Costo mensual | Configuración estimada |
| :--- | :--- | :---: | :---: | :--- |
| **Amazon EC2** | South America (São Paulo) | 0.00 USD | 5.59 USD | Instancia compartida Linux `t4g.nano` (On-Demand), carga semanal baseline 1 / peak 2. |
| **Amazon S3** | South America (São Paulo) | 0.00 USD | 2.05 USD | S3 Standard 50 GB/mes, S3 Select 5 GB devueltos y 5 GB escaneados/mes. |
| **Amazon DynamoDB** | South America (São Paulo) | 270.00 USD | 50.57 USD | Table class Standard (30 GB), reserva de capacidad lectura/escritura a 1 año. |
| **Amazon VPC** | South America (São Paulo) | 0.00 USD | 36.50 USD | 22 días laborales/mes, 1 conexión Site-to-Site VPN. |

---

## Referencias

- Amazon Web Services. (s. f.). *AWS Pricing Calculator* [Calculadora en línea]. Recuperado el 3 de octubre de 2026, de https://calculator.aws/
- Departamento Administrativo Nacional de Estadística [DANE]. (2023). *Pulso social y tenencia de animales de compañía en Colombia*. DANE.
- Instituto Distrital de Protección y Bienestar Animal. (2021). *Informe de gestión y caracterización de poblaciones de animales de compañía en condición de vulnerabilidad en Bogotá*. Alcaldía Mayor de Bogotá.
- Instituto Distrital de Protección y Bienestar Animal. (s. f.). *Adopción: Adoptar es amar sin condiciones*. Alcaldía Mayor de Bogotá. Recuperado el 3 de octubre de 2026, de https://www.animalesbog.gov.co/atencion-y-servicios-a-la-ciudadania/tramites-y-servicios/adopciones

