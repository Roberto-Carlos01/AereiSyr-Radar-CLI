# AeroSur Radar CLI

Herramienta de consola para despachadores que necesitan consultar rutas de vuelos, aeronaves y aerolíneas sin abrir un navegador. Recibe códigos por argumentos de terminal, normaliza la entrada, consulta ADSBDB o datos de demostración locales y presenta fichas legibles para la bitácora del turno.

## Qué resuelve

- Consulta vuelos por callsign, por ejemplo `AAL123` o `IBE3421`.
- Consulta aeronaves por matrícula o identificador hexadecimal Mode S.
- Procesa lotes en paralelo y muestra un resumen final.
- Evita repetir consultas dentro de la misma corrida mediante caché en memoria.
- Permite operar con `--demo`, sin conexión a internet.
- Diferencia una respuesta no encontrada de un fallo de red.
- Incluye el callsign de radio de cada aerolínea involucrada en un lote.

## Requisitos e instalación

Se requiere Node.js 22 o superior. Las dependencias son únicamente TypeScript, `tsx` y los tipos de Node.

```bash
npm install
```

Para comprobar el código en modo estricto:

```bash
npm run check
```

## Uso

La forma recomendada de ejecutar el CLI es mediante el script del proyecto:

```bash
npm run radar -- <comando> [argumentos] [opciones]
```

También se puede usar directamente:

```bash
npx tsx src/cli/main.ts <comando> [argumentos] [opciones]
```

### Consultar un vuelo

```bash
npm run radar -- vuelo AAL123
npm run radar -- vuelo aal123 --demo
```

La entrada se limpia y convierte a mayúsculas automáticamente. Si no existe, se informa `AAL999: no encontrado` sin mostrar una traza de error.

### Consultar una aeronave

```bash
npm run radar -- aeronave N42898
npm run radar -- aeronave A51D0B --demo
```

La ficha incluye fabricante, modelo y operador. Un dato ausente se muestra como `desconocido`.

### Consultar un lote

```bash
npm run radar -- lote AAL123 IBE3421 DAL47 AAL999 AAL123
npm run radar -- lote AAL123 IBE3421 --demo
```

Cada vuelo independiente se resuelve en paralelo. Al finalizar se muestra el resumen, los tiempos paralelo/secuencial comparados y la lista única de aerolíneas con su callsign de radio. Un código repetido usa la caché de la misma ejecución.

### Opciones

| Opción           | Uso                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `--demo`         | Usa datos locales para entrenar o trabajar sin red. La presentación es idéntica a la fuente real. |
| `--solo-lectura` | Ejecuta la consulta sin registrar la actividad en el historial de la corrida.                     |
| `--help` / `-h`  | Muestra la ayuda del comando.                                                                     |

El historial actual vive en memoria, por lo que dura solo mientras se mantiene la ejecución. La abstracción de almacenamiento está preparada para incorporar un adaptador persistente en el futuro.

## Estructura del proyecto

```text
src/
  cli/             # Punto de entrada y análisis de argumentos
  features/        # Presentación específica de vuelos, aeronaves y lotes
  infrastructure/  # ADSBDB, fuente demo, caché e historial en memoria
  shared/          # Tipos de dominio y normalización
```

## Próximas 10 mejoras

Estas tareas están pensadas para implementarse paso a paso por una persona junior,
sin introducir bases de datos todavía.

- [x] Guardar el historial de consultas en un archivo `data/historial.json` para conservarlo entre ejecuciones.
- [x] Crear el comando `historial` para leer y mostrar las últimas consultas guardadas en ese JSON.
- [x] Añadir una opción `--limpiar-historial` que vacíe el archivo JSON con un mensaje de confirmación claro.
- [x] Guardar la fecha y hora de cada consulta en el historial.
- [x] Añadir más vuelos y aeronaves al modo `--demo` para practicar sin internet.
- [x] Mostrar un contador de vuelos encontrados, no encontrados y con fallo de red en cada lote.
- [x] Mejorar el mensaje de ayuda con ejemplos cortos para cada comando.
- [x] Añadir colores simples a la terminal: verde para encontrado, amarillo para no encontrado y rojo para fallos de red.
- [x] Mostrar una línea clara cuando un vuelo sea internacional, indicando los países de origen y destino.
- [x] Permitir exportar el resultado de un lote a un archivo de texto para pegarlo en la bitácora.

# Usar IA sin entregar el volante

La IA sí puede ayudarte. La meta no es evitarla; la meta es que tú sigas tomando las decisiones.

## La regla: YO → IA → YO

### 1. YO primero

Antes de preguntar, escribe cuatro cosas:

1. El comportamiento que quieres cambiar.

2. Un ejemplo de entrada y salida.

3. El archivo y las líneas que crees relacionadas.

4. Tu predicción: “creo que debo cambiar **_ porque _**”.

### 2. IA como pista

Prompts permitidos:

```text

Explícame solo estas líneas con palabras simples. No reescribas el archivo.

Después hazme dos preguntas para comprobar si entendí.

```

```text

Esta es mi predicción: ___. Dame una pista, no la solución completa.

```

```text

Propón tres casos de prueba para esta función. No escribas la implementación.

```

Evita por ahora:

```text

Haz toda la tarea.

Mejora toda la arquitectura.

Reescribe este proyecto con buenas prácticas.

```

### 3. YO cierro

Tú escribes el cambio, ejecutas el programa y explicas cada línea modificada. Si no puedes explicar

una línea sugerida por IA, esa línea todavía no entra al proyecto.

