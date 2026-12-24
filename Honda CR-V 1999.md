# Especificación de Aplicación Web: Gestor 3D de Mantención — Honda CR-V 1999 (RD1)

## 1. Objetivo del Proyecto

Construir una aplicación web interactiva (Single Page Application) para gestionar, visualizar y hacer seguimiento de las mantenciones, reparaciones pendientes y recordatorios recurrentes de un **Honda CR-V 1999 (1.ª generación, chasis RD1)**.

El núcleo visual de la aplicación debe ser un **modelo 3D vectorizado/estilizado (low-poly o wireframe/isométrico interactivo)** del vehículo en color **Rojo (Ruby Red Pearl)**, que permita rotar, hacer zoom y hacer clic en **puntos interactivos (hotspots)** ubicados en las zonas exactas del auto donde hay tareas pendientes o completadas.

## 2. Ficha Técnica Completa del Vehículo (Panel de Información)

La aplicación debe incluir un panel o modal con **todos los datos oficiales y técnicos del vehículo** (con botón de "Copiar" junto a la patente y el VIN para cotizar repuestos rápidamente):

### Identificación y Padrón
* **Patente:** `SR.8731-1` (`SR8731-1`)
* **VIN completo (17 dígitos):** `JHLRD1850WC224093` *(Nota en app: validar físicamente en placa del vano motor si termina en `224093` según padrón/PatenteChile o `224095`)*
* **N° de Chasis (últimos 6):** `224093`
* **Marca / Fabricante:** `HONDA`
* **Modelo / Versión:** `CR-V 2.0 AUT` (1.ª generación, chasis `RD1`, tracción `Real-Time 4WD`)
* **Tipo:** `Station Wagon`
* **Año:** `1999`
* **Color:** `Rojo` (*Ruby Red Pearl*, código de pintura `R-504P`)
* **Procedencia:** `Canadá` (ensamblado en Japón, prefijo `JHL`)

### Motor, Transmisión y Capacidades
* **Motor:** `2.0L` Bencinero, 4 cilindros, DOHC sin VTEC (Serie `B20B3`, N° de motor `3043320`)
* **Transmisión:** Automática (`2.0 AUT`, 4 velocidades)
* **Combustible:** Gasolina `93 octanos` (`G93`) — Estanque de `58 L` (carga habitual ~44 L)
* **Kilometraje base registrado:** `319.994 km` (~`320.000 km`, con odómetro parcial *Trip* en `480,6 km`) — *Debe ser editable por el usuario en la app*
* **Presión de neumáticos:** `26 PSI` en frío (las 4 ruedas)

### Fluidos y Especificaciones Clave
* **Aceite de motor actual:** `10W-40` (cambiado el 15 de diciembre de 2026)
* **Fluido de transmisión automática:** Exclusivamente **Honda ATF DW-1** (~3 L por drenaje simple por gravedad; *nunca usar máquina de flushing*)
* **Refrigerante:** **Honda Type 2** (azul, premezclado 50/50, 4 a 5 L) + Tapa de radiador **1.1 bar (108 kPa / 16 lbs)** (OEM `19045-PAA-A01`)
* **Diferencial trasero:** **Honda DPSF** (*Dual Pump System Fluid*)

### Códigos OEM de Repuestos de Referencia
* **Amortiguadores delanteros (par a gas Kayaba):** OEM `51605-S10-A01` (KYB `341260`)
* **Condensador de A/C (gas R134a):** OEM `80110-S10-003` / `80110-ST7-A21`
* **Control remoto cierre centralizado:** Frecuencia `433 MHz`, código `A269ZUA101`, pila `CR2025`

## 3. Funcionalidades Principales

### A. Visor 3D Vectorizado Interactivo

