// Texto de la práctica: objetivo, marco teórico, entregables del enunciado y cierre.
export const contenido = {
  objetivo: `<p>Diseñar e implementar un autómata finito determinista que reconozca si una cadena binaria contiene la subcadena <code>101</code>, y expresarlo como diagrama de estados, como tabla y como código en un Arduino UNO.</p>`,
  teoria: [
    { t: 'Autómata finito determinista', html: `<p>Un autómata finito determinista tiene un conjunto finito de estados, un estado inicial, un alfabeto de entrada (aquí {0, 1}) y una función de transición que, para cada estado y cada símbolo, da exactamente un estado siguiente. Lee la cadena un símbolo a la vez y al final acepta si quedó en un estado de aceptación. No tiene más memoria que su estado, así que cada estado debe resumir todo lo que importa de lo ya leído.</p>` },
    { t: 'Los cuatro estados', html: `<p>Para detectar 101 basta recordar cuánto del patrón se lleva armado:</p>
<ul><li><b>S0</b>: inicio, nada útil leído.</li><li><b>S1</b>: el último bit fue 1 (puede ser el principio de 101).</li><li><b>S2</b>: se leyó 10.</li><li><b>S3</b>: ya apareció 101. Es de aceptación y absorbente: cualquier bit posterior lo deja en S3.</li></ul>
<p>Un 1 en S0 o en S2 avanza; un 0 en S1 avanza. Un 0 en S0 no aporta nada, y un 0 en S2 (se leyó 100) descarta todo y regresa a S0. Un 1 en S1 se queda en S1, porque ese nuevo 1 puede ser el inicio de otro 101.</p>` },
    { t: 'Máquina de Moore', html: `<p>La salida Z depende solo del estado (Z = 1 en S3), por lo que cambia justo después del flanco de reloj, junto con el estado. Es la forma natural de un reconocedor: "aceptar" es una propiedad del estado en el que se termina.</p>` },
    { t: 'Del diagrama al circuito', html: `<p>Con cuatro estados bastan dos flip-flops D. Se asigna S0 = 00, S1 = 01, S2 = 10 y S3 = 11 (Q1Q0); como en un flip-flop D el estado siguiente es su entrada (Q⁺ = D), la tabla de transiciones es directamente la tabla de excitación. Al simplificar con mapas de Karnaugh se obtiene:</p>
<p><code>D1 = Q1·Q0 + Q1·X + Q0·X'</code> &nbsp; <code>D0 = X + Q1·Q0</code> &nbsp; <code>Z = Q1·Q0</code></p>
<p>Con esa codificación la salida no necesita lógica extra: Z es el mismo producto Q1·Q0 que ya usan D1 y D0.</p>` },
    { t: 'Cómo lo hace el Arduino UNO', html: `<p>La profesora autorizó implementar la lógica dentro del Arduino. El estado es una variable de 2 bits; cada pulsación de un botón de dato es un flanco de reloj con X = 0 o X = 1. El sketch calcula el estado siguiente de dos formas, con la tabla de transiciones y con las ecuaciones del circuito, y avisa por el Monitor Serie si alguna vez difieren: así el mismo programa demuestra que el circuito lógico y el diagrama son equivalentes.</p>` },
  ],
  equivalente: [
    ['74HC74', 'Doble flip-flop D con CLR asíncrono', 'La variable <code>estado</code> (Q1Q0) y el botón RESET'],
    ['74HC08', 'Cuádruple AND de 2 entradas (se usan 3)', "Los productos Q1·Q0, Q1·X y Q0·X' de <code>siguienteEcuaciones()</code>"],
    ['74HC32', 'Cuádruple OR de 2 entradas (se usan 3)', 'Las sumas de D1 (dos OR en cascada) y D0'],
    ['74HC04', 'Séxtuple inversor (se usa 1)', "X'"],
  ],
  resultados: `<p>El enunciado pide la explicación de estados y transiciones, el diagrama o la tabla, el código y un resumen de resultados:</p>
<ul><li><b>Estados y transiciones:</b> están en el marco teórico y en el diagrama de estados animado.</li><li><b>Tabla:</b> la tabla de estados se llena al simular; la de transiciones, la de excitación y los mapas de Karnaugh están en la sección del circuito lógico.</li><li><b>Código:</b> <code>automata101.ino</code>, en la sección del sketch.</li><li><b>Resultados:</b> las tres cadenas que deben aceptarse (101, 1101, 1010) terminan en S3 y las tres que deben rechazarse (100, 111, 010) terminan en S0, S1 y S2. Además se probó exhaustivamente que el autómata acepta exactamente las cadenas que contienen 101, con todas las cadenas de 0 a 10 bits (2047 cadenas), y que la tabla y las ecuaciones coinciden en las 8 combinaciones de (Q1, Q0, X).</li></ul>
<p>La cadena <code>11001011</code> recorre todos los casos interesantes: la permanencia en S1 con un segundo 1, el regreso a S0 desde S2 con un 0, y la absorción en S3.</p>`,
  decisiones: [
    'Todo se implementa en el Arduino UNO, como autorizó la profesora. El circuito con 74HC74 y compuertas aparece como equivalente teórico y el sketch evalúa sus mismas ecuaciones.',
    'S3 es absorbente, como indica la tabla del enunciado (S3 con 0 o con 1 regresa a S3): el autómata responde "la cadena contiene 101", no "la cadena termina en 101". Para probar otra cadena se presiona RESET.',
    'Cada botón de dato mete el bit y da el pulso de reloj a la vez. Así no hay que coordinar un nivel de X con un botón de reloj aparte y cada pulsación es exactamente un símbolo de la cadena.',
    'Un LED por estado (rojo, amarillo, azul y verde) en lugar de mostrar Q1Q0 en binario: se ve directamente en qué estado está el autómata, y el LED verde es la salida Z.',
    'Por el Monitor Serie se aceptan cadenas completas para documentar las pruebas; la letra r equivale al botón RESET.',
  ],
  problemas: [
    { p: 'Un pulsador mecánico metía varios bits con un solo toque (rebote).', s: 'Antirrebote por software: se acepta el primer cambio y se ignora el pin durante 30 ms.' },
    { p: 'En el primer diseño, un 1 en S1 regresaba a S0 y la cadena 1101 se rechazaba.', s: 'Un 1 en S1 debe quedarse en S1: ese 1 puede ser el inicio del patrón. Lo confirma el caso 1101 del enunciado.' },
    { p: 'Al probar varias cadenas seguidas, la segunda se aceptaba siempre.', s: 'S3 es absorbente; hay que presionar RESET (o enviar r) antes de cada cadena.' },
    { p: 'Había que demostrar que el circuito lógico equivale al diagrama sin construirlo.', s: 'El sketch calcula el siguiente estado con la tabla y con las ecuaciones y las compara en cada paso; una prueba automática revisa las 8 combinaciones.' },
  ],
  conclusiones: `<p>El autómata detecta 101 con solo cuatro estados porque cada estado guarda lo único que importa del pasado: cuánto del patrón se lleva armado. Las seis cadenas del enunciado dan el resultado esperado y la prueba exhaustiva confirma que acepta exactamente las cadenas que contienen 101.</p>
<p>El mismo diseño se expresó de tres formas equivalentes: diagrama de estados, tabla de transiciones y ecuaciones de flip-flops D. Que el sketch obtenga siempre el mismo estado siguiente con la tabla y con las ecuaciones muestra que programar el autómata y construirlo con compuertas son dos realizaciones de la misma máquina. La práctica 8 retoma esta idea para comparar las máquinas de Moore y de Mealy.</p>`,
};
