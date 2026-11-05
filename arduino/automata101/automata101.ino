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