* **Estilo visual:** Modelo 3D estilizado/vectorizado (construido con **Three.js / React Three Fiber** o un motor vectorial 3D ligero con estética *blueprint / low-poly* limpia) que represente la silueta clásica y cuadrada del **Honda CR-V RD1 1999** (incluyendo la característica rueda de repuesto montada en el portón trasero, barras de techo y sunroof).
* **Controles:** Rotación orbital 360°, zoom, botones de vistas rápidas (*Frente, Costado, Trasera, Techo, Chasis/Inferior*).
* **Hotspots (Pines 3D):** Marcadores flotantes codificados por color según prioridad:
  * 🔴 **Urgente / Próximo**
  * 🟡 **Prioridad Media**
  * 🔵 **Recurrente / Preventivo**
  * 🟣 **Confort / Estética**
  * 🟢 **Completado**
* Al hacer clic en un pin del modelo 3D, se resalta la tarea correspondiente en el panel lateral y se muestra su detalle, notas técnicas y estado.

### B. Gestión de Tareas y Arreglos (Checklist + Estados)

* Permitir cambiar el estado de cada ítem: `Pendiente`, `En Cotización`, `Agendado`, `Completado`.
* Permitir agregar notas, costos estimados/reales y fechas.
* Persistencia de datos en `localStorage` (con botón para exportar/importar respaldo en JSON).
* Filtros por categoría (`Mecánica`, `Suspensión`, `Eléctrico`, `Estética`, `Preventivo`) y por prioridad.

### C. Sistema de Recordatorios y Alertas

* **Banner de alertas activas** en la parte superior según la fecha actual y el kilometraje ingresado:
  * **Recordatorio mensual:** Revisar nivel de aceite de motor en frío (1 vez al mes), con botón *"Marcar revisión de este mes"* que reinicia el contador para el mes siguiente.
  * **Recordatorio por fecha/km:** Cambio de aceite de motor en **Junio 2027** o al llegar a **325.000 km** (lo que ocurra primero).

## 4. Base de Datos Inicial de Arreglos y Recordatorios

Cargar por defecto las siguientes tareas vinculadas a su posición 3D en el vehículo:

### 🔴 Prioridad Alta / Pronto

1. **Cambiar amortiguadores delanteros (Pronto)**
   * **Zona 3D:** Eje delantero (ruedas delanteras).
   * **Categoría:** Suspensión.
   * **Notas técnicas:** Ruido a "puerta vieja" en eje delantero. Repuesto validado: Par de amortiguadores a gas **Kayaba (KYB)**, código OEM `51605-S10-A01`. Revisar cazoletas, topes y rótulas al instalar.

2. **Revisar/Cambiar neumático delantero derecho**
   * **Zona 3D:** Rueda delantera derecha.
   * **Categoría:** Neumáticos / Seguridad.
   * **Notas técnicas:** Es la llanta/neumático más gastado actualmente. Evaluar reemplazo o rotación y revisar presión (`26 PSI` en frío).

3. **Revisar luz ABS (intermitente)**
   * **Zona 3D:** Tablero / Sensores de rueda.
   * **Categoría:** Frenos / Eléctrico.
   * **Notas técnicas:** Realizar escaneo del módulo ABS para identificar el sensor de rueda específico con falla antes de comprar repuestos.

### 🟡 Prioridad Media

4. **Modificar / Reparar cardán**
   * **Zona 3D:** Parte inferior central (chasis).
   * **Categoría:** Transmisión / 4WD.
   * **Notas técnicas:** Desmontar y centrar/balancear en maestranza especializada. Aprovechar de verificar que el retén de salida de la caja de transferencia no presente fugas.

5. **Cambiar amortiguadores traseros**
   * **Zona 3D:** Eje trasero.
   * **Categoría:** Suspensión.
   * **Notas técnicas:** Programar para después de resolver los delanteros. Revisar también bujes grandes del brazo trasero.

6. **Reparar luz frontal (intensidad desigual)**
   * **Zona 3D:** Foco delantero.
   * **Categoría:** Eléctrico / Seguridad.
   * **Notas técnicas:** Una de las luces frontales alumbra menos intensa. Revisar ampolleta, conector/masa o pulido de mica.

