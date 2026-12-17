/*
  Práctica 7: autómata de Moore detector de "101"
  Arduino UNO. El autómata reconoce si una cadena binaria contiene la subcadena 101.

    S0 inicio        con 0 -> S0   con 1 -> S1
    S1 leyó "1"      con 0 -> S2   con 1 -> S1
    S2 leyó "10"     con 0 -> S0   con 1 -> S3
    S3 leyó "101"    con 0 -> S3   con 1 -> S3   (acepta, Z = 1, absorbente)

  El siguiente estado se calcula de dos formas y se comparan en cada paso:
    1) con la tabla de transiciones
    2) con las ecuaciones del circuito lógico equivalente (2 flip-flops D, estado = Q1Q0):
         D1 = Q1·Q0 + Q1·X + Q0·X'      D0 = X + Q1·Q0      Z = Q1·Q0

  Conexiones (botones entre el pin y GND, con INPUT_PULLUP: presionado = LOW):
    D2  botón "0"     mete un bit 0 (un pulso de reloj con X = 0)
    D3  botón "1"     mete un bit 1
    D4  botón RESET   regresa a S0
    D8..D11  LEDs S0 (rojo), S1 (amarillo), S2 (azul), S3 (verde = aceptada), con 220 ohms a GND
    D13 LED "L" de la placa: cambia en cada bit leído

  Monitor serie a 9600 baudios: envía una cadena (por ejemplo 1101) y al final de la línea
  responde ACEPTADA o RECHAZADA. 'r' equivale a RESET (por ejemplo r1010).
*/

const uint8_t PIN_BTN0 = 2, PIN_BTN1 = 3, PIN_RST = 4;
const uint8_t PIN_LED[4] = {8, 9, 10, 11};    // S0..S3
const uint8_t PIN_LATIDO = LED_BUILTIN;       // D13
const unsigned long REBOTE_MS = 30;

uint8_t estado = 0;            // 0..3 = S0..S3 (también es Q1Q0)
unsigned int pasos = 0;        // bits leídos desde el último RESET
bool latido = false;

// Botón con antirrebote: acepta el cambio de inmediato y luego ignora el pin 30 ms.
// (La estructura va antes de la primera función para que el IDE genere bien los prototipos.)
struct Boton { uint8_t pin; bool nivel; unsigned long t; };
Boton b0 = {PIN_BTN0, false, 0}, b1 = {PIN_BTN1, false, 0}, bRst = {PIN_RST, false, 0};

// Devuelve 1 al presionar, -1 al soltar y 0 si no cambió.
int8_t leer(Boton &b) {
  bool n = digitalRead(b.pin) == LOW;
  if (n != b.nivel && millis() - b.t >= REBOTE_MS) { b.nivel = n; b.t = millis(); return n ? 1 : -1; }
  return 0;
}

// Versión 1: tabla de transiciones. TRANSICION[estado][x]
const uint8_t TRANSICION[4][2] = {{0, 1}, {2, 1}, {0, 3}, {3, 3}};
uint8_t siguiente(uint8_t s, uint8_t x) { return TRANSICION[s][x ? 1 : 0]; }

// Versión 2: ecuaciones del circuito lógico (debe coincidir con la versión 1).
uint8_t siguienteEcuaciones(uint8_t s, uint8_t x) {
  uint8_t q1 = (s >> 1) & 1, q0 = s & 1, xn = x ? 0 : 1;
  uint8_t d1 = (q1 & q0) | (q1 & x) | (q0 & xn);
  uint8_t d0 = x | (q1 & q0);
  return (d1 << 1) | d0;
}

void mostrar() {
  for (uint8_t i = 0; i < 4; i++) digitalWrite(PIN_LED[i], i == estado ? HIGH : LOW);
  digitalWrite(PIN_LATIDO, latido ? HIGH : LOW);
}

// Un bit de entrada = un flanco de reloj con X = x.
void paso(uint8_t x) {
  uint8_t antes = estado;
  uint8_t a = siguiente(estado, x), b = siguienteEcuaciones(estado, x);
  estado = a;
  pasos++;
  latido = !latido;
  mostrar();
  Serial.print(F("t=")); Serial.print(pasos);
  Serial.print(F(" X=")); Serial.print(x);
  Serial.print(F(" S")); Serial.print(antes); Serial.print(F("->S")); Serial.print(estado);
  Serial.print(F(" Q1Q0=")); Serial.print((estado >> 1) & 1); Serial.print(estado & 1);
  Serial.print(F(" Z=")); Serial.print(estado == 3 ? 1 : 0);
  if (a != b) Serial.print(F("  [ERROR: tabla != ecuaciones]"));
  Serial.println();
}

void reiniciar() {
  estado = 0;
  pasos = 0;
  mostrar();
  Serial.println(F("RESET -> S0"));
}

void setup() {
  pinMode(PIN_BTN0, INPUT_PULLUP);
  pinMode(PIN_BTN1, INPUT_PULLUP);
  pinMode(PIN_RST, INPUT_PULLUP);
  for (uint8_t i = 0; i < 4; i++) pinMode(PIN_LED[i], OUTPUT);
  pinMode(PIN_LATIDO, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("Automata 101 listo. Envia 0/1 o una cadena (ej. 1101). 'r' = reset."));
  reiniciar();
}

void loop() {
  if (leer(b0) == 1) paso(0);
  if (leer(b1) == 1) paso(1);
  if (leer(bRst) == 1) reiniciar();

  while (Serial.available()) {
    char c = Serial.read();
    if (c == '0' || c == '1') paso(c - '0');
    else if (c == 'r' || c == 'R') reiniciar();
    else if (c == '\n') Serial.println(estado == 3 ? F(">> ACEPTADA (contiene 101)") : F(">> RECHAZADA"));
  }
}
