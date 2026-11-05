# Práctica 7 — Autómata detector de "101"

Autómata finito determinista de tipo **Moore** que reconoce si una cadena binaria contiene la subcadena `101`. La implementación física es un **Arduino Uno**: los bits se meten con botones y el estado se ve en cuatro LEDs.

**Sitio:** https://ddamianzr.github.io/practica7-automata-101/

El sitio es estático (HTML + CSS + JS vanilla con módulos ES, sin frameworks, sin build y sin CDN). Los módulos ES requieren un servidor, no se pueden abrir con `file://`: `python -m http.server` y abre `http://localhost:8000`.

## Explicación

El autómata lee un bit por pulso de reloj. **S0** es el inicio, **S1** significa que se leyó `1`, **S2** que se leyó `10` y **S3** que se leyó `101` (acepta, salida `Z=1`). S3 es absorbente: una vez aceptada, la cadena se queda aceptada hasta presionar RESET.

## Tablas

| Estado | Significado | Q1 Q0 | Z |
|---|---|---|---|
| S0 | Inicio / nada útil leído | 00 | 0 |
| S1 | Se leyó `1` | 01 | 0 |
| S2 | Se leyó `10` | 10 | 0 |
| S3 | Se leyó `101` (acepta) | 11 | 1 |

| Actual | X=0 | X=1 |
|---|---|---|
| S0 | S0 | S1 |
| S1 | S2 | S1 |
| S2 | S0 | S3 |
| S3 | S3 | S3 |

## Ecuaciones (flip-flops D)

```
D1 = Q1⁺ = Q1·Q0 + Q1·X + Q0·X'
D0 = Q0⁺ = X + Q1·Q0
Z        = Q1·Q0
```

El circuito lógico (2 × 74HC74, 1 NOT, 3 AND, ORs) es el **equivalente teórico**. El sketch calcula el siguiente estado con la tabla y con estas ecuaciones, y avisa por Serial si difieren.

## Resultados de pruebas

`node tests/fsm.test.mjs` verifica los 10 casos obligatorios, que `siguiente` coincida con `siguienteEcuaciones` en las 8 combinaciones (Q1, Q0, X) y la traza de referencia de `11001011`.

| Cadena | Esperado | Estado final | Resultado |
|---|---|---|---|
| `101` | Acepta | S3 | ✓ |
| `1101` | Acepta | S3 | ✓ |
| `1010` | Acepta | S3 | ✓ |
| `100` | Rechaza | S0 | ✓ |
| `111` | Rechaza | S1 | ✓ |
| `010` | Rechaza | S2 | ✓ |
| `1001` | Rechaza | S1 | ✓ |
| `0101` | Acepta | S3 | ✓ |
| `11001011` | Acepta | S3 | ✓ |
| (vacía) | Rechaza | S0 | ✓ |

Resultado: 10/10 casos, 8/8 combinaciones tabla = ecuaciones.

## Armado

| Pin | Componente | Conexión |
|---|---|---|
| D2 | Botón `0` | Pin ↔ botón ↔ GND (`INPUT_PULLUP`) |
| D3 | Botón `1` | Pin ↔ botón ↔ GND |
| D4 | Botón `RESET` | Pin ↔ botón ↔ GND |
| D8 | LED S0 (rojo) | Pin → 220 Ω → ánodo; cátodo → GND |
| D9 | LED S1 (amarillo) | igual |
| D10 | LED S2 (azul) | igual |
| D11 | LED S3 / ACEPTA (verde) | igual |

Material: Arduino Uno + cable USB, protoboard, 3 push buttons de 4 patas, 4 LEDs de 5 mm (rojo, amarillo, azul, verde), 4 resistencias de 220 Ω y jumpers macho-macho.

1. Conecta GND del Arduino al riel de tierra.
2. Coloca los botones cruzando el canal central.
3. Cablea cada botón en diagonal (las patas se unen internamente por pares).
4. D2, D3 y D4 a los botones `0`, `1` y `RESET`.
5. LEDs con la pata larga (ánodo) hacia la resistencia y la corta (cátodo) a GND.
6. Resistencia de 220 Ω entre D8–D11 y el ánodo de cada LED.
7. Cátodos al riel de GND.
8. Sube `arduino/automata101/automata101.ino` y abre el Monitor Serie a 9600 baudios. También acepta cadenas (`1101`) y `r` para reset.

Compilación: `arduino-cli compile --fqbn arduino:avr:uno arduino/automata101` (no se pudo verificar al armar el repo: `arduino-cli` no estaba instalado).

## Estructura

`index.html`, `css/styles.css`, `js/` (`fsm.js` es el único núcleo del autómata; `casos.js` son los casos de prueba; `svg.js` son utilidades de dibujo), `arduino/`, `tests/`, `wokwi/diagram.json` (sin verificar en Wokwi), `AGENTS.md`.

Para mostrar la foto del montaje, sube `img/montaje.jpg` y cambia `FOTO_SUBIDA` a `true` en `js/schematic.js`.
