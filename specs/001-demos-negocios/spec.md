# 001 Demos para negocios

Estado: `draft`. Spec liviana de un prototipo: la aprobación queda para Máximo.

## 1. Problema

Un comercio que hoy atiende todo por WhatsApp no se imagina qué ganaría con una web o un sistema. Hace falta mostrarle algo de su rubro que funcione, en el celular y en menos de un minuto.

## 2. Comportamiento esperado

- Hay una demo por rubro, con un negocio ficticio y datos inventados.
- Las demos con clientes tienen dos vistas: la del cliente y la del dueño. Lo que hace uno lo ve el otro.
- Los mensajes de WhatsApp se muestran antes de abrirse. Los pagos se simulan.
- Los datos quedan en el navegador. "Reiniciar" vuelve al ejemplo.

## 4. Criterios de aceptación

- **AC1** Todas las demos abren sin errores y sin desborde horizontal en celular (390 px) y escritorio (1280 px), en todas sus vistas.
- **AC2** Todas dicen a la vista que el negocio es ficticio.
- **AC3** Un pedido del catálogo llega al panel con el mismo total, y un cambio de precio del dueño se ve en el catálogo.
- **AC4** No se puede reservar dos veces la misma unidad en las mismas fechas, ni dos turnos en el mismo horario y recurso, ni pasar el cupo de una clase.
- **AC5** Lo que escribe una persona se muestra como texto: nunca se ejecuta.
- **AC6** Ninguna demo carga recursos de otros sitios.
- **AC7** Los cálculos (cochera, pintura, conciliación, limpieza, pronóstico) dan resultados verificados con casos conocidos.
- **AC8** El flujo principal de cada demo se completa de punta a punta.

## 6. Fuera de alcance

- Servidor, usuarios, cobros reales y envío automático de mensajes.
- Facturación ARCA.
- Sincronización automática con Booking o Airbnb: la demo importa y exporta archivos iCal.

## Decisiones tomadas sin consulta

- `[IA-DECIDIÓ]` Sin dependencias ni compilación: se abre con doble clic y se publica gratis.
- `[IA-DECIDIÓ]` Un solo repositorio público para todas las demos.
- `[IA-DECIDIÓ]` Ilustraciones propias en lugar de fotos de terceros.
