'use strict';

const criteria = [
  {
    "id": "teamwork",
    "title": "Trabajo en equipo",
    "short": "Trabajo en equipo",
    "description": "Colaboración, distribución de tareas y participación de los integrantes.",
    "levels": [
      "Colaboración excepcional y distribución equitativa; todos participan proactivamente y se complementan.",
      "Trabajo conjunto satisfactorio, aunque algunos miembros podrían contribuir más equitativamente.",
      "Trabajo adecuado, con momentos en que la colaboración podría ser más eficiente.",
      "Falta de coordinación que afectó la contribución de algunos miembros.",
      "Trabajo deficiente, con contribución desigual y falta de colaboración."
    ]
  },
  {
    "id": "document",
    "title": "Calidad del documento final del proyecto",
    "short": "Documento final",
    "description": "Estructura, claridad, profundidad y respaldo técnico del documento.",
    "levels": [
      "Documento claro, lógico y completo, con argumentación sólida, terminología correcta y diagramas, tablas y anexos profesionales.",
      "Documento bien organizado; algunas secciones carecen de profundidad o claridad, aunque la explicación técnica es mayormente correcta.",
      "Cumple la estructura mínima, con descripciones generales y análisis técnico limitado.",
      "Documento incompleto, con secciones confusas, omisiones relevantes o falta de coherencia.",
      "No se entrega el documento o no cumple los componentes mínimos esperados."
    ]
  },
  {
    "id": "budget",
    "title": "Precisión y justificación del presupuesto cloud",
    "short": "Presupuesto cloud",
    "description": "Estimación, selección de recursos y justificación técnica de los costos.",
    "levels": [
      "Presupuesto respaldado con la calculadora AWS/Azure; justifica región, instancias, almacenamiento, tráfico, seguridad y escalado, con capturas y tablas.",
      "Usa correctamente la calculadora, aunque algunas decisiones carecen de profundidad o faltan parámetros técnicos.",
      "Presupuesto funcional con valores genéricos o poca relación con el diseño; justificación parcial.",
      "Presenta inconsistencias, errores en costos o recursos, o carece de justificación y desglose.",
      "No presenta presupuesto, no utiliza la calculadora AWS/Azure o contiene errores críticos."
    ]
  },
  {
    "id": "consistency",
    "title": "Consistencia entre arquitectura y presupuesto",
    "short": "Arquitectura y presupuesto",
    "description": "Correspondencia entre el diagrama, los recursos y sus costos.",
    "levels": [
      "Cada componente del diagrama aparece en el presupuesto con sus parámetros y costos mensuales y anuales.",
      "La mayoría de los recursos se reflejan en el presupuesto, con mínimas omisiones o simplificaciones.",
      "Existe correspondencia básica, pero faltan componentes o las configuraciones no coinciden exactamente.",
      "Relación débil, con omisiones significativas o configuraciones que no coinciden.",
      "No hay relación entre el diagrama y el presupuesto."
    ]
  }
];

const bands = [
  "Excelente · 9,0–10,0",
  "Satisfactorio · 7,5–8,9",
  "Adecuado · 6,0–7,4",
  "Necesita mejora · 4,5–5,9",
  "Insuficiente · 0,0–4,4"
];
