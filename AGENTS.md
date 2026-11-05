# AGENTS.md — Práctica 7: Autómata detector de "101"

Este archivo es la **fuente de verdad** del repo. Si algo en el código o en el sitio contradice este archivo, el error está en el código o en el sitio.

---

## 1. Planteamiento de la práctica (versión simplificada con Arduino Uno)

**Objetivo.** Diseñar e implementar un autómata finito determinista (tipo Moore) que reconozca si una cadena binaria contiene la subcadena `"101"`. La implementación física se hace en un **Arduino Uno**: el usuario mete los bits con botones y el estado actual se ve en LEDs.

**Qué se simplifica (autorizado).** En lugar de construir el circuito con flip-flops y compuertas TTL, el autómata corre en el Arduino. El circuito lógico con flip-flops D se documenta como **equivalente teórico**, y el sketch implementa las mismas ecuaciones para demostrar que son equivalentes.

**Funcionamiento.**
- Botón `0` → mete un bit 0 (un pulso de reloj).
- Botón `1` → mete un bit 1 (un pulso de reloj).
- Botón `RESET` → regresa a S0.
- Cuatro LEDs muestran el estado actual (S0–S3). El LED verde de S3 significa **cadena aceptada**.
- Por el Monitor Serie (9600 baudios) también se pueden mandar cadenas completas, como `1101`, y el Arduino imprime la traza paso a paso. Esto sirve para documentar las pruebas del Paso 5.

**Entregables del enunciado y dónde quedan.**

| Pide el enunciado | Dónde queda |
|---|---|
| Explicación de estados y transiciones | Sitio, sección "Autómata" + README |
| Diagrama o tabla de estados | Sitio: diagrama SVG animado + tabla |
| Código | `arduino/automata101/automata101.ino` |
| Resumen de pruebas | Sitio, sección "Pruebas" (generada por `js/fsm.js`) + `tests/` |

---

## 2. Especificación del autómata (NO modificar)

**Alfabeto:** {0, 1}. **Tipo:** Moore, con S3 absorbente (una vez aceptada, la cadena se queda aceptada hasta RESET).

### Estados y codificación binaria

| Estado | Significado | Q1 Q0 | Salida Z |
|---|---|---|---|
| S0 | Inicio / nada útil leído | 00 | 0 |
| S1 | Se leyó `1` | 01 | 0 |
| S2 | Se leyó `10` | 10 | 0 |
| S3 | Se leyó `101` (acepta) | 11 | 1 |

### Tabla de transiciones

| Actual | X=0 | X=1 |
|---|---|---|
| S0 | S0 | S1 |
| S1 | S2 | S1 |
| S2 | S0 | S3 |
| S3 | S3 | S3 |

### Tabla de excitación (flip-flops D, D = Q⁺)

| Q1 | Q0 | X | Q1⁺ | Q0⁺ |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 1 |

### Ecuaciones simplificadas (mapas de Karnaugh)

```
D1 = Q1⁺ = Q1·Q0 + Q1·X + Q0·X'      (minterms 2,5,6,7)
D0 = Q0⁺ = X + Q1·Q0                 (minterms 1,3,5,6,7)
Z        = Q1·Q0                     (Moore)
```

**Compuertas del circuito lógico equivalente:** 2 flip-flops D con RESET asíncrono (74HC74), 1 NOT (X'), 3 AND2 (Q1·Q0, Q1·X, Q0·X'), OR para D1 (dos OR2 en cascada u OR3) y 1 OR2 para D0. El término Q1·Q0 se **comparte** entre D1, D0 y Z. CLK es común a los dos flip-flops.
Referencias de chips: 74HC74 (D-FF), 74HC08 (AND), 74HC32 (OR), 74HC04 (NOT).

### Traza de referencia para la carta de tiempos (secuencia por defecto `11001011`)

| Flanco | X | Antes | Después | Q1Q0 | Z |
|---|---|---|---|---|---|
| 1 | 1 | S0 | S1 | 01 | 0 |
| 2 | 1 | S1 | S1 | 01 | 0 |
| 3 | 0 | S1 | S2 | 10 | 0 |
| 4 | 0 | S2 | S0 | 00 | 0 |
| 5 | 1 | S0 | S1 | 01 | 0 |
| 6 | 0 | S1 | S2 | 10 | 0 |
| 7 | 1 | S2 | S3 | 11 | 1 |
| 8 | 1 | S3 | S3 | 11 | 1 |

Esta secuencia cubre a propósito el "regreso a S0" desde S2, la permanencia en S1 y la absorción en S3.

### Casos de prueba obligatorios (resultado esperado)

| Cadena | Esperado | Estado final |
|---|---|---|
| `101` | Acepta | S3 |
| `1101` | Acepta | S3 |
| `1010` | Acepta | S3 |
| `100` | Rechaza | S0 |
| `111` | Rechaza | S1 |
| `010` | Rechaza | S2 |
| `1001` | Rechaza | S1 |
| `0101` | Acepta | S3 |
| `11001011` | Acepta | S3 |
| `` (vacía) | Rechaza | S0 |

