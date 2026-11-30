# Evaluación de proyectos ADN

![HTML5](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.8-7952B3?logo=bootstrap&logoColor=white)
![SweetAlert2](https://img.shields.io/badge/SweetAlert2-11.26.26-3B82F6)
![Sin servidor](https://img.shields.io/badge/funcionamiento-sin%20servidor-20805B)

Aplicación web para evaluar proyectos de Administración de Datos en la Nube según la rúbrica del tercer parcial. Permite seleccionar un grupo, calificar sus cuatro criterios y registrar notas individuales para sus integrantes.

## Uso

1. Abre `index.html` en un navegador moderno. No se requiere instalación ni servidor.
2. Selecciona un grupo y completa los datos del proyecto. La fecha comienza con el día local del dispositivo y puede modificarse.
3. Introduce las notas y observaciones de los cuatro criterios. Cada criterio tiene un peso del 25 % en el promedio grupal.
4. Si corresponde, modifica la nota de algún integrante o restablécela a la nota grupal.
5. Genera el informe PDF cuando estén seleccionados el grupo y las cuatro notas.

La aplicación guarda la evaluación activa en el navegador. Para conservarla o trasladarla a otro dispositivo, utiliza **Exportar archivo JSON** e impórtalo en el otro navegador. Cambiar de grupo o iniciar una evaluación nueva reemplaza la evaluación activa después de solicitar confirmación. Los archivos JSON de la versión anterior también pueden importarse.

Las librerías están incluidas en el proyecto, por lo que la aplicación funciona sin conexión. La visualización de los badges de este README sí requiere conexión a Internet.

## Estructura

```text
index.html                 Página principal
css/styles.css             Estilos propios
js/students.js             Alumnos y grupos
js/rubric.js               Criterios y niveles de la rúbrica
js/app.js                  Estado, interacción y almacenamiento
js/pdf.js                  Generación del informe PDF
vendor/                    Bootstrap, SweetAlert2 y pdf-lib
Tercer Evaluado Parcial - ADN.pdf   Rúbrica de referencia
```

## Dependencias

- Bootstrap 5.3.8 para la interfaz responsive.
- SweetAlert2 11.26.26 para confirmaciones y avisos.
- pdf-lib para generar el informe PDF en el navegador.

Las dependencias se distribuyen bajo sus respectivas licencias; consulta los archivos y encabezados incluidos en `vendor/`.
