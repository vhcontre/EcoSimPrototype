## 💚 **Prototipo de ecosistema sostenible con IA: Paso a paso**

### **Introducción**

Este documento detalla **el proceso que seguimos para crear nuestro prototipo interactivo**, desde la idea inicial hasta el frontend generado, incluyendo prompts y decisiones.
Nuestro objetivo: mostrar cómo la IA puede **acompañar, no reemplazar**, y cómo un usuario sin conocimientos técnicos puede experimentar con soluciones sostenibles 🌱.

**link: De la idea al impacto: prototipando un futuro sostenible con IA 💚**

> Sugerencia: “Para entender la visión completa y objetivos del proyecto, primero podés leer nuestra publicación principal.”

<br />

### 🔗 **Ver el prototipo en vivo**

Probá nuestro prototipo interactivo y explorá los escenarios Urban Growth y Renewable Transition en tiempo real:
[Prototipo en vivo](https://ecosystem-choices.preview.emergentagent.com/)

> ⚠️ Nota: Este enlace de **live preview expira en 30 minutos**. Para acceder de forma permanente y compartirlo con otros, se debe **hacer un deploy completo de la aplicación**. Mientras tanto, podés usar este enlace para probar y mostrar el prototipo rápidamente.

<br />

### 💻 **Sobre la aplicación utilizada**

* La herramienta utilizada es **app.emergent.sh**.
* Se trabajó con el **plan FREE**, que tiene ciertas **limitaciones**:

  * Solo 5 créditos diarios (hasta 25 al mes).
  * Funcionalidades avanzadas requieren upgrade.
  * Algunas simulaciones pueden pausarse si se agotan los créditos.
* El prototipo generado **funciona localmente en el navegador**, con datos mockeados y sin backend activo todavía.
* Este contexto sirve para que cualquier lector o usuario final entienda **cómo se creó el prototipo y con qué recursos**, mostrando que es accesible incluso sin plan pago.

<br />

### **Paso 1: Primer prompt para generar el prototipo**

**Nota sobre prompts en inglés y castellano:**

> “Los prompts se muestran en **inglés y castellano**.
>
> * El prompt en inglés es para que la aplicación entienda correctamente las instrucciones, ya que muchas herramientas funcionan mejor con este idioma.
> * El prompt en castellano se incluye para **registro y claridad**, para que cualquier lector pueda comprenderlo sin necesidad de traducir.
> * No es condición necesaria que el usuario final escriba en inglés; es solo una práctica recomendada para interactuar con ciertas aplicaciones de IA. 💡”

**Prompt en inglés (para la app):**

> "Create an interactive prototype web application that allows users to simulate the impact of their decisions on an urban or natural ecosystem.
> Key requirements:
>
> * Users can visualize the consequences of their choices in real time.
> * Include interactive elements such as charts, graphs, and scenario simulations.
> * The interface should be intuitive and accessible, suitable for users without technical experience.
> * The AI should assist in generating the prototype structure and provide visual suggestions, but the user maintains control of decision-making.
> * The goal is to demonstrate the idea as a concept, not a final product."

**Prompt en castellano (para registro y publicación):**

> "Crear un prototipo interactivo de aplicación web que permita a los usuarios simular el impacto de sus decisiones en un ecosistema urbano o natural.
> Requisitos clave:
>
> * Los usuarios pueden visualizar las consecuencias de sus elecciones en tiempo real.
> * Incluir elementos interactivos como gráficos, diagramas y simulaciones de escenarios.
> * La interfaz debe ser intuitiva y accesible, adecuada para usuarios sin experiencia técnica.
> * La IA debe asistir en la generación de la estructura del prototipo y proporcionar sugerencias visuales, pero el usuario mantiene el control de la toma de decisiones.
> * El objetivo es demostrar la idea como concepto, no como producto final."

**Objetivo de este paso:**

* Transformar la idea en algo tangible.
* Mostrar que la IA acompaña, **sin reemplazar la creatividad humana**.

![Primer prompt](https://raw.githubusercontent.com/vhcontre/stackedit/refs/heads/main/img/prompt-01.png?token=GHSAT0AAAAAADF3HNXBXTG5HHAX5NUT36DE2FXHRBA)

<br />

### **Paso 2: Pregunta de la aplicación sobre configuraciones**

La app preguntó:

* Escenarios iniciales (Urban Growth, Renewable Transition, etc.)
* Asistencia de IA (mocked o real más tarde)
* Estilo visual y colores
* Inclusión de imágenes

**Nuestra respuesta (en inglés):**

> "I approve the selections:
>
> 1. Focus scope: Urban growth and Renewable transition
> 2. AI assistance: Start with mocked AI suggestions
> 3. Visual style and colors: Clean light with teal/amber eco accents
> 4. Imagery: Yes, tasteful non-crowded images
>    Let’s proceed with the interactive prototype."

**Resumen de lo que hicimos:**

* Elegimos **Urban Growth y Renewable Transition** para mostrar impacto urbano y sostenibilidad.
* **IA mockeada** para ver funcionamiento sin complicarnos.
* Estilo claro y colores ecológicos (#0f766e teal y acentos ámbar).
* Imágenes inline **limpias y contextuales**, sin sobrecargar la vista.

![Segundo prompt](https://raw.githubusercontent.com/vhcontre/stackedit/refs/heads/main/img/prompt-02.png?token=GHSAT0AAAAAADF3HNXAJO3A43P3XPCDXGCY2FXHSPQ)

<br />

### **Paso 3: Resumen del frontend generado**

* **Escenarios disponibles:** Urban Growth y Renewable Transition
* **Simulación en tiempo real**: sliders para densidad, espacios verdes, transporte, energía, eficiencia y años.
* **KPIs y gráficos sparkline** para series temporales.
* **Snapshots** guardados en localStorage para comparar escenarios.
* **Sugerencias de IA mockeadas** claramente etiquetadas.
* **Imágenes inline** de ciudad, solar y viento.
* Todo **cliente-side**, sin backend activo todavía.

![Tercer prompt](https://raw.githubusercontent.com/vhcontre/stackedit/refs/heads/main/img/prompt-3.png?token=GHSAT0AAAAAADF3HNXAVWHNGSEMPTDCDZU62FXHV5A)

<br />

### **Paso 4: Confirmación de continuar al backend**

**Petición del agente para comenzar backend**

> 📌 Nota: Esta solicitud fue planteada originalmente en inglés por la aplicación.  
> Aquí la dejamos aclarada y resumida en castellano.

- **Frontend listo**: prototipo interactivo con UI clara (teal/amber, shadcn, lucide, imágenes).  
- **Escenarios**: Urban Growth y Renewable Transition (con sliders y KPIs).  
- **Funciones**:  
  - Simulación en tiempo real.  
  - KPIs con sparklines.  
  - Snapshots locales (localStorage).  
  - Sugerencias de IA (mocked).  
- **Integración**:  
  - Usa `REACT_APP_BACKEND_URL/api/`.  
  - Datos y AI mocked en `mock.js`.  
  - Persistencia en localStorage.  

#### Próximos pasos propuestos
- Crear `/app/contracts.md` con:
  - API contracts: simulaciones, snapshots CRUD, ai/suggest.  
  - Mapeo mock → modelos reales.  
  - Plan backend (FastAPI + Mongo CRUD).  
  - Estrategia de integración frontend.  

#### Opcionales
- Gráfico extra: *housing added per year*.  
- Vista comparativa de snapshots.  
- Micro-animaciones y divisores de secciones.  

**Estado actual**: Frontend validado y estable → listo para definir contratos e implementar backend.


**Respuesta enviada al agente:**

> "Yes, please proceed with backend implementation.
> We would like to test the frontend manually for now.
> No optional tweaks are needed at this stage.
> Thank you for the clear frontend prototype with Urban Growth and Renewable Transition scenarios, interactive sliders, KPIs, snapshots, and mocked AI suggestions.
> The setup is perfect to demonstrate how this application works for end users without technical experience, showing that it is intuitive, interactive, and concept-ready."

**Resumen de lo que hicimos:**

* Autorizamos seguir con **backend (FastAPI + Mongo CRUD)**.
* Probamos el frontend **manualmente**.
* Reconocemos el prototipo como **intuitivo y accesible para usuarios finales**, listo para demostrar la idea.

![Cuarto prompt](https://raw.githubusercontent.com/vhcontre/stackedit/refs/heads/main/img/prompt-04.png?token=GHSAT0AAAAAADF3HNXA6KZ5YWDKP66JV6OA2FXHWLQ)

<br />

#### **Paso 5 – Resultados finales y presentación del prototipo**

* Durante el proceso, hubo algunas pausas obligadas por falta de créditos, lo cual retrasó momentáneamente el flujo de trabajo.
* A pesar de esas interrupciones, el desarrollo del prototipo siguió avanzando de forma ordenada, hasta lograr una versión estable y clara.
* Al final, se generó un **GIF demostrativo** que sintetiza todo el funcionamiento: escenarios, sliders, KPIs, snapshots y sugerencias.

👉 ![Prototipo](https://raw.githubusercontent.com/vhcontre/stackedit/refs/heads/main/img/pub02-de-la-idea-al-impacto-prototipo.gif?token=GHSAT0AAAAAADF3HNXB3MNKJSSVZLLL5FZI2FXIRLQ)



#### **Reflexión final 💚**

Este documento no es el esencial, sino su complemento: un registro **paso a paso** que refleja cómo fuimos construyendo y validando cada decisión.
Más allá del aspecto técnico (sliders, charts, backend plan), lo que resalta es la **intención humana** detrás del proyecto:

* Que la IA **acompañe** y potencie, pero nunca reemplace la creatividad ni la sensibilidad.
* Que la tecnología tenga un **propósito humano y social**, y no se quede en un simple ejercicio de código.

El resultado es un prototipo vivo que no solo funciona, sino que también cuenta una historia: la de un proceso compartido, con pausas, aprendizajes y una visión clara de futuro.



#### 🌌 **Epílogo**

Al final de cada línea de código y cada ajuste de interfaz, lo que permanece es la huella humana:
la paciencia de las pausas, la belleza de lo compartido y la certeza de que la tecnología no reemplaza,
sino que acompaña y amplifica lo que ya existe en nuestra creatividad.
Todo esto es posible porque detrás de cada avance late el ingenio humano, único e irrepetible.