---

## 3. Hardware (NO cambiar pines sin actualizar todo)

| Componente | Pin Arduino | Conexión |
|---|---|---|
| Botón `0` | D2 | Pin ↔ botón ↔ GND (`INPUT_PULLUP`, sin resistencia externa) |
| Botón `1` | D3 | Pin ↔ botón ↔ GND (`INPUT_PULLUP`) |
| Botón `RESET` | D4 | Pin ↔ botón ↔ GND (`INPUT_PULLUP`) |
| LED S0 (rojo) | D8 | Pin → 220 Ω → ánodo LED; cátodo → GND |
| LED S1 (amarillo) | D9 | igual |
| LED S2 (azul) | D10 | igual |
| LED S3 / ACEPTA (verde) | D11 | igual |

No se usan D0/D1, que están reservados para el Serial. El botón activo es LOW. El antirrebote es por software (30 ms).

**Lista de material:** Arduino Uno + cable USB, protoboard, 3 push buttons de 4 patas, 4 LEDs de 5 mm (rojo, amarillo, azul, verde), 4 resistencias de 220 Ω y jumpers macho-macho.

**Ojo con los push buttons de 4 patas:** las patas se conectan internamente por pares. El botón va **cruzando el canal central** de la protoboard, y se cablea en diagonal para no tomar dos patas que ya están unidas.

### Sketch de referencia (el del repo debe comportarse idéntico)

```cpp
// Práctica 7 — Autómata Moore detector de "101"
const uint8_t PIN_BTN0 = 2, PIN_BTN1 = 3, PIN_RST = 4;
const uint8_t PIN_LED[4] = {8, 9, 10, 11};   // S0..S3
const unsigned long DEBOUNCE_MS = 30;

enum Estado : uint8_t { S0 = 0, S1 = 1, S2 = 2, S3 = 3 };
Estado estado = S0;
unsigned int pasos = 0;

// Versión 1: tabla de transiciones (switch)
Estado siguiente(Estado s, uint8_t x) {
  switch (s) {
    case S0: return x ? S1 : S0;
    case S1: return x ? S1 : S2;
    case S2: return x ? S3 : S0;
    default: return S3;               // S3 absorbente
  }
}

// Versión 2: ecuaciones del circuito lógico (debe coincidir con la v1)
Estado siguienteEcuaciones(Estado s, uint8_t x) {
  uint8_t q1 = (s >> 1) & 1, q0 = s & 1;
  uint8_t d1 = (q1 & q0) | (q1 & x) | (q0 & !x);
  uint8_t d0 = x | (q1 & q0);
  return (Estado)((d1 << 1) | d0);
}

struct Boton { uint8_t pin; bool estable; bool lectura; unsigned long t; };
Boton btn[3] = {{PIN_BTN0, HIGH, HIGH, 0}, {PIN_BTN1, HIGH, HIGH, 0}, {PIN_RST, HIGH, HIGH, 0}};

bool presionado(Boton &b) {
  bool r = digitalRead(b.pin);
  if (r != b.lectura) { b.lectura = r; b.t = millis(); }
  if (millis() - b.t > DEBOUNCE_MS && r != b.estable) {
    b.estable = r;
    return b.estable == LOW;          // flanco de bajada = pulsación
  }
  return false;
}

void mostrar() {
  for (uint8_t i = 0; i < 4; i++) digitalWrite(PIN_LED[i], i == estado ? HIGH : LOW);
}

void paso(uint8_t x) {
  Estado ant = estado;
  Estado a = siguiente(estado, x), b = siguienteEcuaciones(estado, x);
  estado = a;
  pasos++;
  Serial.print("t="); Serial.print(pasos);
  Serial.print(" X="); Serial.print(x);
  Serial.print(" S"); Serial.print(ant); Serial.print("->S"); Serial.print(estado);
  Serial.print(" Q1Q0="); Serial.print((estado >> 1) & 1); Serial.print(estado & 1);
  Serial.print(" Z="); Serial.print(estado == S3 ? 1 : 0);
  if (a != b) Serial.print("  [ERROR: tabla != ecuaciones]");
  Serial.println();
  mostrar();
}

void reiniciar() {
  estado = S0; pasos = 0; mostrar();
  Serial.println("RESET -> S0");
}

void setup() {
  for (uint8_t i = 0; i < 3; i++) pinMode(btn[i].pin, INPUT_PULLUP);
  for (uint8_t i = 0; i < 4; i++) pinMode(PIN_LED[i], OUTPUT);
  Serial.begin(9600);
  Serial.println("Automata 101 listo. Envia 0/1 o una cadena (ej. 1101). 'r' = reset.");
  reiniciar();
}

void loop() {
  if (presionado(btn[0])) paso(0);
  if (presionado(btn[1])) paso(1);
  if (presionado(btn[2])) reiniciar();

  while (Serial.available()) {
    char c = Serial.read();
    if (c == '0' || c == '1') paso(c - '0');
    else if (c == 'r' || c == 'R') reiniciar();
    else if (c == '\n') {
      Serial.println(estado == S3 ? ">> ACEPTADA (contiene 101)" : ">> RECHAZADA");
    }
  }
}
```

