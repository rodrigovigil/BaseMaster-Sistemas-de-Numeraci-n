export interface TheorySectionData {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: {
    heading: string;
    text: string;
    formula?: string;
    keyPoints?: string[];
    example?: {
      title: string;
      problem: string;
      steps: string[];
      result: string;
    };
  }[];
}

export const THEORY_SECTIONS: TheorySectionData[] = [
  {
    id: 'sistemas-conceptos',
    title: '1. Sistemas de Numeración y Bases',
    category: 'Fundamentos',
    readTime: '3 min',
    summary: 'Definición de sistema de numeración N = (S, R), sistemas posicionales vs no posicionales, y el concepto de base.',
    content: [
      {
        heading: '¿Qué es un Sistema de Numeración?',
        text: 'Un sistema de numeración es un conjunto de símbolos y normas mediante el cual pueden representarse todos los números válidos en un dominio.',
        formula: 'N = {S, R}',
        keyPoints: [
          'N: Sistema de numeración considerado (ej. Decimal, Binario, Hexadecimal).',
          'S: Conjunto finito de símbolos permitidos (alfabeto o dígitos). En decimal S={0..9}, binario S={0,1}, hexadecimal S={0..9,A..F}.',
          'R: Reglas que indican qué números y qué operaciones son válidas en el sistema.'
        ]
      },
      {
        heading: 'Sistemas Posicionales o Ponderados',
        text: 'En la notación posicional, cada dígito posee un valor que depende de su valor intrínseco (símbolo) y de su posición relativa dentro del número, la cual está determinada por la base.',
        keyPoints: [
          'Para bases menores o iguales a 10 se usan los dígitos 0, 1, 2, ...',
          'Para bases mayores que 10, se utilizan letras consecutivas: A=10, B=11, C=12, D=13, E=14, F=15...',
          'A menor cantidad de símbolos en la base, mayor es la cantidad de dígitos necesarios para representar la misma magnitud.'
        ],
        example: {
          title: 'Equivalencia de magnitudes en diferentes bases',
          problem: 'Representación del valor 15₁₀ en diferentes sistemas',
          steps: [
            'Base 16 (Hexadecimal): F₍₁₆₎ (1 dígito)',
            'Base 12: 13₍₁₂₎ (2 dígitos)',
            'Base 9: 16₍₉₎ (2 dígitos)',
            'Base 7: 21₍₇₎ (2 dígitos)',
            'Base 3: 120₍₃₎ (3 dígitos)',
            'Base 2 (Binario): 1111₍₂₎ (4 dígitos)'
          ],
          result: '15₁₀ = F₁₆ = 13₁₂ = 16₉ = 21₇ = 120₃ = 1111₂'
        }
      }
    ]
  },
  {
    id: 'teorema-fundamental',
    title: '2. Teorema Fundamental de la Numeración (TFN)',
    category: 'De Base N a Decimal',
    readTime: '4 min',
    summary: 'La fórmula general de descomposición polinómica para convertir cualquier número con o sin decimales a base 10.',
    content: [
      {
        heading: 'Fórmula del Teorema Fundamental de la Numeración',
        text: 'Permite expresar el valor total de cualquier número en un sistema posicional de base b como la suma ponderada de cada dígito multiplicado por la potencia de la base correspondiente a su posición.',
        formula: 'N = \\sum_{i = -k}^{n-1} d_i \\cdot b^i = d_{n-1} \\cdot b^{n-1} + \\dots + d_1 \\cdot b^1 + d_0 \\cdot b^0 + d_{-1} \\cdot b^{-1} + \\dots + d_{-k} \\cdot b^{-k}',
        keyPoints: [
          'b: Base del sistema de numeración (número de símbolos permitidos).',
          'dᵢ: Símbolo o dígito en la posición i.',
          'Posiciones enteras: Inician en 0 para el dígito inmediatamente a la izquierda de la coma (unidades) y aumentan: 0, 1, 2, ..., n-1.',
          'Posiciones fraccionarias: Inician en -1 para el primer dígito a la derecha de la coma (décimas) y decrecen: -1, -2, ..., -k.'
        ]
      },
      {
        heading: 'Ejemplo Práctico: Base 6 a Decimal',
        text: 'Convertir el número 1523₍₆₎ a base decimal utilizando descomposición polinómica.',
        example: {
          title: 'Descomposición de 1523(6)',
          problem: 'Calcular el valor en base 10 de 1523₍₆₎',
          steps: [
            'Identificar dígitos y exponentes: 1·6³ + 5·6² + 2·6¹ + 3·6⁰',
            'Calcular potencias de base 6: 6³=216, 6²=36, 6¹=6, 6⁰=1',
            'Multiplicar términos: (1·216) + (5·36) + (2·6) + (3·1) = 216 + 180 + 12 + 3'
          ],
          result: '1523₍₆₎ = 411₁₀'
        }
      },
      {
        heading: 'Ejemplo Fraccionario: Hexadecimal a Decimal',
        text: 'Convertir el número fraccionario 5B2,E₍₁₆₎ a base 10.',
        example: {
          title: 'Descomposición con coma de 5B2,E(16)',
          problem: '5B2,E₍₁₆₎ a Decimal (B=11, E=14)',
          steps: [
            'Parte entera: 5·16² + 11·16¹ + 2·16⁰ = 5·256 + 11·16 + 2·1 = 1280 + 176 + 2 = 1458',
            'Parte fraccionaria: 14·16⁻¹ = 14 / 16 = 0,875',
            'Sumar ambas partes: 1458 + 0,875'
          ],
          result: '5B2,E₍₁₆₎ = 1458,875₁₀'
        }
      }
    ]
  },
  {
    id: 'decimal-a-otra-base',
    title: '3. De Decimal a Cualquier Base',
    category: 'De Decimal a Base N',
    readTime: '4 min',
    summary: 'Método de las divisiones sucesivas para la parte entera y multiplicaciones sucesivas para la parte fraccionaria.',
    content: [
      {
        heading: 'Método de Divisiones Sucesivas (Parte Entera)',
        text: 'Se divide el número decimal entero entre la base de destino b. El cociente obtenido se vuelve a dividir sucesivamente entre b hasta obtener un cociente 0. El número final se compone tomando los restos en orden inverso (de abajo hacia arriba).',
        keyPoints: [
          'Paso 1: Dividir número entre la base b, registrar cociente y resto.',
          'Paso 2: Si el cociente es > 0, dividir nuevamente el cociente entre b.',
          'Paso 3: Al llegar a cociente 0, escribir los restos desde el último hasta el primero (orden inverso).'
        ],
        example: {
          title: 'Conversión de 207₁₀ a Binario (base 2)',
          problem: '207 ÷ 2',
          steps: [
            '207 ÷ 2 = 103 (Resto: 1) ↑',
            '103 ÷ 2 = 51  (Resto: 1) ↑',
            '51 ÷ 2  = 25  (Resto: 1) ↑',
            '25 ÷ 2  = 12  (Resto: 1) ↑',
            '12 ÷ 2  = 6   (Resto: 0) ↑',
            '6 ÷ 2   = 3   (Resto: 0) ↑',
            '3 ÷ 2   = 1   (Resto: 1) ↑',
            '1 ÷ 2   = 0   (Resto: 1) ↑ (Fin: cociente 0)'
          ],
          result: '207₁₀ = 11001111₂'
        }
      },
      {
        heading: 'Multiplicaciones Sucesivas (Parte Fraccionaria)',
        text: 'Para la parte decimal después de la coma, se multiplica solo la fracción por la base b. La parte entera del resultado constituye el dígito en la nueva base. Se repite el proceso con la nueva fracción hasta que sea 0 o se detecte un período.',
        keyPoints: [
          'Se toman las partes enteras en orden directo (de arriba hacia abajo).',
          'Se añaden después de la coma al resultado entero.'
        ],
        example: {
          title: 'Conversión de 0,625₁₀ a Binario',
          problem: '0,625 × 2',
          steps: [
            '0,625 × 2 = 1,25  → Dígito: 1 (queda fracción 0,25)',
            '0,25 × 2  = 0,50  → Dígito: 0 (queda fracción 0,50)',
            '0,50 × 2  = 1,00  → Dígito: 1 (queda fracción 0,00 - Fin)'
          ],
          result: '207,625₁₀ = 11001111,101₂'
        }
      }
    ]
  },
  {
    id: 'base-n-a-base-m',
    title: '4. De Base N a Base M (Cualquier Base a Cualquier Base)',
    category: 'Entre Bases Arbitrarias',
    readTime: '3 min',
    summary: 'El procedimiento puente general pasando por base 10 (descomposición polinómica seguida de divisiones sucesivas).',
    content: [
      {
        heading: 'Método Puente (Base N → Decimal → Base M)',
        text: 'Cuando las bases N y M no son potencias directas entre sí, el camino general más seguro es utilizar el sistema decimal como puente intermedio.',
        keyPoints: [
          'Fase 1: Transformar el número original en base N a base 10 mediante descomposición polinómica (TFN).',
          'Fase 2: Transformar el valor decimal obtenido a la base deseada M mediante divisiones sucesivas (y multiplicaciones si hay decimales).'
        ],
        example: {
          title: 'Pasar 42301₍₅₎ a Base 9',
          problem: 'Convertir 42301₅ a Base 9',
          steps: [
            'Paso 1 (a Decimal): 4·5⁴ + 2·5³ + 3·5² + 0·5¹ + 1·5⁰ = 4·625 + 2·125 + 3·25 + 0 + 1 = 2500 + 250 + 75 + 1 = 2826₁₀',
            'Paso 2 (Decimal a Base 9):',
            '2826 ÷ 9 = 314 (Resto: 0) ↑',
            '314 ÷ 9  = 34  (Resto: 8) ↑',
            '34 ÷ 9   = 3   (Resto: 7) ↑',
            '3 ÷ 9    = 0   (Resto: 3) ↑'
          ],
          result: '42301₍₅₎ = 3780₍₉₎'
        }
      }
    ]
  },
  {
    id: 'pasaje-directo',
    title: '5. Pasaje Directo (Bases Potencia)',
    category: 'Métodos Rápidos',
    readTime: '4 min',
    summary: 'Conversión directa por agrupación o expansión de bits entre sistemas con bases potencia: 2¹ (Binario), 2² (Cuaternario), 2³ (Octal), 2⁴ (Hexadecimal).',
    content: [
      {
        heading: 'Principio del Pasaje Directo',
        text: 'Cuando una base es potencia de otra (ej. 8 = 2³, 16 = 2⁴, 4 = 2², 9 = 3²), la conversión no requiere pasar por decimal: cada dígito en la base mayor se corresponde exactamente con un grupo fijo de dígitos en la base menor.',
        keyPoints: [
          'Binario ↔ Octal (8 = 2³): Cada dígito octal equivale a exactamente 3 bits binarios.',
          'Binario ↔ Hexadecimal (16 = 2⁴): Cada dígito hexadecimal equivale a exactamente 4 bits binarios.',
          'Base 2 ↔ Base 4 (4 = 2²): Cada dígito cuaternario equivale a 2 bits binarios.',
          'Parte entera: Se agrupa de derecha a izquierda (se completan con ceros a la izquierda).',
          'Parte fraccionaria: Se agrupa de izquierda a derecha (se completan con ceros a la derecha).'
        ]
      },
      {
        heading: 'Tabla de Agrupación Rápida',
        text: 'Correspondencia directa entre Octal/Hexa y Binario:',
        keyPoints: [
          'Octal (3 bits): 0=000, 1=001, 2=010, 3=011, 4=100, 5=101, 6=110, 7=111',
          'Hexadecimal (4 bits): 0=0000 ... 7=0111, 8=1000, 9=1001, A=1010, B=1011, C=1100, D=1101, E=1110, F=1111'
        ],
        example: {
          title: 'Ejemplo: 16,54₍₈₎ a Binario',
          problem: 'Convertir 16,54₈ a binario',
          steps: [
            'Dígito 1 = 001',
            'Dígito 6 = 110',
            'Coma ,',
            'Dígito 5 = 101',
            'Dígito 4 = 100',
            'Unir y simplificar ceros extremos: 001 110 , 101 100 → 1110,1011₂'
          ],
          result: '16,54₍₈₎ = 1110,1011₂'
        }
      }
    ]
  },
  {
    id: 'ecuaciones-bases',
    title: '6. Ecuaciones con Incógnitas de Base',
    category: 'Resolución Avanzada',
    readTime: '3 min',
    summary: 'Cómo despejar la incógnita X en igualdades de examen donde una o más bases son desconocidas.',
    content: [
      {
        heading: 'Estrategia de Resolución',
        text: 'Para resolver ecuaciones donde la incógnita es la base X de un número (ej: 12₍X₎ o A1₍X₎), convertimos todos los términos conocidos a base 10 mediante descomposición polinómica, planteamos una ecuación algebraica ordinaria en decimal, y despejamos X.',
        keyPoints: [
          'Restricción de dominio: La base X siempre debe ser un número entero mayor estricto que el mayor dígito presente en el término con incógnita (ej: si el término es A1₍X₎, como A=10, entonces X ≥ 11).',
          'Descomposición de d₁d₀₍X₎ = d₁·X + d₀.',
          'Despejar algebraicamente X.'
        ],
        example: {
          title: 'Ejemplo de Examen UTN: 105₍₆₎ + 12₍X₎ = 51₍₉₎',
          problem: 'Hallar X',
          steps: [
            'Paso 1: Convertir términos conocidos a base 10: 105₆ = 1·36 + 0 + 5 = 41₁₀. 51₉ = 5·9 + 1 = 46₁₀.',
            'Paso 2: Plantear en decimal: 41 + (1·X + 2) = 46',
            'Paso 3: 43 + X = 46 ⇒ X = 46 - 43 = 3',
            'Verificación: En base 3, 12₃ = 1·3 + 2 = 5₁₀. 41 + 5 = 46. Válido porque dígitos 1 y 2 < 3.'
          ],
          result: 'X = 3'
        }
      }
    ]
  }
];