## Bitácora corta

Cuando uses IA en una tarea, entrega también:

```text
Mi predicción:
Qué le pregunté:
Qué acepté o rechacé:
Cómo comprobé que funciona:
```

## Descargar IA para ayudar en mi aprendizaje

https://antigravity.google/download
Google Antigravity - Download
Download the Antigravity desktop client, command line interface, IDE, or Python SDK.

---

Mi predicción: Note que sin importar la fuente de datos (API , BD , JSON , DEMO, etc) , siempre nos devolera un LookupResult , que puede ser encontrado , no encontrado y fallos en la red, y para cambiar el color de cada respuesta , no debo preocuparme en lo que devuelve cada fuente de dato , sino en los estados del lookup result y donde se usa este resultado para imprimirlo en consola. Entonces solo debo modificar los archivos aircraft report , flght report y airline report para que reflejen los colores , el detalle es que donde esta airline report?

Qué le pregunté: Debo cambiar los colores de los resultados en la terminal dependiendo a la respuesta , primero: Note que sin importar la fuente de datos (API , BD , JSON , DEMO, etc) , siempre nos devolera un LookupResult , que puede ser encontrado , no encontrado y fallos en la red, y para cambiar el color de cada respuesta , no debo preocuparme en lo que devuelve cada fuente de dato , sino en los estados del lookup result y donde se usa este resultado para imprimirlo en consola. Entonces solo debo modificar los archivos aircraft report , flght report y airline report para que reflejen los colores , el detalle es que donde esta airline report? creo que los lotes se muestran distinto no?
y segundo: como se cambian los colores en la terminal?

Qué acepté o rechacé: Me respondio estoy en lo correcto con el Lookup , pero que debo revisar bien el como se muestra un lote , por que no tiene su propio resport , sino que itera para cada resultado , para cada valor (query) y reutiliza los reports de vuelvo y areonave. Entonces solo debo modificar esos 2 reports, los lotes solo tienen un : airlineFrequency para mostrar un pequenio resumen de lo que resulto

Cómo comprobé que funciona: ejecutando codigos en la terminal

Mi predicción: Para hacer lo del historial , tengo entendido que el historial se esta guardando en un array dentro de history.ts , esa clase implementa una interfaz que obliga a tener append y list , uno para listar historial y otro para agregar la consulta al hisotrial , hacer push en su array , ahora esto solo esta guardando mientras el programa esta en ejecucion , al terminar ya no existe , lo que nos pide la tarea es guardar de este tipo de objeto del historial me imagino , type, query , result, a un json. Entonces para empezar debo crear el archivo , y luego usar herramientas de node.js para guardar este history dentro de ese json sin borrar los anteriores

Qué le pregunté: Para hacer lo del historial , tengo entendido que el historial se esta guardando en un array dentro de history.ts , esa clase implementa una interfaz que obliga a tener append y list , uno para listar historial y otro para agregar la consulta al hisotrial , hacer push en su array , ahora esto solo esta guardando mientras el programa esta en ejecucion , al terminar ya no existe , lo que nos pide la tarea es guardar de este tipo de objeto del historial me imagino , type, query , result, a un json. Entonces para empezar debo crear el archivo , y luego usar herramientas de node.js para guardar este history dentro de ese json sin borrar los anteriores verdad ? osea que en el main solo debo aumentar una linea despues de cada : history.append({ type: "aircraft", query, result }); que sea tipo: historyJSON.append({ type: "aircraft", query, result }) y esa clase que creare tambien implemente la interfaz HistoryStore<T> verdad? si es asi , entonces debo crear esta clase en history.ts? o donde y como

Qué acepté o rechacé:
Cómo comprobé que funciona:

¡Hola! Esas son excelentes preguntas. Vamos a desglosar los tres problemas que mencionas para entender exactamente qué está pasando y cómo solucionarlo.

### 1. ¿Por qué te obligó a usar `Promise<>`?

En JavaScript y TypeScript, **cualquier función que marques con la palabra `async` automáticamente devuelve una Promesa (`Promise`)**.

Como las funciones `readFile` y `writeFile` que importaste de `node:fs/promises` toman un tiempo en ir al disco duro, leer el archivo y volver, son operaciones **asíncronas**. Al usar `await` para esperar a que terminen, TypeScript te obliga a marcar tus métodos `append` y `list` como `async`. Al hacer esto, su tipo de retorno cambia mágicamente: en lugar de devolver "nada" (`void`), devuelven una "Promesa de nada" (`Promise<void>`), y en lugar de devolver un arreglo (`T[]`), devuelven una Promesa de ese arreglo (`Promise<readonly T[]>`).

### 2. El error en `list` (y en tu clase)

El error que ves en TypeScript dice algo como _"Property 'list' in type 'JSONHistoryStore<T>' is not assignable to the same property in base type 'HistoryStore<T>'"_.

Esto ocurre porque la interfaz `HistoryStore<T>` (que está en tu archivo `types.ts`) define las reglas del juego. Actualmente dice que los métodos deben ser **síncronos**:

```typescript
export interface HistoryStore<T> {
  append(item: T): void;
  list(): readonly T[];
}
```

### Solución

Para arreglar el error, tenemos que actualizar la interfaz `HistoryStore` en `src/shared/types.ts` para que acepte tanto operaciones síncronas (como tu `MemoryHistoryStore`) como operaciones asíncronas (como tu `JSONHistoryStore`). También ajustaremos levemente `ReadOnlyHistoryStore`.