---

## 4. Stack y estructura del repo

- Sitio **estático**: HTML + CSS + JS vanilla (ES modules). Sin frameworks, sin bundler, sin paso de build y sin dependencias de CDN. Tiene que funcionar abierto desde GitHub Pages y offline.
- Toda la lógica del autómata vive en **un solo módulo**, `js/fsm.js`, y todas las vistas lo importan. Ninguna vista recalcula transiciones por su cuenta.

```
/
├── index.html
├── css/styles.css
├── js/
│   ├── fsm.js            # tabla, ecuaciones, run(cadena) -> traza
│   ├── app.js            # orquesta vistas y estado compartido
│   ├── diagram.js        # diagrama de estados SVG
│   ├── logic.js          # circuito lógico SVG con valores en vivo
│   ├── wiring.js         # guía de conexiones (protoboard SVG + tabla)
│   ├── schematic.js      # circuito real / esquemático Arduino
│   └── timing.js         # carta de tiempos SVG
├── arduino/automata101/automata101.ino
├── tests/fsm.test.mjs    # node tests/fsm.test.mjs — casos de la sección 2
├── wokwi/diagram.json    # opcional: mismo hardware para simular en Wokwi
├── README.md
├── AGENTS.md
└── .nojekyll
```

`fsm.js` exporta como mínimo: `TRANSICIONES`, `CODIFICACION`, `siguiente(s, x)`, `siguienteEcuaciones(s, x)`, `run(cadena) → [{t, x, antes, despues, q1, q0, z}]` y `acepta(cadena)`.

---

## 5. Reglas

1. **La sección 2 es inmutable.** No reinterpretes el autómata, no lo conviertas en Mealy y no quites la absorción de S3.
2. Cada número, pin o ecuación que aparezca en el sitio sale de este archivo. No inventes valores.
3. `tests/fsm.test.mjs` verifica los 10 casos de prueba **y** que `siguiente` coincida con `siguienteEcuaciones` para las 8 combinaciones (Q1, Q0, X). Si falla, no se hace commit.
4. Toda la UI va en español, sin texto de relleno ni lorem ipsum.
5. Accesibilidad: contraste AA, navegación con teclado (`0`, `1`, `R` como atajos), `aria-live` para anunciar el estado, y los SVG con `<title>`.
6. Modo claro y oscuro con `prefers-color-scheme`, más un toggle manual.
7. Responsivo: se usa en celular sin scroll horizontal, y los SVG escalan con `viewBox`.
8. Los colores de los estados son consistentes en todo el sitio: S0 rojo, S1 amarillo, S2 azul y S3 verde (los mismos que los LEDs físicos).
9. Commits pequeños, en español y con formato convencional (`feat:`, `fix:`, `docs:`). No agregues trailers ni menciones de herramientas en los mensajes.
10. No subas binarios pesados. Las imágenes son SVG generados en código; la foto del montaje real es un placeholder hasta que el alumno suba la suya a `img/montaje.jpg`.

---

## 6. Git, GitHub y despliegue

El usuario tiene **dos cuentas** en `gh`. Este repo va **solo** en `DDamianZR`.

```bash
gh auth switch --user DDamianZR
test "$(gh api user --jq .login)" = "DDamianZR" || { echo "Cuenta incorrecta"; exit 1; }

git init -b main
git add . && git commit -m "feat: autómata detector de 101 con simulador y sketch Arduino"
gh repo create DDamianZR/practica7-automata-101 --public --source=. --remote=origin --push \
  --description "Práctica 7 — Autómata Moore detector de '101' con Arduino Uno"

gh api -X POST repos/DDamianZR/practica7-automata-101/pages \
  -f "source[branch]=main" -f "source[path]=/"

gh api repos/DDamianZR/practica7-automata-101/pages --jq .html_url
```

URL esperada: `https://ddamianzr.github.io/practica7-automata-101/`. Si la llamada a Pages regresa 409, Pages ya estaba activo y se sigue. El primer build tarda 1–2 minutos; verifica con `gh api repos/DDamianZR/practica7-automata-101/pages/builds/latest --jq .status` hasta que diga `built`.

---

## 7. Definition of done

- [ ] `node tests/fsm.test.mjs` pasa en verde.
- [ ] El sitio carga en Pages sin errores en consola.
- [ ] La carta de tiempos con `11001011` coincide fila por fila con la traza de la sección 2.
- [ ] Los valores en vivo del circuito lógico coinciden con el estado del simulador en cada paso.
- [ ] El sketch compila para Arduino Uno (`arduino-cli compile --fqbn arduino:avr:uno arduino/automata101`, si `arduino-cli` está disponible).
- [ ] El README tiene: explicación, tabla, ecuaciones, resultados de pruebas, link al sitio e instrucciones de armado.