### 🔵 Recordatorios Preventivos / Recurrentes

7. **Revisar nivel de aceite de motor (Mensual)**
   * **Zona 3D:** Capó / Motor.
   * **Categoría:** Preventivo (Recurrente cada 30 días).
   * **Notas técnicas:** Medir con la varilla en frío y terreno plano para confirmar que el motor no consuma aceite tras el sellado reciente.

8. **Cambio de aceite de motor (Junio 2027)**
   * **Zona 3D:** Capó / Motor.
   * **Categoría:** Preventivo (Fecha objetivo: `2027-06-01` o `325.000 km`).
   * **Notas técnicas:** Último cambio realizado el 15/12/2026 con aceite `10W-40` a los `320.000 km`. Evaluar si es necesario en junio 2027 según kilometraje recorrido.

### 🟣 Confort, Eléctrico y Estética

9. **Reparar cierre centralizado y alzavidrios**
   * **Zona 3D:** Puertas (énfasis en puerta del piloto).
   * **Categoría:** Eléctrico / Confort.
   * **Notas técnicas:** No bajan las ventanas de los pasajeros, solo funciona la del piloto. Revisar botonera maestra, bloqueo de ventanas y cableado de puerta.

10. **Sincronizar control remoto**
    * **Zona 3D:** Cabina / Puerta piloto.
    * **Categoría:** Eléctrico / Confort.
    * **Notas técnicas:** Frecuencia original `433 MHz` (código `A269ZUA101`, pila `CR2025`). Probar secuencia manual o revisar en cerrajería automotriz.

11. **Reparar sunroof (Roof)**
    * **Zona 3D:** Techo.
    * **Categoría:** Carrocería / Confort.
    * **Notas técnicas:** Revisar mecanismo, rieles, motor y drenajes del techo corredizo.

12. **Detalles estéticos y pintura**
    * **Zona 3D:** Carrocería general.
    * **Categoría:** Estética.
    * **Notas técnicas:** Retoques de pintura color original *Ruby Red Pearl* (`R-504P`) y pulido general una vez resuelto lo mecánico.

### 🟢 Historial Reciente (Completado)

* **15 Dic 2026 — Tolorza Taller ($430.800 IVA inc.):** Cambio de aceite `10W-40`, empaquetadura de cárter, empaquetadura de tapa de válvulas, O-ring de distribuidor, abrazadera de dirección hidráulica y limpieza/purga de refrigerante.

## 5. Requerimientos Técnicos y de Diseño (UI/UX)

* **Stack sugerido:** React + Tailwind CSS + Three.js (o `@react-three/fiber` + `@react-three/drei`) + Lucide Icons.
* **Diseño:** Interfaz moderna en modo oscuro (*dark mode* estilo tablero automotriz / taller técnico) con acentos en rojo Honda (`#C8102E`) y tipografía limpia.
* **Layout responsivo:**
  * **Desktop:** Visor 3D ocupando el 65% izquierdo y panel de tareas/recordatorios/ficha técnica en el 35% derecho.
  * **Móvil:** Visor 3D arriba y pestañas deslizables abajo (`Pendientes`, `Recordatorios`, `Ficha`).
* **Autocontenido:** Debe funcionar sin necesidad de backend externo ni API keys, guardando todo el progreso en el navegador (`localStorage`).

## 6. Instrucción para Claude

> "Usa esta especificación para crear una aplicación web completa y funcional. Construye el modelo 3D vectorizado/estilizado del Honda CR-V 1999 (con su silueta SUV cuadrada, rueda de repuesto trasera, sunroof y color Ruby Red Pearl) usando geometrías limpias en Three.js, ubica los hotspots interactivos en las coordenadas correspondientes del vehículo y conéctalos bidireccionalmente con el panel de tareas, recordatorios mensuales y ficha técnica completa (incluyendo patente `SR.8731-1`, VIN `JHLRD1850WC224093`, fluidos y códigos OEM)."