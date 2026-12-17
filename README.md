# Práctica 7: Autómata detector de 101

Autómata finito determinista de tipo **Moore** que reconoce si una cadena binaria contiene la subcadena `101`, implementado en un **Arduino UNO**. Los bits se meten con dos pulsadores y el estado se ve en cuatro LEDs.

**Simulador en línea:** https://ddamianzr.github.io/practica7-automata-101/

La página incluye la protoboard interactiva, el diagrama de estados animado, el circuito lógico equivalente (2 flip-flops D y compuertas) con sus mapas de Karnaugh, la tabla de estados, la carta de tiempos, la guía de conexiones imprimible y el sketch. Todo sale de un solo modelo (`src/modelo.js`).

## Autómata

| Estado | Significado | Q1 Q0 | Z | Con 0 | Con 1 |
|---|---|---|---|---|---|
| S0 | Inicio | 00 | 0 | S0 | S1 |
| S1 | Leyó `1` | 01 | 0 | S2 | S1 |
| S2 | Leyó `10` | 10 | 0 | S0 | S3 |
| S3 | Leyó `101` (acepta) | 11 | 1 | S3 | S3 |

```
D1 = Q1·Q0 + Q1·X + Q0·X'
D0 = X + Q1·Q0
Z  = Q1·Q0
```

S3 es absorbente: una vez aceptada, la cadena se queda aceptada hasta presionar RESET.

## Pruebas del enunciado

| Cadena | Resultado | Estado final |
|---|---|---|
| `101`, `1101`, `1010` | Acepta | S3 |
| `100` | Rechaza | S0 |
| `111` | Rechaza | S1 |
| `010` | Rechaza | S2 |

## Conexiones

| Pin | Va a | Nota |
|---|---|---|
| 2 | Botón `0` → GND | `INPUT_PULLUP`; mete un bit 0 |
| 3 | Botón `1` → GND | mete un bit 1 |
| 4 | Botón RESET → GND | regresa a S0 |
| 8, 9, 10, 11 | LEDs S0 (rojo), S1 (amarillo), S2 (azul), S3 (verde) | cada LED con 220 Ω a GND |
| 13 | LED "L" de la placa | cambia en cada bit leído |

La guía hoyo por hoyo está en la sección **Armado** de la página (botón *Imprimir guía*).

## Archivos

- `arduino/automata101/automata101.ino`: sketch (Monitor Serie a 9600 baudios; acepta cadenas como `1101`, y `r` para RESET). Calcula el siguiente estado con la tabla y con las ecuaciones y avisa si difieren.
- `wokwi/diagram.json`: el mismo hardware para [Wokwi](https://wokwi.com/projects/new/arduino-uno).
- `src/`: modelo, hardware y contenido de la página. `kit/`: componentes comunes a las 10 prácticas (copia de [practicas-dsd](https://github.com/DDamianZR/practicas-dsd)).
- `tests/`: `npm test` (Node 20 o superior, sin dependencias).

## Pruebas

`npm test` verifica los 10 casos obligatorios, la traza de `11001011`, que la tabla y las ecuaciones coincidan en las 8 combinaciones (Q1, Q0, X), que se acepten exactamente las cadenas que contienen 101 (todas las de hasta 10 bits), que el cableado dibujado sea eléctricamente correcto y que el sketch, compilado con g++ contra un Arduino simulado, produzca los mismos LEDs y el mismo Monitor Serie que el modelo de la página (se omite si no hay g++).

Para verlo en local: `npx serve .` o `python -m http.server` y abrir la dirección que indique (los módulos ES no cargan con `file://`).

Las otras prácticas: https://ddamianzr.github.io/practicas-dsd/
