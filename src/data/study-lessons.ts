import type { Subject, Topic } from "@/lib/content";

export type StudyLesson = {
  title: string;
  objective: string;
  estimatedMinutes: number;
  sections: { title: string; content: string }[];
  quizQuestions?: { id: string; prompt: string; options: string[]; answer: number; explanation: string }[];
};

const clean = (s: string) => s.replace(/[;.]$/, "").trim();
const lower = (s: string) => s.toLocaleLowerCase("pt-BR");
const bullets = (items: string[]) => items.map((x) => "- " + x).join("\n");

function unitsOf(topic: Topic) {
  if (topic.subtopics.length) return topic.subtopics.map((x) => ({ code: x.code, title: clean(x.title) }));
  // Alguns editais agrupam diversos conteúdos em um único tópico, especialmente Música e Saúde.
  const parts = topic.title.split(/;\s*/).map((x) => clean(x)).filter(Boolean);
  return parts.length > 1 ? parts.map((title, i) => ({ code: String(i + 1), title })) : [{ code: topic.code, title: clean(topic.title) }];
}

function mathUnit(title: string) {
  const t = lower(title);
  if (/conjunto|união|interseção|complementar|subconjunto/.test(t)) return {
    explanation: "Conjunto é uma coleção bem definida de elementos. A pertinência é indicada por ∈; a inclusão entre conjuntos, por ⊂ ou ⊆. A união reúne os elementos que pertencem a pelo menos um dos conjuntos; a interseção reúne os que pertencem simultaneamente; a diferença conserva os que estão no primeiro e não no segundo; o complementar depende do conjunto universo.",
    example: "Se A={1,2,3,4} e B={3,4,5}, então A∪B={1,2,3,4,5}, A∩B={3,4} e A−B={1,2}. Antes de operar, identifique o universo e não conte elemento repetido duas vezes.",
    method: "Represente os conjuntos por diagramas de Venn, preencha primeiro a interseção e só depois as regiões exclusivas. Em problemas com três conjuntos, use inclusão-exclusão: |A∪B|=|A|+|B|−|A∩B|."
  };
  if (/número|inteiro|racional|irracional|real|decimal|fração|divisor|primo|mdc|mmc|fatoração/.test(t)) return {
    explanation: "Os naturais são usados na contagem; os inteiros incluem negativos e zero; os racionais podem ser escritos como fração de inteiros com denominador não nulo e têm representação decimal finita ou periódica; os irracionais têm decimal infinito não periódico. Os reais reúnem racionais e irracionais. O módulo representa distância até zero e, por isso, nunca é negativo.",
    example: "−3 é inteiro e racional, pois −3=−3/1. 0,25=1/4 é racional. √2 é irracional. Na reta, −5 fica à esquerda de −2. Para calcular (−3)×(−4), o resultado é +12: sinais iguais produzem positivo na multiplicação.",
    method: "Na fatoração, decomponha em primos. Para o MDC, use os fatores comuns com menores expoentes; para o MMC, todos os fatores com maiores expoentes. Em frações, só some diretamente quando os denominadores forem iguais."
  };
  if (/razão|proporção|regra de três|grandeza/.test(t)) return {
    explanation: "Razão compara duas quantidades por divisão. Proporção é a igualdade entre razões. Grandezas diretamente proporcionais crescem ou diminuem na mesma razão; inversamente proporcionais variam em sentidos opostos, mantendo o produto constante.",
    example: "Se 4 unidades custam R$ 28, cada unidade custa 28÷4=R$ 7; 9 unidades custam 9×7=R$ 63. Em uma relação inversa, se a quantidade de trabalhadores dobra e a produtividade individual é igual, o tempo necessário tende a cair pela metade.",
    method: "Antes da regra de três, pergunte: aumentando uma grandeza, a outra aumenta ou diminui? Monte a tabela com unidades alinhadas. Em relações inversas, inverta uma das razões antes de multiplicar em cruz."
  };
  if (/porcent|juros/.test(t)) return {
    explanation: "Porcentagem é uma razão de denominador 100. Para calcular p% de um valor, multiplique por p/100. Aumentos e descontos sucessivos são multiplicativos, não se somam simplesmente. Juros simples incidem sobre o capital inicial; juros compostos incidem sobre o montante acumulado.",
    example: "20% de 150 = 0,20×150 = 30. Um produto de R$ 200 com desconto de 10% custa R$ 180. Se depois subir 10%, passa a R$ 198, não R$ 200, porque o segundo percentual incide sobre 180.",
    method: "Use fator multiplicativo: aumento de p% → 1+p/100; desconto de p% → 1−p/100. Juros simples: J=C·i·t. Compostos: M=C(1+i)^t. Taxa e tempo devem estar na mesma unidade."
  };
  if (/probabilidade/.test(t)) return {
    explanation: "Probabilidade mede a chance de um evento ocorrer. Em espaço amostral equiprovável, P(A)=n(A)/n(Ω). O evento complementar tem probabilidade 1−P(A). Para eventos independentes, a probabilidade conjunta é o produto; para eventos mutuamente exclusivos, a probabilidade da união é a soma.",
    example: "Num dado honesto, a chance de sair número par é 3/6=1/2. A chance de não sair par também é 1/2. Em dois lançamentos independentes, a chance de sair 6 nos dois é 1/6×1/6=1/36.",
    method: "Defina o espaço amostral antes de contar. Verifique se os resultados são equiprováveis, se há reposição e se a ordem importa. Não confunda eventos independentes com eventos mutuamente exclusivos."
  };
  if (/função|gráfico|domínio|imagem|raiz|zero|linear|afim|quadrática|exponencial|logarítmica|modular/.test(t)) return {
    explanation: "Função associa cada elemento do domínio a exatamente um elemento do contradomínio. Domínio é o conjunto de entradas permitidas; imagem é o conjunto de saídas efetivamente obtidas. A raiz é o valor de x para o qual f(x)=0. O gráfico permite observar crescimento, decrescimento, interceptos, simetrias e extremos.",
    example: "Em f(x)=2x+3, f(0)=3 e f(2)=7. A raiz resolve 2x+3=0, logo x=−3/2. Como o coeficiente angular é positivo, a função afim é crescente.",
    method: "Determine primeiro as restrições do domínio. Calcule pontos estratégicos, interceptos e raízes. Na quadrática ax²+bx+c, use Δ=b²−4ac e x_v=−b/(2a); se a>0 há mínimo, se a<0 há máximo."
  };
  if (/trigonom|seno|cosseno|tangente|triângulo/.test(t)) return {
    explanation: "A trigonometria relaciona ângulos e lados. No triângulo retângulo: sen θ = cateto oposto/hipotenusa; cos θ = cateto adjacente/hipotenusa; tg θ = cateto oposto/cateto adjacente. No círculo trigonométrico, seno corresponde à coordenada y e cosseno à coordenada x.",
    example: "Num triângulo 3-4-5, para o ângulo oposto ao lado 3: sen θ=3/5, cos θ=4/5 e tg θ=3/4.",
    method: "Desenhe a figura, marque o ângulo e identifique os lados em relação a ele. Memorize os ângulos notáveis 30°, 45° e 60° e observe o sinal conforme o quadrante."
  };
  if (/matriz|determinante|sistema linear/.test(t)) return {
    explanation: "Matriz organiza números em linhas e colunas. A multiplicação de matrizes exige que o número de colunas da primeira seja igual ao número de linhas da segunda. O determinante é definido para matrizes quadradas. Um sistema linear pode ter solução única, infinitas soluções ou nenhuma solução.",
    example: "No sistema x+y=7 e x−y=1, somando as equações: 2x=8, x=4; então y=3. A solução é o par (4,3).",
    method: "Confira dimensões antes de multiplicar. Para sistemas 2×2, use substituição, adição ou comparação. Pelo determinante, Δ≠0 indica solução única em sistema quadrado de coeficientes."
  };
  if (/geometr|área|perímetro|volume|pitágoras|circunfer|polígono|prisma|cilindro|cone|esfera/.test(t)) return {
    explanation: "Geometria plana estuda figuras em duas dimensões; geometria espacial trata sólidos. Perímetro mede o contorno, área mede a superfície e volume mede o espaço ocupado. No triângulo retângulo, a²=b²+c², com a como hipotenusa.",
    example: "Retângulo de 8 cm por 5 cm: perímetro=2(8+5)=26 cm e área=8×5=40 cm². Um cubo de aresta 3 cm tem volume 3³=27 cm³.",
    method: "Desenhe a figura e anote medidas e unidades. Diferencie cm, cm² e cm³. Divida figuras compostas em partes simples e confira se a fórmula corresponde à figura."
  };
  if (/sequência|progressão|pa\b|pg\b/.test(t)) return {
    explanation: "Sequência é uma lista ordenada segundo uma regra. Na progressão aritmética, a diferença entre termos consecutivos é constante: a_n=a_1+(n−1)r. Na geométrica, a razão entre termos consecutivos é constante: a_n=a_1·q^(n−1).",
    example: "PA 3,7,11,15 tem razão 4; o 10º termo é 3+9×4=39. PG 2,6,18 tem razão 3; o 5º termo é 2×3⁴=162.",
    method: "Calcule diferenças ou quocientes entre termos. Identifique o primeiro termo, a razão e a posição n antes de aplicar a fórmula."
  };
  if (/média|estatística|gráfico|tabela/.test(t)) return {
    explanation: "Estatística coleta, organiza, resume e interpreta dados. Média aritmética é soma dividida pela quantidade; mediana é o valor central após ordenar; moda é o valor mais frequente. Gráficos devem ser lidos com atenção a escala, unidade, legenda e período.",
    example: "Nos valores 2, 3, 3, 8, a média é 4, a mediana é 3 e a moda é 3. A média é puxada para cima pelo valor 8.",
    method: "Ordene os dados para encontrar mediana e moda. Em média ponderada, multiplique cada valor por seu peso e divida pela soma dos pesos. Nunca compare gráficos sem conferir escalas."
  };
  if (/lógica|proposição|conectivo|negação|implicação|equivalência/.test(t)) return {
    explanation: "Proposição é uma sentença declarativa que pode ser verdadeira ou falsa. Negação inverte o valor lógico. Conjunção (e) só é verdadeira quando ambas são; disjunção inclusiva (ou) é falsa apenas quando ambas são falsas; condicional p→q só é falsa quando p é verdadeira e q é falsa.",
    example: "A negação de “todos estudaram” é “pelo menos um não estudou”, e não “ninguém estudou”. A contrapositiva de p→q é ¬q→¬p e é logicamente equivalente à original.",
    method: "Traduza frases para símbolos, construa tabela-verdade e procure contraexemplo. Diferencie “ou” inclusivo de situações em que o enunciado estabelece exclusividade."
  };
  return null;
}

function portugueseUnit(title: string) {
  const t = lower(title);
  if (/ortograf|emprego das letras|acentua/.test(t)) return {
    explanation: "Ortografia é a convenção oficial de escrita. Estude relações entre fonema e grafema, emprego de letras, acentuação e casos que dependem da formação da palavra. A escrita correta nem sempre pode ser deduzida apenas pelo som.",
    example: "“Viagem” é substantivo e se escreve com g; “viajem” é forma verbal de viajar. “Mas” indica oposição; “mais” indica quantidade. O contexto gramatical decide a grafia.",
    method: "Monte pares de palavras que costumam ser confundidas, identifique a classe e a função de cada uma e revise acentuação por regra, não apenas por memória visual."
  };
  if (/sinônimo|antônimo/.test(t)) return {
    explanation: "Sinônimos têm sentidos próximos, mas raramente são intercambiáveis em todos os contextos. Antônimos expressam oposição. A escolha depende de registro, intensidade, contexto e combinação usual das palavras.",
    example: "“Casa” e “residência” podem ser sinônimos em muitos contextos; “alegre” e “triste” são antônimos. Substituir “econômico” por “barato” pode alterar a nuance.",
    method: "Teste a substituição dentro da frase. Verifique se preserva sentido, tom, regência e coerência."
  };
  if (/sentido próprio|figurado|semântica|ambiguidade|polissemia/.test(t)) return {
    explanation: "Sentido denotativo é o emprego literal; sentido conotativo é figurado e depende de associação contextual. Polissemia ocorre quando uma palavra apresenta sentidos relacionados. Ambiguidade admite mais de uma interpretação.",
    example: "“A temperatura caiu” pode ser literal; “a temperatura política caiu” usa sentido figurado. Em “vi o homem com o telescópio”, não fica claro quem estava com o instrumento.",
    method: "Observe o contexto, o gênero e o efeito pretendido. Em questões de sentido, substitua a expressão por uma paráfrase e veja se a ideia original permanece."
  };
  if (/figura/.test(t)) return {
    explanation: "Figuras de linguagem produzem efeitos expressivos. Metáfora estabelece comparação implícita; comparação explicita o elemento comparativo; metonímia substitui por relação de proximidade; personificação atribui ação humana a ser não humano; hipérbole exagera; eufemismo suaviza; ironia sugere sentido diferente ou oposto ao literal.",
    example: "“A cidade acordou” é personificação; “esperei uma eternidade” é hipérbole; “li Machado de Assis” pode ser metonímia, pois o autor representa a obra.",
    method: "Não classifique pela palavra isolada. Explique qual sentido literal foi deslocado e qual efeito foi criado no contexto."
  };
  if (/pontua/.test(t)) return {
    explanation: "Pontuação organiza a estrutura sintática e orienta a leitura. A vírgula separa elementos e orações em situações previstas, mas não deve separar sujeito e verbo nem verbo e complemento sem justificativa sintática. Ponto e vírgula marca separação intermediária; dois-pontos introduzem explicação, enumeração, fala ou citação.",
    example: "“Os candidatos que estudaram foram aprovados” restringe o grupo; “Os candidatos, que estudaram, foram aprovados” apresenta a informação como explicativa. A vírgula altera o sentido.",
    method: "Encontre primeiro sujeito, verbo e complementos. Depois analise intercalações, enumerações, orações coordenadas e subordinadas. Não use apenas a pausa da fala como regra."
  };
  if (/classe|substantivo|adjetivo|numeral|pronome|verbo|advérbio|preposição|conjunção|morfologia/.test(t)) return {
    explanation: "Classes gramaticais agrupam palavras por propriedades morfológicas e comportamentos sintáticos. Substantivo nomeia; adjetivo caracteriza; artigo determina; numeral quantifica/ordena; pronome retoma ou acompanha nomes; verbo exprime processo/estado; advérbio modifica verbo, adjetivo ou outro advérbio; preposição estabelece relação; conjunção conecta termos ou orações.",
    example: "Em “Aqueles dois alunos chegaram cedo”, “aqueles” é pronome demonstrativo, “dois” numeral, “alunos” substantivo, “chegaram” verbo e “cedo” advérbio.",
    method: "Classifique a palavra no contexto e depois determine sua função. Uma mesma forma pode pertencer a classes diferentes conforme o uso."
  };
  if (/sintaxe|oração|período|termos da oração|sujeito|predicado/.test(t)) return {
    explanation: "Sintaxe estuda as relações entre os termos e as orações. Na oração, identifique verbo ou locução verbal; depois localize sujeito, predicado, complementos verbais, complemento nominal, agente da passiva, adjuntos, aposto e vocativo. Período simples tem uma oração; composto tem duas ou mais.",
    example: "Em “Os alunos resolveram a questão”, “os alunos” é sujeito, “resolveram a questão” é predicado e “a questão” é objeto direto. Em “Precisa-se de voluntários”, o verbo é transitivo indireto e o sujeito é indeterminado.",
    method: "Localize o verbo primeiro. Pergunte quem pratica/sofre ou é caracterizado por ele; teste a regência; só então classifique os demais termos."
  };
  if (/concordância/.test(t)) return {
    explanation: "Concordância verbal ajusta o verbo ao sujeito em pessoa e número. Concordância nominal ajusta artigos, adjetivos, numerais e pronomes ao substantivo. A regra geral tem construções especiais, como sujeito composto, expressões partitivas, porcentagens e predicativos.",
    example: "“A turma chegou” (núcleo singular); “os alunos chegaram” (núcleo plural). “É proibida a entrada” concorda com o substantivo determinado; “É proibido entrada” pode ocorrer sem determinante, conforme a construção.",
    method: "Na concordância verbal, encontre o núcleo do sujeito, não apenas a palavra mais próxima do verbo. Na nominal, identifique qual substantivo o termo caracteriza ou determina."
  };
  if (/regência/.test(t)) return {
    explanation: "Regência trata da relação entre um termo regente e seu complemento, incluindo a preposição exigida. Verbos e nomes podem exigir preposições específicas. A regência interfere na construção sintática e na ocorrência de crase.",
    example: "“Assistir ao filme” (ver, no padrão tradicional); “obedecer às regras”; “preferir uma coisa a outra”. A preposição não deve ser escolhida apenas pela sonoridade.",
    method: "Memorize o termo regente junto com seu complemento e uma frase-modelo. Em questão de crase, verifique primeiro se o termo anterior exige a preposição a."
  };
  if (/colocação|próclise|ênclise|mesóclise/.test(t)) return {
    explanation: "Colocação pronominal estuda a posição dos pronomes oblíquos átonos. Próclise ocorre antes do verbo e é atraída por elementos como palavras negativas, pronomes relativos, conjunções subordinativas e certos advérbios; ênclise ocorre depois; mesóclise aparece no futuro do presente ou do pretérito em construções formais, quando não há fator de próclise.",
    example: "“Não me disseram” apresenta próclise por causa da negação. “Disseram-me a verdade” apresenta ênclise. “Dir-lhe-ei” é mesóclise.",
    method: "Procure primeiro palavras atrativas. Depois observe tempo verbal, posição do verbo e registro exigido pela questão."
  };
  if (/crase/.test(t)) return {
    explanation: "Crase é a fusão da preposição a com o artigo feminino a/as ou com certos pronomes iniciados por a. O acento grave marca essa fusão. Não é simplesmente um acento colocado antes de palavra feminina.",
    example: "“Vou à escola”: quem vai, vai a algum lugar; “escola” admite artigo a, ocorrendo a+a. “Começou a estudar” não tem crase antes de verbo. “Entreguei a ela” não recebe crase antes de pronome pessoal.",
    method: "Faça o teste: substitua o destino feminino por um masculino. Se resultar “ao”, há forte indicação de “à”. Confira também locuções femininas e casos proibidos/facultativos."
  };
  return null;
}

function englishUnit(title: string) {
  const t = lower(title);
  if (/substantivo|noun/.test(t)) return {
    explanation: "Nouns nomeiam pessoas, lugares, objetos, ideias e fenômenos. Podem ser countable (contáveis) ou uncountable (incontáveis), comuns ou próprios, concretos ou abstratos. O plural regular costuma receber -s ou -es, mas há plurais irregulares.",
    example: "one book / two books; one child / two children; some water (não se usa normalmente “a water” para a substância).",
    method: "Identifique se o substantivo pode ser contado individualmente. Isso determina o uso de many/few ou much/little e dos artigos."
  };
  if (/pronome|pronoun/.test(t)) return {
    explanation: "Pronouns substituem ou acompanham nomes e evitam repetição. Subject pronouns (I, you, he...) exercem função de sujeito; object pronouns (me, him...) recebem a ação; possessives indicam posse; reflexives retomam o sujeito; demonstratives apontam; relatives conectam orações.",
    example: "“Mary likes John. She likes him.” She retoma Mary como sujeito; him retoma John como objeto.",
    method: "Localize o referente e a função sintática do pronome. Confira pessoa, número, gênero quando aplicável e posição na frase."
  };
  if (/article|artigo/.test(t)) return {
    explanation: "The é artigo definido e aponta para algo identificável no contexto. A/an são indefinidos e introduzem um substantivo contável singular não especificado. A precede som consonantal; an precede som vocálico, não necessariamente letra vocálica.",
    example: "a university (som inicial /juː/); an hour (h mudo); the sun (referente único no contexto).",
    method: "Decida se o substantivo é singular contável e se o referente é específico. Escolha a/an pelo som inicial."
  };
  if (/adjetivo|advérbio|adjective|adverb/.test(t)) return {
    explanation: "Adjectives caracterizam substantivos e normalmente não variam em gênero ou número. Adverbs modificam verbos, adjetivos ou outros advérbios e podem indicar modo, tempo, frequência, lugar ou intensidade. Comparativos e superlativos expressam graus.",
    example: "“She is a careful driver” (careful caracteriza driver); “She drives carefully” (carefully modifica drives). Fast pode ser adjetivo ou advérbio conforme a frase.",
    method: "Pergunte o que a palavra modifica. Para comparativos, observe formas com -er/more; para superlativos, -est/most e as irregularidades."
  };
  if (/simple present|present simple/.test(t)) return {
    explanation: "Simple Present expressa hábitos, rotinas, fatos gerais e estados. Na terceira pessoa do singular, o verbo geralmente recebe -s/-es. Perguntas e negativas usam do/does, exceto com o verbo be e modais.",
    example: "She works every day. Does she work? She does not work on Sundays. Após does, o verbo principal volta à forma base.",
    method: "Procure advérbios de frequência e expressões de rotina. Não acrescente -s ao verbo principal em perguntas/negativas com does."
  };
  if (/present continuous/.test(t)) return {
    explanation: "Present Continuous é formado por am/is/are + verbo com -ing. Expressa ação em andamento, situação temporária e planos futuros já organizados em certos contextos.",
    example: "They are studying now. Forma negativa: They are not studying. Pergunta: Are they studying?",
    method: "Procure referência a agora ou período temporário. Diferencie de Simple Present, que costuma indicar hábito ou fato geral."
  };
  if (/past simple/.test(t)) return {
    explanation: "Past Simple descreve ação concluída em momento passado. Verbos regulares recebem -ed; irregulares têm formas próprias. Did forma perguntas e negativas com verbo principal na forma base.",
    example: "She visited Rio yesterday. Did she visit Rio? She didn't visit Rio. O verbo visit não fica no passado depois de did.",
    method: "Identifique marcadores como yesterday, last week e ago. Memorize os verbos irregulares mais frequentes."
  };
  if (/past continuous/.test(t)) return {
    explanation: "Past Continuous usa was/were + -ing para ação em progresso em determinado momento passado. Frequentemente aparece com Past Simple para ação interrompida ou evento pontual.",
    example: "I was studying when the phone rang. A atividade estava em andamento; o toque ocorreu como evento pontual.",
    method: "Observe when e while, mas interprete a relação temporal pelo contexto, não apenas pela conjunção."
  };
  if (/future|going to|will|shall/.test(t)) return {
    explanation: "Will costuma expressar decisão tomada no momento, previsão ou promessa. Be going to é comum para intenção prévia e previsão baseada em evidência presente. O uso real depende do contexto.",
    example: "I'll answer the phone (decisão imediata). Look at those clouds! It's going to rain (evidência).",
    method: "Procure intenção anterior, evidência, promessa ou decisão espontânea. Não trate as formas como equivalentes em todos os contextos."
  };
  if (/present perfect/.test(t)) return {
    explanation: "Present Perfect usa have/has + particípio passado. Relaciona passado e presente: experiência, resultado atual ou ação iniciada no passado que continua. Não costuma acompanhar tempo passado totalmente encerrado, como yesterday.",
    example: "I have lived here for five years (período que chega ao presente). I visited London in 2020 (tempo passado encerrado).",
    method: "Observe since, for, already, yet, ever e never. Diferencie duração iniciada no passado de evento situado em data concluída."
  };
  if (/modal|can|could|must|may|might|would|should|ought/.test(t)) return {
    explanation: "Modal verbs expressam capacidade, possibilidade, permissão, obrigação, conselho ou hipótese. São seguidos normalmente por verbo na forma base, sem to, com exceção de ought to e construções específicas.",
    example: "You must stop (obrigação); You should study (conselho); It may rain (possibilidade); She can swim (capacidade).",
    method: "Traduza o valor modal dentro da situação. Mustn't indica proibição; don't have to indica ausência de necessidade, não são sinônimos."
  };
  if (/imperative/.test(t)) return {
    explanation: "Imperative é usado para ordens, instruções, pedidos e conselhos. A forma afirmativa usa o verbo base; a negativa usa don't + verbo base. O sujeito you normalmente fica implícito.",
    example: "Open the door, please. Don't touch that. Let's go inclui o falante no convite.",
    method: "Reconheça o propósito comunicativo e diferencie ordem, instrução e convite pelo contexto e pela pontuação."
  };
  if (/gerund|infinitive/.test(t)) return {
    explanation: "Gerund é a forma -ing usada em funções nominais e após determinados verbos/preposições. Infinitive aparece como to + forma base ou bare infinitive após modais e alguns verbos. A escolha pode mudar o sentido.",
    example: "I enjoy reading (gerund); I want to read (infinitive); You must read (bare infinitive).",
    method: "Estude os verbos que selecionam gerund ou infinitive e memorize pares em que a escolha altera o significado, como stop doing / stop to do."
  };
  if (/phrasal/.test(t)) return {
    explanation: "Phrasal verbs combinam verbo e partícula (advérbio ou preposição), formando frequentemente um significado próprio. Alguns são separáveis; outros não. O objeto pronominal costuma ficar entre verbo e partícula nos separáveis.",
    example: "Turn on the light / Turn the light on / Turn it on. Look after the child não admite separação da mesma forma.",
    method: "Aprenda a expressão completa em contexto, com exemplo e transitividade. Evite traduzir cada partícula isoladamente."
  };
  if (/tag question/.test(t)) return {
    explanation: "Tag questions são pequenas perguntas ao final da frase para confirmar informação. Em geral, oração afirmativa recebe tag negativa e oração negativa recebe tag afirmativa. O auxiliar e o pronome devem corresponder ao sujeito e ao tempo.",
    example: "You are ready, aren't you? She doesn't work here, does she? I am late, aren't I?",
    method: "Localize auxiliar, polaridade e sujeito. Se não houver auxiliar, use do/does/did."
  };
  if (/preposition|preposição/.test(t)) return {
    explanation: "Prepositions estabelecem relações de tempo, lugar, direção, meio e complemento. In, on e at variam conforme escala e expressão: in para períodos/áreas, on para dias/superfícies e at para horários/pontos específicos, com várias expressões fixas.",
    example: "in July, on Monday, at 7 o'clock; in a room, on the table, at the station.",
    method: "Estude a preposição junto com a expressão e o verbo que a exige. A tradução literal do português frequentemente induz ao erro."
  };
  return null;
}

function historyUnit(title: string) {
  const t = lower(title);
  if (/indígena|povos originários/.test(t)) return {
    explanation: "Antes da colonização europeia, o território era habitado por povos diversos, com línguas, organizações políticas, economias, cosmologias e formas de ocupação próprias. Não existia uma única sociedade indígena homogênea. A colonização provocou guerras, deslocamentos, epidemias, escravização e transformações culturais, mas também houve resistência, negociação e permanência.",
    example: "Ao analisar um povo indígena, evite tratá-lo como representante de todos. Compare território, língua, organização social, relações de troca e estratégias de resistência.",
    method: "Use fontes arqueológicas, linguísticas e relatos críticos. Lembre que documentos coloniais expressam o olhar de seus autores e precisam ser contextualizados."
  };
  if (/pré-colonial/.test(t)) return {
    explanation: "O período pré-colonial (1500-1530, em periodização didática) foi marcado pela exploração do pau-brasil, escambo com grupos indígenas e presença de expedições de reconhecimento e guarda. A Coroa portuguesa ainda não implantara uma colonização sistemática comparável à posterior.",
    example: "O escambo envolvia troca de trabalho indígena por objetos europeus, mas as relações eram assimétricas e se transformaram com a expansão da ocupação e da violência colonial.",
    method: "Diferencie exploração econômica inicial, expedições guarda-costas e colonização efetiva a partir de 1530."
  };
  if (/colonial|açúcar|minera|capitanias|governo-geral|escravidão/.test(t)) return {
    explanation: "A colonização portuguesa articulou exploração econômica, ocupação territorial, controle político e evangelização. A produção açucareira utilizou latifúndio, monocultura, exportação e trabalho escravizado. A mineração deslocou o eixo econômico para o interior, ampliou a urbanização e intensificou o controle fiscal. A sociedade era hierarquizada, mas não imóvel: havia diferentes formas de trabalho, resistência e negociação.",
    example: "A mineração estimulou caminhos, vilas, comércio interno e fiscalização, além de deslocar população para a região das minas. Não significou o fim da economia açucareira.",
    method: "Relacione cada ciclo econômico a mão de obra, mercado, território, fiscalidade e grupos sociais. Evite explicar a colônia por uma única atividade."
  };
  if (/rebeli|nativista/.test(t)) return {
    explanation: "Rebeliões nativistas expressaram conflitos locais contra autoridades, monopólios, tributos ou políticas metropolitanas, sem necessariamente defender independência. É essencial distinguir reivindicações locais de projetos separatistas e emancipacionistas.",
    example: "Na Revolta de Beckman, no Maranhão, conflitos envolveram monopólio comercial e questões de abastecimento e trabalho indígena. O movimento não deve ser automaticamente classificado como projeto nacional de independência.",
    method: "Para cada movimento, registre local, período, grupos, causa imediata, reivindicação, liderança, repressão e resultado."
  };
  if (/independência|emancipa|conjuração|inconfidência|conjuração baiana/.test(t)) return {
    explanation: "Os movimentos pró-independência foram influenciados por ideias iluministas, crises fiscais, disputas locais e transformações atlânticas. Seus participantes tinham projetos distintos: alguns defendiam república, outros autonomia ou mudanças sociais mais amplas. A independência de 1822 resultou de processo político, não de um único episódio isolado.",
    example: "A Conjuração Baiana apresentou participação popular e reivindicações sociais mais amplas que a Inconfidência Mineira, cujos articuladores eram majoritariamente membros de elites locais.",
    method: "Compare composição social, objetivos, propostas políticas, escravidão, alcance e repressão de cada movimento."
  };
  if (/joanino|corte portuguesa/.test(t)) return {
    explanation: "A transferência da Corte portuguesa para o Rio de Janeiro em 1808 alterou o estatuto político e econômico da América portuguesa. A abertura dos portos, a criação de instituições e a elevação do Brasil a Reino Unido em 1815 fortaleceram a centralidade do Rio e prepararam tensões com a Revolução Liberal do Porto.",
    example: "A abertura dos portos rompeu o exclusivo comercial metropolitano, favorecendo o comércio direto com nações amigas, especialmente a Inglaterra.",
    method: "Relacione a vinda da Corte, medidas econômicas e administrativas, tratados, transformações urbanas e crise do Antigo Regime."
  };
  if (/primeiro reinado|constituição de 1824|confederação do equador/.test(t)) return {
    explanation: "O Primeiro Reinado (1822-1831) foi marcado pela construção do Estado independente, centralização política, conflitos entre imperador e grupos liberais, Constituição de 1824, Guerra da Cisplatina e crise econômica e política que culminou na abdicação.",
    example: "A Constituição de 1824 estabeleceu quatro poderes, incluindo o Moderador, atribuído ao imperador, elemento central da organização política imperial.",
    method: "Estude a tensão entre centralização e autonomia provincial, a participação política restrita e os fatores internos e externos da abdicação."
  };
  if (/regencial/.test(t)) return {
    explanation: "O Período Regencial (1831-1840) ocorreu durante a menoridade de D. Pedro II. Disputas sobre centralização e autonomia, instabilidade política e tensões sociais provocaram revoltas em diferentes regiões. O Ato Adicional de 1834 ampliou a descentralização, enquanto o Regresso Conservador retomou tendências centralizadoras.",
    example: "Cabanagem, Farroupilha, Balaiada, Sabinada e Revolta dos Malês tiveram contextos, grupos e objetivos diferentes. Não devem ser tratadas como uma revolta única.",
    method: "Compare região, composição social, reivindicações, duração, repressão e impacto de cada revolta."
  };
  if (/segundo reinado|paraguai|abolic|café/.test(t)) return {
    explanation: "O Segundo Reinado (1840-1889) combinou estabilidade institucional relativa, expansão cafeeira, escravidão, imigração, modernização desigual, conflitos regionais e Guerra do Paraguai. A abolição foi resultado de longa mobilização e resistência de pessoas escravizadas, movimentos sociais e disputas políticas.",
    example: "A Lei Eusébio de Queirós (1850) proibiu o tráfico transatlântico, mas não aboliu a escravidão. A Lei Áurea (1888) extinguiu juridicamente a escravidão sem promover ampla reparação ou integração social.",
    method: "Monte uma linha do tempo das leis abolicionistas e relacione economia cafeeira, trabalho, política externa e crise da monarquia."
  };
  if (/primeira república|república velha|coronelismo|café com leite/.test(t)) return {
    explanation: "A Primeira República (1889-1930) foi marcada pelo federalismo, poder das oligarquias estaduais, coronelismo, voto aberto e restrito, economia agroexportadora e conflitos sociais. A política dos governadores articulava apoio entre poderes estaduais e federal, sem eliminar disputas.",
    example: "Canudos e Contestado revelam conflitos envolvendo pobreza, religiosidade, terra e ação estatal. A Revolta da Vacina expressou também tensões urbanas e autoritarismo das reformas.",
    method: "Associe cada conflito à estrutura social, à forma de poder, à economia e às transformações urbanas ou rurais."
  };
  if (/vargas|estado novo|revolução de 1930/.test(t)) return {
    explanation: "A Era Vargas (1930-1945) reuniu centralização do Estado, industrialização, legislação trabalhista, nacionalismo econômico e diferentes regimes políticos. O Governo Provisório, o Constitucional e o Estado Novo tiveram características distintas. O Estado Novo foi ditatorial, com censura e repressão política.",
    example: "A legislação trabalhista ampliou direitos formais e também fortaleceu mecanismos de controle estatal sobre sindicatos e relações de trabalho.",
    method: "Separe fases de governo, Constituição de 1934, golpe de 1937, políticas econômicas, propaganda, repressão e contexto da Segunda Guerra."
  };
  if (/1945|1964|ditadura|redemocratização|1985|nova república/.test(t)) return {
    explanation: "O período republicano de 1945 em diante envolve redemocratização pós-Estado Novo, crise do populismo, golpe de 1964, ditadura militar, censura, repressão, crescimento econômico desigual, resistência política e transição democrática. A Nova República começa com a transição civil e a Constituição de 1988, enfrentando desafios econômicos, sociais e institucionais.",
    example: "A Constituição de 1988 ampliou direitos e reorganizou instituições democráticas após o regime autoritário. A redemocratização foi um processo com mobilização social, negociação política e permanências.",
    method: "Construa cronologia de governos e marcos constitucionais; diferencie autoritarismo, abertura política, transição e consolidação democrática."
  };
  return {
    explanation: "Estude o tema como processo histórico: identifique o contexto anterior, os grupos envolvidos, interesses, causas estruturais e imediatas, acontecimentos, consequências e permanências. A periodização é uma ferramenta de análise, não uma divisão natural do tempo.",
    example: "Ao analisar qualquer evento, compare o que mudou na política, na economia, na sociedade e na cultura e pergunte quem ganhou, quem perdeu e quais grupos ficaram de fora.",
    method: "Faça linha do tempo, quadro de causas/consequências e comparação entre interpretações. Evite anacronismo e explicações monocausais."
  };
}

function geographyUnit(title: string) {
  const t = lower(title);
  if (/clima|tempo atmosférico|vegetação|bioma|relevo|hidrografia|solo|espaço natural/.test(t)) return {
    explanation: "A geografia física analisa componentes naturais e suas interações. Clima é o comportamento médio da atmosfera ao longo de períodos extensos; tempo é a condição momentânea. Relevo, solo, água, vegetação e clima se influenciam e são transformados pela ação humana.",
    example: "O desmatamento pode alterar infiltração, erosão, umidade e biodiversidade. A retirada da cobertura vegetal não produz o mesmo efeito em todos os biomas, pois cada ambiente tem características próprias.",
    method: "Localize o fenômeno, identifique escala, fatores naturais, ação humana e impactos. Em mapas, leia título, legenda, orientação, escala e fonte."
  };
  if (/popula|demogra|migra|urban|cidade|espaço humano/.test(t)) return {
    explanation: "Geografia humana estuda distribuição populacional, estrutura etária, migrações, urbanização e desigualdades socioespaciais. Crescimento vegetativo é a diferença entre natalidade e mortalidade; crescimento total inclui saldo migratório. Urbanização é aumento da proporção da população urbana.",
    example: "Uma cidade pode crescer em população sem oferecer infraestrutura na mesma velocidade, gerando expansão periférica, deslocamentos longos, déficit habitacional e pressão sobre serviços.",
    method: "Leia pirâmides etárias, taxas e mapas considerando período e escala. Diferencie crescimento populacional, densidade demográfica e urbanização."
  };
  if (/econom|agric|indústr|energia|transporte|comércio|espaço econômico/.test(t)) return {
    explanation: "O espaço econômico resulta da distribuição das atividades produtivas, infraestrutura, tecnologia, trabalho e circulação. Agropecuária, indústria e serviços se articulam em cadeias produtivas e redes logísticas, com desigualdades regionais e impactos ambientais.",
    example: "A expansão de uma fronteira agrícola pode aumentar exportações e arrecadação, mas também pressionar terras, água, vegetação e comunidades locais.",
    method: "Relacione localização, recursos, mão de obra, mercado consumidor, transporte, tecnologia e políticas públicas. Evite reduzir uma região a uma única atividade."
  };
  if (/polític|territór|fronteira|estado|regionaliza|espaço político/.test(t)) return {
    explanation: "O espaço político envolve território, soberania, fronteiras, organização federativa, regionalização e relações de poder. Território não é apenas área física: envolve controle, identidade, normas e disputas.",
    example: "A federação brasileira distribui competências entre União, estados, Distrito Federal e municípios. As regiões do IBGE são recortes de análise e planejamento, não unidades federativas.",
    method: "Diferencie Estado, governo, nação e território; identifique escalas de poder e critérios de regionalização."
  };
  return {
    explanation: "Analise o fenômeno espacial em diferentes escalas, relacionando localização, distribuição, redes, agentes, processos históricos e impactos socioambientais. A paisagem é o aspecto visível; o espaço geográfico inclui também relações e processos que não são imediatamente visíveis.",
    example: "Um mapa temático pode mostrar concentração de renda, produção ou população. A leitura exige comparar legenda, escala, período e fonte.",
    method: "Pergunte onde ocorre, por que ali, como se distribui, quem participa, que fluxos o conectam e quais consequências produz."
  };
}

function musicUnit(title: string) {
  const t = lower(title);
  if (/compasso|unidade de tempo|unidade de compasso|fórmula de compasso/.test(t)) return {
    explanation: "Compasso organiza os pulsos em grupos recorrentes. A fórmula de compasso informa a organização métrica: o numerador indica quantas unidades métricas compõem o grupo e o denominador identifica a figura tomada como referência. Em compassos simples, cada tempo se divide normalmente em duas partes; nos compostos, em três. Compassos mistos ou alternados combinam organizações diferentes.",
    example: "Em 3/4 há três tempos com semínima como unidade de tempo; em 6/8 há dois tempos principais, cada um subdividido em três colcheias. A soma das figuras deve corresponder à duração do compasso.",
    method: "Some os valores das figuras, identifique a unidade indicada pelo denominador e agrupe as subdivisões. Marque os pulsos antes de executar."
  };
  if (/acento métrico|tempos fortes|tempo meio-forte/.test(t)) return {
    explanation: "Acento métrico é a organização recorrente de tempos fortes e fracos. O primeiro tempo costuma receber acento principal, mas o padrão varia conforme o compasso e pode ser alterado por síncopes, anacruses e articulação.",
    example: "No 4/4, o primeiro tempo é forte, o terceiro costuma ser meio-forte e o segundo e o quarto são fracos. No 3/4, o primeiro é forte e os demais fracos.",
    method: "Conte em voz alta e bata o pulso mantendo regularidade. Diferencie acento métrico estrutural de acento expressivo escrito na partitura."
  };
  if (/síncopa|contratempo|quiáltera/.test(t)) return {
    explanation: "Síncope desloca ou prolonga a acentuação para parte fraca do tempo ou tempo fraco, criando sensação de deslocamento. Contratempo articula som em parte fraca ou tempo fraco, com silêncio ou ausência de ataque no ponto forte. Quiáltera divide uma unidade em número diferente do habitual, como tercina.",
    example: "Três colcheias ocupando o tempo normalmente dividido em duas colcheias formam uma tercina. A síncope pode começar em parte fraca e prolongar o som sobre o tempo forte seguinte.",
    method: "Marque a pulsação regular, subdivida e identifique onde ocorre o ataque e onde o som se prolonga. Não confunda deslocamento de acento com simples nota fora do pulso."
  };
  if (/sustenido|bemol|bequadro|armadura|acidente/.test(t)) return {
    explanation: "Sustenido eleva a nota em um semitom; bemol abaixa em um semitom; dobrados alteram dois semitons; bequadro cancela alteração anterior. Armadura reúne alterações associadas à tonalidade e aparece no início do pentagrama; acidentes locais afetam a nota conforme as regras de duração do compasso.",
    example: "Fá sustenido está um semitom acima de fá natural. Dó bemol soa enarmonicamente como si natural no sistema temperado, embora a grafia e a função musical sejam diferentes.",
    method: "Leia a clave e a armadura antes das notas. Verifique acidentes locais, sua validade no compasso e a nota/oitava a que se aplicam."
  };
  if (/intensidade|metrônomo|andamento/.test(t)) return {
    explanation: "Dinâmica indica intensidade sonora, de pianissimo (pp) a fortissimo (ff), com sinais de crescendo e diminuendo. Andamento indica velocidade do pulso, frequentemente expressa por marcação metronômica. Termos como Largo, Andante, Moderato e Allegro indicam faixas expressivas de andamento.",
    example: "♩=80 indica 80 batidas por minuto tomando a semínima como referência. Crescendo significa aumentar gradualmente a intensidade, não acelerar automaticamente.",
    method: "Separe três dimensões: andamento (velocidade), dinâmica (intensidade) e articulação (modo de atacar/ligar sons)."
  };
  if (/escala|tetracórdio|graus/.test(t)) return {
    explanation: "Escala é uma sequência ordenada de notas. A escala maior segue o padrão de tons e semitons T-T-ST-T-T-T-ST. A escala menor natural segue T-ST-T-T-ST-T-T. Tetracórdio é um agrupamento de quatro notas organizado por intervalos, usado na construção e análise de escalas.",
    example: "Dó maior: dó-ré-mi-fá-sol-lá-si-dó, sem alterações. Seus graus são I tônica, II supertônica, III mediante, IV subdominante, V dominante, VI superdominante e VII sensível.",
    method: "Escreva primeiro os nomes das notas sem repetir letras; depois aplique o padrão intervalar com acidentes. Confira a armadura e a direção ascendente/descendente."
  };
  if (/intervalo|tom e semitom/.test(t)) return {
    explanation: "Intervalo é a distância entre duas alturas. A classificação numérica conta nomes de notas incluindo extremos; a qualidade depende da quantidade de tons e semitons. Intervalos podem ser melódicos ou harmônicos, ascendentes ou descendentes, simples ou compostos. A inversão troca a posição das notas e complementa a classificação numérica para nove.",
    example: "Dó a mi é terça maior; dó a fá é quarta justa; dó a sol é quinta justa. Uma terça maior invertida resulta em sexta menor.",
    method: "Conte primeiro a distância nominal, depois os semitons. Diferencie semitom diatônico (nomes de notas diferentes) de cromático (mesmo nome com alteração), conforme a grafia."
  };
  if (/som|série harmônica|conson|disson/.test(t)) return {
    explanation: "O som musical resulta de vibrações periódicas percebidas em altura, duração, intensidade e timbre. A frequência fundamental determina a altura percebida; os parciais ou harmônicos influenciam o timbre. Consonância e dissonância descrevem relações intervalares e sua estabilidade/tensão dentro de um contexto musical e histórico.",
    example: "Uma corda vibrando pode produzir frequência fundamental e parciais em múltiplos inteiros. Instrumentos diferentes tocando a mesma nota têm timbres distintos por causa da composição espectral e do envelope sonoro.",
    method: "Separe frequência, amplitude e espectro. Ao classificar intervalos, considere a tradição teórica adotada e a função musical, não apenas a impressão subjetiva."
  };
  if (/ornamento|apogiatura|mordente|trinado|grupeto|glissando|arpejo|portamento/.test(t)) return {
    explanation: "Ornamentos decoram a linha melódica e modificam a realização de notas principais. Apogiatura recebe acento expressivo e toma parte do valor da nota principal conforme estilo; mordente alterna rapidamente a nota principal com vizinha; trinado alterna rapidamente com nota superior; grupeto envolve a nota principal com vizinhas; glissando percorre continuamente as alturas; arpejo executa sucessivamente as notas de um acorde.",
    example: "No trinado, a nota escrita alterna rapidamente com a nota diatônica superior. No arpejo, as notas do acorde são tocadas em sequência em vez de simultaneamente.",
    method: "Identifique o símbolo, a nota principal, a direção do ornamento e o contexto estilístico. Não confunda glissando contínuo com sequência discreta de notas."
  };
  if (/acorde|três sons|invers/.test(t)) return {
    explanation: "Acorde de três sons é uma tríade formada por fundamental, terça e quinta. Pode ser maior, menor, aumentado ou diminuto conforme a qualidade das terças e da quinta. No estado fundamental, a fundamental está no baixo; na primeira inversão, a terça; na segunda, a quinta.",
    example: "Dó maior: dó-mi-sol. Primeira inversão: mi-sol-dó; segunda: sol-dó-mi. A inversão muda a disposição, não a identidade básica do acorde.",
    method: "Empilhe terças a partir da fundamental, conte intervalos e identifique a nota mais grave para determinar o estado."
  };
  return {
    explanation: "Estude o conceito pela definição, representação na partitura, função musical e relação com os demais elementos. Compare exemplos escritos e sonoros, observando altura, duração, intensidade, timbre, articulação e contexto.",
    example: "Construa um exemplo curto, escreva-o no pentagrama e explique o efeito produzido. Depois altere um elemento e compare o resultado.",
    method: "Faça leitura rítmica, leitura de notas e análise teórica separadamente antes de integrar as três habilidades."
  };
}

function nursingUnit(title: string) {
  const t = lower(title);
  if (/deontologia|ética|sigilo|responsabilidade|lei nº 7\.498|cofen/.test(t)) return {
    explanation: "O exercício da Enfermagem é regulado por lei, normas profissionais e princípios éticos. O técnico atua integrado à equipe, sob orientação e supervisão do enfermeiro, dentro das competências legais. Sigilo protege informações do paciente e admite exceções justificadas por dever legal, justa causa ou autorização, observadas as normas aplicáveis.",
    example: "Ao perceber uma informação clínica sensível, o profissional deve compartilhá-la apenas com quem participa legitimamente do cuidado, registrando e comunicando o necessário pelos canais institucionais.",
    method: "Estude cada norma pelo texto vigente: âmbito, profissionais alcançados, competências, proibições, deveres, sanções e exceções. Não use resoluções antigas como se fossem necessariamente vigentes."
  };
  if (/sinais vitais|pressão|temperatura|pulso|respira|oxigen/.test(t)) return {
    explanation: "Sinais vitais ajudam a avaliar funções fisiológicas e tendências clínicas. A aferição exige técnica adequada, equipamento calibrado, identificação do paciente, repouso quando indicado, registro do valor, unidade, horário e condições da medida. Um valor isolado deve ser interpretado junto ao quadro clínico e aos parâmetros institucionais.",
    example: "Uma pressão arterial deve ser medida com manguito adequado ao braço, paciente posicionado corretamente e sem conversa durante a aferição. Resultado inesperado deve ser reavaliado e comunicado conforme protocolo.",
    method: "Conheça técnica, fatores que alteram a medida, faixa de referência adotada pelo serviço e sinais de alerta. Não atrase comunicação de deterioração clínica."
  };
  if (/medicamento|farmacolog|cálculo|dose|via de administração/.test(t)) return {
    explanation: "Administração segura exige conferir prescrição, paciente, medicamento, dose, via, horário, registro, indicação e resposta, além de alergias, validade, diluição, compatibilidade e condições clínicas. Cálculos precisam manter unidades consistentes. O profissional deve respeitar competências, protocolos e supervisão.",
    example: "Se a prescrição indicar 500 mg e a apresentação disponível tiver 250 mg por comprimido, a quantidade matemática é 2 comprimidos. Isso não substitui conferência da prescrição, via, apresentação, paciente e autorização institucional.",
    method: "Escreva os dados com unidades, converta antes de calcular e faça estimativa de plausibilidade. Em dúvida, interrompa a administração e confirme com o enfermeiro/farmacêutico responsável."
  };
  if (/esteril|desinfec|assepsia|infecção|isolamento|precaução|higiene das mãos/.test(t)) return {
    explanation: "Prevenção de infecções envolve higiene das mãos, precauções padrão, uso adequado de equipamentos de proteção, limpeza, desinfecção, esterilização e processamento seguro de materiais. Desinfecção reduz microrganismos em objetos; esterilização elimina todas as formas microbianas viáveis, inclusive esporos, quando o processo é validado.",
    example: "Material crítico que penetra tecido estéril exige processamento compatível com esterilização. Material não crítico, em contato com pele íntegra, pode exigir limpeza e desinfecção conforme classificação e protocolo.",
    method: "Classifique o material pelo risco, siga fluxo limpo/sujo, respeite embalagem, indicador, rastreabilidade e validade. Precauções específicas dependem da via de transmissão."
  };
  if (/vacina|imuniza|rede de frio|pni/.test(t)) return {
    explanation: "Imunização estimula proteção individual e coletiva. Vacinas variam quanto à plataforma, esquema, idade, intervalo, conservação e contraindicações. Rede de frio mantém condições de temperatura e rastreabilidade desde armazenamento até administração. Calendários e notas técnicas podem ser atualizados pelo Ministério da Saúde.",
    example: "Antes de administrar, confira pessoa, vacina, dose, via, idade, intervalo, lote, validade, aspecto e condições de conservação. Registre a aplicação e oriente sobre eventos esperados e sinais que exigem avaliação.",
    method: "Use sempre o calendário e manual vigentes do PNI. Diferencie contraindicação verdadeira, precaução e falsa contraindicação; não memorize calendário sem data de referência."
  };
  if (/primeiros socorros|hemorragia|choque|queimadura|trauma|reanimação|rcp|convulsão|intoxica/.test(t)) return {
    explanation: "Em urgências, a prioridade é segurança da cena, avaliação inicial, acionamento do serviço de emergência e intervenções compatíveis com treinamento e protocolo. Reconheça risco imediato à vida, alterações de consciência, respiração e circulação. Não realize procedimentos invasivos fora da competência.",
    example: "Diante de pessoa inconsciente, verifique segurança, responsividade e respiração, peça ajuda e acione o serviço de emergência. Inicie manobras indicadas pelo protocolo e treinamento, sem atrasar o chamado.",
    method: "Estude algoritmos atuais de suporte básico de vida e protocolos locais. Diferencie conduta leiga, atuação do técnico e decisão clínica do enfermeiro/médico."
  };
  if (/gestante|parturiente|puérpera|recém-nascido|aleitamento|pediátric|materno-infantil/.test(t)) return {
    explanation: "A assistência materno-infantil considera as necessidades da gestante, parturiente, puérpera, recém-nascido e criança, com foco em acolhimento, vigilância, prevenção, vínculo, aleitamento e identificação precoce de sinais de risco. A conduta deve seguir protocolos atualizados e respeitar a atuação de cada profissional.",
    example: "No puerpério, observe sangramento, sinais vitais, dor, involução uterina conforme atribuição e protocolo, amamentação e estado emocional; alterações relevantes devem ser comunicadas prontamente.",
    method: "Organize o estudo por ciclo de vida: alterações esperadas, sinais de alerta, prevenção, cuidados, registro e encaminhamento."
  };
  if (/saúde pública|sus|tuberculose|hanseníase|diabetes|hipertensão|epidemi/.test(t)) return {
    explanation: "Saúde pública trabalha com promoção, prevenção, vigilância, tratamento e reabilitação em nível individual e coletivo. O SUS se orienta por universalidade, integralidade e equidade, com organização regionalizada e hierarquizada. A atenção básica coordena o cuidado e articula a rede.",
    example: "No acompanhamento de pessoa com hipertensão, o cuidado inclui aferição padronizada, adesão terapêutica, orientação, avaliação de risco, registro e encaminhamento quando necessário.",
    method: "Para cada agravo, estude agente/causa, transmissão, sinais, diagnóstico, prevenção, vigilância, tratamento e papel da equipe. Use protocolos oficiais atuais."
  };
  if (/anatomia|fisiologia|sistema cardiovascular|respiratório|digestivo|urinário|nervoso|endócrino/.test(t)) return {
    explanation: "Anatomia descreve estruturas; fisiologia explica seu funcionamento. Estude cada sistema relacionando órgãos, localização, função, mecanismos de regulação e sinais de alteração. A compreensão normal é pré-requisito para reconhecer manifestações de doença.",
    example: "O sistema cardiovascular transporta sangue por coração e vasos. Alterações de débito cardíaco e resistência vascular podem modificar perfusão e pressão arterial.",
    method: "Faça mapas órgão → função → mecanismo → sinal clínico. Relacione sistemas, pois alterações raramente ficam isoladas."
  };
  return {
    explanation: "Organize o assunto em fundamento científico, finalidade do cuidado, avaliação, planejamento, execução segura, registro e reavaliação. Diferencie o que o técnico pode executar, o que exige supervisão e o que é decisão privativa de outro profissional.",
    example: "Antes de qualquer cuidado, confirme identidade, explique o procedimento, preserve privacidade, higienize as mãos, avalie riscos, execute conforme protocolo e registre o resultado.",
    method: "Use sempre protocolos institucionais e fontes oficiais atualizadas. Em situações reais, a aula não substitui treinamento, supervisão ou avaliação clínica."
  };
}

function lawUnit(subjectName: string, title: string) {
  const t = lower(title);
  const admin = /administrativo/.test(lower(subjectName));
  if (/princípio/.test(t) || /princípios/.test(t)) return {
    explanation: "Princípios são normas que orientam interpretação e atuação administrativa. No art. 37 da Constituição, a Administração direta e indireta observa legalidade, impessoalidade, moralidade, publicidade e eficiência (LIMPE). Outros princípios, como motivação, razoabilidade, proporcionalidade, continuidade, segurança jurídica e autotutela, são desenvolvidos pela Constituição, legislação e jurisprudência.",
    example: "Uma decisão que favorece pessoa específica sem critério público pode violar impessoalidade. A divulgação de dados pessoais, por outro lado, deve respeitar transparência e proteção legal da intimidade.",
    method: "Para cada princípio, registre fundamento, conteúdo, exemplo, limite e diferença em relação aos demais. Não trate princípios como palavras intercambiáveis."
  };
  if (/ato administrativo/.test(t) || /elementos do ato|atributos/.test(t)) return {
    explanation: "Ato administrativo é manifestação da Administração, ou de quem exerça função administrativa, sob regime de direito público e destinada a produzir efeitos jurídicos. Analise competência, finalidade, forma, motivo e objeto. Atributos tradicionalmente estudados incluem presunção de legitimidade/veracidade, imperatividade e autoexecutoriedade, esta última não presente em todos os atos.",
    example: "Uma multa exige autoridade competente, finalidade pública, forma e procedimento adequados, motivo comprovado e objeto permitido. A ausência de requisito essencial pode comprometer a validade.",
    method: "Resolva casos verificando cada elemento separadamente. Diferencie anulação (ilegalidade) de revogação (mérito, nos limites legais) e examine possibilidade de convalidação."
  };
  if (/poder administrativo|poder de polícia|poder hierárquico|poder disciplinar|poder regulamentar/.test(t)) return {
    explanation: "Poderes administrativos são instrumentos jurídicos para cumprir funções públicas, sempre limitados pela lei e pelos direitos fundamentais. Poder hierárquico organiza e distribui funções; disciplinar apura infrações e aplica sanções a sujeitos vinculados; regulamentar expede atos normativos secundários; polícia condiciona ou restringe direitos em benefício de interesses públicos, dentro dos limites legais.",
    example: "A chefia pode distribuir tarefas no âmbito hierárquico, mas não pode criar sanção sem base normativa nem usar competência para finalidade pessoal.",
    method: "Identifique fundamento, destinatário, finalidade, limites, atributos e controle. Excesso e desvio de poder são formas de abuso."
  };
  if (/organização administrativa|administração pública|descentralização|desconcentração|órgãos/.test(t)) return {
    explanation: "Administração Pública em sentido subjetivo/orgânico identifica pessoas e órgãos que exercem a função administrativa; em sentido objetivo/material, identifica a própria atividade administrativa. Desconcentração distribui competências dentro da mesma pessoa jurídica; descentralização transfere execução ou titularidade nos termos legais a outra pessoa ou delegatário.",
    example: "A criação de departamentos dentro de um ministério é desconcentração. A instituição de autarquia por lei cria pessoa jurídica da Administração indireta, caracterizando descentralização.",
    method: "Pergunte se surgiu outra pessoa jurídica, quem é titular da atividade, qual o vínculo de controle e se há hierarquia ou tutela/vinculação."
  };
  if (/processo administrativo|contraditório|ampla defesa|pad/.test(t)) return {
    explanation: "Processo administrativo é sequência juridicamente organizada de atos voltados à decisão administrativa. Deve observar legalidade, finalidade, motivação, razoabilidade, proporcionalidade, contraditório e ampla defesa quando houver litigantes ou acusados, além das normas específicas aplicáveis.",
    example: "Em processo disciplinar, o servidor deve conhecer a imputação, ter oportunidade de produzir defesa e provas e receber decisão motivada, observadas as regras legais.",
    method: "Estude fases, competência, prazos, intimação, instrução, decisão, recurso e revisão. Identifique qual lei rege o ente e o procedimento."
  };
  if (/agente público|servidor/.test(t)) return {
    explanation: "Agente público é expressão ampla para quem exerce função pública, ainda que temporariamente ou sem remuneração, conforme o regime jurídico aplicável. As categorias incluem agentes políticos, servidores estatutários, empregados públicos, temporários e particulares em colaboração, entre outras classificações doutrinárias.",
    example: "Um mesário convocado exerce função pública temporária, embora não seja servidor efetivo. Um empregado de empresa estatal possui vínculo celetista, sem deixar de se submeter a regras públicas específicas.",
    method: "Diferencie vínculo, forma de investidura, regime, atribuições e responsabilidade. Não confunda cargo, emprego e função pública."
  };
  if (/constituição|art\. 5|art\. 42|art\. 144|art\. 125/.test(t)) return {
    explanation: "A Constituição é a norma superior do ordenamento. Em provas, a leitura deve ser literal e sistemática: identifique o sujeito da norma, o verbo, as condições, as exceções, a competência e a relação com outros dispositivos. O art. 5º reúne direitos e garantias fundamentais; os arts. 42 e 144 tratam, respectivamente, dos militares dos estados/DF e da segurança pública; o art. 125 disciplina a organização da Justiça estadual.",
    example: "Ao ler um dispositivo de competência, destaque quem exerce a atribuição e em quais condições. Não transfira competência de um órgão para outro por semelhança de nomes.",
    method: "Leia o texto constitucional vigente, marque caput, incisos, parágrafos e remissões. Resolva questões literais e casos de aplicação sem substituir o texto por resumos."
  };
  if (/lei|decreto|pacto|declaração|convenção|estatuto|código|resolução/.test(t)) return {
    explanation: "O estudo de legislação deve partir do texto normativo vigente e do recorte exato indicado no edital. Identifique objeto, âmbito de aplicação, destinatários, conceitos, competências, direitos, deveres, procedimentos, prazos, sanções e exceções. Uma lei pode ter sido alterada, regulamentada ou parcialmente revogada.",
    example: "Ao estudar um artigo, transforme-o em perguntas: quem está sujeito à norma? O que deve, pode ou não pode fazer? Em qual situação? Há prazo? Existe exceção? Qual consequência está prevista?",
    method: "Consulte versão consolidada em fonte oficial, registre a data da consulta e confira alterações posteriores. Não memorize numeração ou redação com base em apostila sem verificar a norma."
  };
  if (/crime|pena|penal|tortura|abuso de autoridade|hediondo|ação penal/.test(t)) return {
    explanation: "No Direito Penal, a análise parte do princípio da legalidade e da lei vigente ao tempo do fato, observadas as regras de aplicação da lei penal no tempo e no espaço. Para o crime, examine tipicidade, ilicitude e culpabilidade, além de sujeitos, conduta, resultado, nexo causal e elemento subjetivo quando pertinentes.",
    example: "Para distinguir dolo e culpa, verifique se houve vontade e consciência dos elementos do tipo ou violação do dever objetivo de cuidado com resultado previsível nos termos legais. A conclusão depende dos fatos e do tipo penal.",
    method: "Leia o tipo legal, destaque verbo, objeto, sujeito, elemento subjetivo, qualificadoras e causas de aumento/diminuição. Diferencie consumação, tentativa, desistência voluntária e arrependimento eficaz."
  };
  if (/inquérito|prova|busca|apreensão|processo penal|juiz|ministério público/.test(t)) return {
    explanation: "O Processo Penal organiza investigação, acusação, defesa, produção de provas e julgamento, sob garantias constitucionais. O inquérito é procedimento investigatório pré-processual e não se confunde com a ação penal. Provas devem ser obtidas e produzidas conforme a Constituição e o CPP, com atenção à licitude, contraditório e cadeia de custódia quando aplicável.",
    example: "A cadeia de custódia documenta o percurso do vestígio desde o reconhecimento até o descarte, permitindo rastrear coleta, acondicionamento, transporte, recebimento e análise.",
    method: "Localize a fase, o sujeito processual, a competência e a regra aplicável. Diferencie elemento informativo de prova judicializada e estude exceções previstas em lei."
  };
  if (/direitos humanos|declaração universal|pacto|refugi|imigr|tortura|tribunal penal|uso dos instrumentos/.test(t)) return {
    explanation: "Direitos Humanos protegem a dignidade e limitam o exercício do poder. Estude titularidade, universalidade, indivisibilidade, interdependência, deveres de respeitar, proteger e promover, instrumentos nacionais e internacionais e mecanismos de controle. Em segurança pública, legalidade, necessidade, proporcionalidade, prestação de contas e proteção da vida são centrais.",
    example: "Uma intervenção estatal deve ter base legal, finalidade legítima e uso proporcional dos meios. A existência de uma finalidade pública não autoriza tratamento cruel, discriminatório ou arbitrário.",
    method: "Diferencie declaração, tratado, Constituição e lei. Estude status e incorporação dos tratados no Brasil e confira o dispositivo específico do edital."
  };
  return {
    explanation: "Estude o instituto com base no texto legal e na doutrina compatível com o nível da prova. Identifique conceito, fundamento, requisitos, sujeitos, procedimento, efeitos, exceções e formas de controle. Compare institutos próximos para evitar confusão em alternativas.",
    example: "Transforme a regra em um caso hipotético e verifique passo a passo se os requisitos estão presentes. Se faltar um elemento legal, explique por que a consequência não se aplica.",
    method: "Use legislação consolidada, fichas de artigos e questões. Em caso de divergência, priorize o texto vigente e a orientação jurisprudencial aplicável ao edital."
  };
}

function genericUnit(subject: string, title: string) {
  return {
    explanation: "O item do edital exige domínio de “" + title + "”. Comece delimitando exatamente o conceito e sua finalidade dentro de " + subject + ". Identifique os termos técnicos, as partes que compõem o assunto, as classificações aceitas e as relações com os tópicos anteriores e posteriores. Não basta reconhecer o nome: é necessário explicar o mecanismo e justificar sua aplicação.",
    example: "Construa um caso simples em que “" + title + "” apareça. Identifique os dados relevantes, explique qual conceito está sendo usado, descreva as etapas do raciocínio e conclua. Depois modifique uma condição do caso e observe se a resposta muda.",
    method: "Faça uma ficha com: definição precisa; elementos; classificação; regra geral; exceções; exemplo; conceito parecido; erro comum; e uma questão autoral. Revise a ficha sem consultar o material."
  };
}

function explainUnit(subject: Subject, title: string) {
  const name = lower(subject.name);
  return mathUnit(title) && /matemática/.test(name) ? mathUnit(title)!
    : portugueseUnit(title) && /português/.test(name) ? portugueseUnit(title)!
    : englishUnit(title) && /inglês/.test(name) ? englishUnit(title)!
    : historyUnit(title) && /história/.test(name) ? historyUnit(title)!
    : geographyUnit(title) && /geografia/.test(name) ? geographyUnit(title)!
    : musicUnit(title) && /musical/.test(name) ? musicUnit(title)!
    : nursingUnit(title) && /enfermagem/.test(name) ? nursingUnit(title)!
    : lawUnit(subject.name, title);
}

function hardQuestions(subject: Subject, unit: { code: string; title: string }, guide: { explanation: string; example: string; method: string }) {
  const name = lower(subject.name);
  const isMath = /matemática/.test(name);
  const isLanguage = /português|inglês/.test(name);
  const isLaw = /direito|legislação|humanos/.test(name);
  const isHealth = /enfermagem/.test(name);
  const basis = isMath
    ? "Apresente a propriedade que autoriza cada transformação, explicite as condições de validade, desenvolva os cálculos sem saltos e faça uma verificação independente do resultado."
    : isLanguage
      ? "Sustente a interpretação com marcas linguísticas precisas, diferencie informação explícita de inferência e explique por que uma leitura alternativa plausível não se sustenta no contexto."
      : isLaw
        ? "Identifique o fundamento normativo pertinente, os elementos do caso, a regra, a exceção eventualmente aplicável e a consequência. Não atribua ao texto legal conteúdo que ele não contém."
        : isHealth
          ? "Organize a resposta por avaliação, risco, segurança, competência profissional, comunicação e registro. Diferencie princípio geral de conduta que depende de protocolo e supervisão."
          : "Construa uma cadeia argumentativa explícita entre evidência, conceito, causa ou mecanismo e conclusão; diferencie correlação, condição necessária e condição suficiente quando pertinente.";
  const questions = [
    {
      title: "Questão 1 · Inferência e condição-limite",
      prompt: "Um caso apresenta os seguintes dados: " + guide.example + " Considere, porém, que uma das condições inicialmente pressupostas foi alterada, sem que os demais dados tenham sido modificados. Analise se a conclusão original continua necessariamente válida para **" + unit.title + "**. Delimite o que decorre dos dados, o que depende de uma hipótese adicional e qual informação seria indispensável para fechar o raciocínio."
    },
    {
      title: "Questão 2 · Discriminação conceitual",
      prompt: "Dois candidatos analisam uma situação relacionada a **" + unit.title + "**. O primeiro aplica a regra de maneira ampla, tratando como equivalentes situações apenas semelhantes; o segundo restringe a aplicação aos elementos que efetivamente definem o conceito. Formule o critério técnico que permite decidir entre as duas abordagens. Em seguida, apresente um contraexemplo capaz de invalidar uma resposta baseada apenas na semelhança superficial."
    },
    {
      title: "Questão 3 · Transferência e justificativa",
      prompt: "Uma questão inédita combina **" + unit.title + "** com outro conteúdo da mesma matéria e inclui uma informação acessória destinada a desviar a atenção do candidato. Explique como separar dados relevantes e irrelevantes, qual sequência de análise deve ser seguida e como justificar uma conclusão sem pressupor fatos não apresentados. Inclua uma hipótese em que a resposta mudaria."
    }
  ];
  return questions.map((q, i) => "**" + q.title + "**\n\n" + q.prompt + "\n\n**Padrão de resposta exigido:** " + basis + " A resposta deve ainda citar a pista decisiva do enunciado, explicitar a etapa de raciocínio e afastar pelo menos uma interpretação concorrente.").join("\n\n");
}

function makeMcq(
  id: string,
  prompt: string,
  correct: string,
  distractors: string[],
  explanation: string,
  variant: number,
): { id: string; prompt: string; options: string[]; answer: number; explanation: string } {
  const choices = [correct, ...distractors.slice(0, 3)];
  const shift = variant % choices.length;
  const options = choices.slice(shift).concat(choices.slice(0, shift));
  return { id, prompt, options, answer: options.indexOf(correct), explanation };
}

function topicQuestionSet(subject: Subject, unit: { code: string; title: string }, guide: { explanation: string; example: string; method: string }) {
  const title = clean(unit.title);
  const t = lower(title);
  const subjectName = lower(subject.name);
  const math = /matemática/.test(subjectName);
  const portuguese = /português/.test(subjectName);
  const english = /inglês/.test(subjectName);
  const history = /história/.test(subjectName);
  const geography = /geografia/.test(subjectName);
  const music = /musical/.test(subjectName);
  const nursing = /enfermagem/.test(subjectName);
  const law = /direito|legislação|humanos|penal|processo/.test(subjectName);
  const items: { prompt: string; correct: string; wrong: string[]; why: string }[] = [];
  const add = (prompt: string, correct: string, wrong: string[], why: string) => items.push({ prompt, correct, wrong, why });

  if (math && /porcent|juros/.test(t)) {
    add("Um equipamento custa R$ 240. Recebe desconto de 15% e, sobre o preço já reduzido, incide acréscimo de 10%. Qual é o preço final?", "R$ 224,40", ["R$ 228,00", "R$ 216,00", "R$ 240,00"], "Primeiro: 240 × 0,85 = 204. Depois: 204 × 1,10 = 224,40. Percentuais sucessivos incidem sobre bases diferentes; não se somam nem se anulam diretamente.");
    add("Um capital de R$ 1.500 é aplicado a juros simples de 2% ao mês durante 5 meses. Qual é o montante?", "R$ 1.650", ["R$ 1.575", "R$ 1.653,06", "R$ 1.800"], "J = C·i·t = 1.500 × 0,02 × 5 = R$ 150. Montante = capital + juros = R$ 1.650. A fórmula de juros simples não capitaliza juros.");
    add("Uma aplicação rende 10% ao ano, em regime composto, durante dois anos. Qual fator multiplica o capital inicial?", "1,21", ["1,20", "1,10", "1,11"], "Em juros compostos, M = C(1+i)^t. O fator é 1,1² = 1,21. O segundo rendimento incide também sobre os juros acumulados.");
  } else if (math && /razão|proporção|regra de três|grandeza/.test(t)) {
    add("Seis trabalhadores, com produtividade idêntica, concluem um serviço em 12 dias. Mantidas as condições, quanto tempo levariam 8 trabalhadores?", "9 dias", ["16 dias", "10 dias", "14 dias"], "A relação entre número de trabalhadores e tempo é inversamente proporcional: 6 × 12 = 8 × x. Logo, x = 72/8 = 9 dias.");
    add("Uma receita para 4 pessoas usa 300 g de farinha. Mantida a proporção, quanto será necessário para 10 pessoas?", "750 g", ["600 g", "720 g", "900 g"], "A quantidade de farinha é diretamente proporcional ao número de pessoas: 300/4 = 75 g por pessoa; 75 × 10 = 750 g.");
    add("Em um mapa de escala 1:50.000, uma distância mede 3,6 cm. Qual é a distância real?", "1,8 km", ["180 m", "18 km", "500 m"], "Cada centímetro representa 50.000 cm. Então 3,6 × 50.000 = 180.000 cm = 1.800 m = 1,8 km. A conversão de unidades é parte da solução.");
  } else if (math && /probabilidade condicional/.test(t)) {
    add("Sabendo que P(A∩B)=0,18 e P(B)=0,30, qual é P(A|B)?", "0,6", ["0,12", "0,48", "1,67"], "P(A|B)=P(A∩B)/P(B)=0,18/0,30=0,6. A condição B restringe o espaço de referência.");
    add("Uma urna tem 5 bolas brancas e 3 pretas. Uma bola é retirada e sabe-se que ela não é preta. Qual é a probabilidade de ser branca?", "1", ["5/8", "3/8", "1/2"], "A informação de que não é preta elimina as três bolas pretas do espaço amostral. Restam apenas as cinco brancas; a probabilidade condicional é 5/5=1.");
    add("Qual situação altera a probabilidade condicional de uma segunda retirada?", "A primeira retirada ocorre sem reposição.", ["A primeira retirada ocorre com reposição.", "Os eventos são realizados em experimentos independentes.", "O espaço amostral permanece inalterado."], "Sem reposição, o resultado da primeira retirada modifica a composição da urna e, portanto, o espaço amostral e a probabilidade da segunda.");
  } else if (math && /probabilidade da união|união de dois eventos/.test(t)) {
    add("Se P(A)=0,4, P(B)=0,35 e P(A∩B)=0,15, qual é P(A∪B)?", "0,60", ["0,75", "0,90", "0,20"], "P(A∪B)=P(A)+P(B)−P(A∩B)=0,4+0,35−0,15=0,60. A interseção é subtraída para não ser contada duas vezes.");
    add("Se A e B são mutuamente exclusivos, então:", "P(A∩B)=0.", ["P(A∪B)=0.", "P(A)=P(B) necessariamente.", "P(A|B)=1 em qualquer situação."], "Eventos mutuamente exclusivos não podem ocorrer simultaneamente. Portanto, sua interseção é vazia e tem probabilidade zero.");
    add("Dois eventos independentes têm P(A)=0,5 e P(B)=0,2. Qual é P(A∩B)?", "0,10", ["0,70", "0,30", "0,25"], "Para eventos independentes, P(A∩B)=P(A)×P(B)=0,5×0,2=0,10.");
  } else if (math && /experimentos binomiais|eventos sucessivos|binomial/.test(t)) {
    add("Em 4 tentativas independentes, cada uma com probabilidade de sucesso 0,5, qual é a probabilidade de obter exatamente 2 sucessos?", "3/8", ["1/4", "1/2", "1/8"], "P(X=2)=C(4,2)(0,5)²(0,5)²=6/16=3/8. A distribuição binomial exige número fixo de tentativas independentes e probabilidade constante.");
    add("Qual condição é necessária para um modelo binomial clássico?", "Número fixo de tentativas independentes, dois resultados possíveis por tentativa e probabilidade de sucesso constante.", ["Tentativas dependentes e probabilidade variável.", "Número ilimitado de resultados por tentativa.", "Ausência de definição de sucesso."], "O modelo binomial supõe n fixo, independência, dois resultados por ensaio e probabilidade p constante.");
    add("Em um experimento binomial com n=5 e p=0,2, qual é o valor esperado de sucessos?", "1", ["0,2", "2,5", "4"], "A esperança da binomial é E(X)=n·p=5×0,2=1.");
  } else if (math && /probabilidade/.test(t)) {
    add("Dois dados honestos são lançados. Qual é a probabilidade de a soma ser 8?", "5/36", ["1/6", "1/9", "7/36"], "Há 36 pares ordenados equiprováveis. A soma 8 ocorre em (2,6), (3,5), (4,4), (5,3) e (6,2): cinco casos favoráveis.");
    add("Uma urna contém 4 bolas vermelhas e 3 azuis. Retiram-se duas bolas sucessivamente, sem reposição. Qual é a probabilidade de ambas serem vermelhas?", "2/7", ["4/7", "1/3", "8/49"], "A probabilidade é 4/7 na primeira retirada e 3/6 na segunda, dado que a primeira foi vermelha. Produto: 4/7 × 3/6 = 2/7. Sem reposição, o espaço e as probabilidades mudam.");
    add("Se P(A)=0,37, qual é a probabilidade do evento complementar de A?", "0,63", ["0,37", "1,37", "0,073"], "Eventos complementares particionam o espaço amostral. Portanto, P(Aᶜ)=1−P(A)=1−0,37=0,63.");
  } else if (math && /conjunto|união|interseção|complementar|subconjunto/.test(t) && !/números naturais|números inteiros|números racionais|números reais/.test(t)) {
    add("Em um grupo de 40 pessoas, 23 estudam Inglês, 19 estudam Espanhol e 8 estudam ambos. Quantas não estudam nenhum dos dois idiomas?", "6", ["8", "14", "10"], "Pela inclusão-exclusão, |I∪E|=23+19−8=34. Logo, 40−34=6 pessoas não estudam nenhum dos dois.");
    add("Se A={1,2,3,4} e B={3,4,5}, qual é A−B?", "{1,2}", ["{3,4}", "{1,2,5}", "{1,2,3,4,5}"], "A−B contém os elementos que pertencem a A e não pertencem a B. Os elementos 3 e 4 são retirados, restando {1,2}.");
    add("Se A está contido em B, qual afirmação é necessariamente verdadeira?", "Todo elemento de A também pertence a B.", ["Todo elemento de B pertence a A.", "A e B são necessariamente iguais.", "A interseção de A e B é vazia."], "A inclusão A⊆B significa que não existe elemento de A fora de B. Não exige que B esteja contido em A nem que os conjuntos sejam iguais.");
  } else if (math && /média|estatística|tabela|tendência central|dispersão|pesquisa estatística|representação gráfica|tabelas e gráficos/.test(t)) {
    add("As notas de cinco alunos são 4, 6, 6, 8 e 16. Qual é a mediana?", "6", ["8", "7,2", "16"], "Os dados já estão em ordem. Como há cinco valores, a mediana é o terceiro: 6. A média seria 8, mostrando como um valor extremo pode puxá-la.");
    add("Um conjunto tem média 12 em 5 observações. Ao incluir uma sexta observação igual a 18, qual passa a ser a média?", "13", ["12,5", "14", "15"], "A soma inicial é 5 × 12 = 60. Com 18, a soma é 78. Dividindo por 6, a nova média é 13.");
    add("Em um gráfico, a escala vertical começa em 90 e termina em 100, mas o eixo não mostra o zero. Qual cuidado é essencial?", "A escala truncada pode ampliar visualmente diferenças pequenas.", ["A escala torna todos os valores inválidos.", "A diferença visual corresponde necessariamente à diferença percentual.", "O gráfico deve ser lido como se começasse em zero."], "O truncamento do eixo pode exagerar a percepção visual da variação. É preciso ler valores, intervalos e escala antes de comparar.");
  } else if (math && /medidas de tempo/.test(t)) {
    add("Uma atividade começou às 8h35 e terminou às 11h20. Qual foi sua duração?", "2h45min", ["2h35min", "3h15min", "2h55min"], "De 8h35 a 10h35 decorrem 2 horas; de 10h35 a 11h20 decorrem 45 minutos. Total: 2h45min.");
    add("Quantos segundos existem em 2h15min?", "8.100 segundos", ["7.500 segundos", "8.000 segundos", "9.000 segundos"], "2h15min=135 minutos. 135×60=8.100 segundos.");
    add("Um cronômetro registra 1h48min. Esse intervalo corresponde a quantos minutos?", "108 minutos", ["148 minutos", "98 minutos", "118 minutos"], "Uma hora equivale a 60 minutos. Portanto, 60+48=108 minutos.");
  } else if (math && /comprimento/.test(t)) {
    add("Converta 3,75 km em metros.", "3.750 m", ["375 m", "37.500 m", "3.075 m"], "1 km=1.000 m. Logo, 3,75×1.000=3.750 m.");
    add("Uma fita de 2,4 m é cortada em pedaços de 30 cm. Quantos pedaços completos são obtidos?", "8", ["6", "7", "9"], "2,4 m=240 cm. 240÷30=8 pedaços.");
    add("Quantos centímetros correspondem a 0,08 km?", "8.000 cm", ["800 cm", "80.000 cm", "800.000 cm"], "0,08 km=80 m. Como 1 m=100 cm, são 8.000 cm.");
  } else if (math && /superfície/.test(t)) {
    add("Converta 2,5 m² em cm².", "25.000 cm²", ["250 cm²", "2.500 cm²", "250.000 cm²"], "1 m²=(100 cm)²=10.000 cm². Então 2,5×10.000=25.000 cm².");
    add("Um piso retangular mede 4 m por 350 cm. Qual é a área em m²?", "14 m²", ["140 m²", "1,4 m²", "12 m²"], "350 cm=3,5 m. A área é 4×3,5=14 m². As unidades devem ser compatibilizadas antes da multiplicação.");
    add("Ao converter 1 m² para dm², o fator de conversão é:", "100", ["10", "1.000", "1.000.000"], "Como 1 m=10 dm, ao converter área o fator é elevado ao quadrado: 10²=100 dm².");
  } else if (math && /capacidade/.test(t)) {
    add("Uma garrafa contém 1,75 L. Quantos mililitros isso representa?", "1.750 mL", ["175 mL", "17.500 mL", "750 mL"], "1 L=1.000 mL. Portanto, 1,75×1.000=1.750 mL.");
    add("Um recipiente de 2,4 L recebe doses de 150 mL. Quantas doses completas cabem?", "16", ["14", "15", "18"], "2,4 L=2.400 mL. 2.400÷150=16 doses.");
    add("Qual volume é maior?", "0,85 L", ["750 mL", "0,8 L", "800 mL"], "0,85 L=850 mL, maior que 750 mL e 800 mL. Converta para a mesma unidade antes de comparar.");
  } else if (math && /circunferência/.test(t) && /equação|tangência|posição relativa/.test(t)) {
    add("Qual é a equação reduzida da circunferência de centro (2,−1) e raio 3?", "(x−2)²+(y+1)²=9", ["(x+2)²+(y−1)²=9", "(x−2)²+(y+1)²=3", "(x+2)²+(y−1)²=3"], "A equação é (x−a)²+(y−b)²=r². Com centro (2,−1) e raio 3, resulta (x−2)²+(y+1)²=9.");
    add("A distância entre o centro de uma circunferência e uma reta é igual ao raio. Qual é a posição relativa?", "A reta é tangente à circunferência.", ["A reta é secante e corta em dois pontos.", "A reta é externa e não possui ponto comum.", "A reta coincide com o centro."], "Quando a distância do centro à reta é igual ao raio, há exatamente um ponto comum: tangência.");
    add("Uma circunferência tem equação x²+y²−6x+4y−12=0. Qual é o centro?", "(3,−2)", ["(−3,2)", "(6,−4)", "(−6,4)"], "Completando quadrados: (x−3)²+(y+2)²=25. O centro é (3,−2) e o raio é 5.");
  } else if (math && /semelhança de triângulos|teorema de tales|bissetriz|triângulo|ângulo|polígono|círculo|circunferência/.test(t)) {
    add("Dois triângulos semelhantes têm lados correspondentes na razão 2:3. Se um lado do menor mede 8 cm, quanto mede o correspondente no maior?", "12 cm", ["10 cm", "16 cm", "24 cm"], "A razão de semelhança é 2:3. O lado correspondente do maior é 8×3/2=12 cm.");
    add("Dois ângulos internos de um triângulo medem 48° e 67°. Qual é o terceiro ângulo?", "65°", ["55°", "75°", "85°"], "A soma dos ângulos internos de um triângulo é 180°. Logo, 180−48−67=65°.");
    add("Um triângulo tem base 10 cm e altura correspondente 6 cm. Qual é sua área?", "30 cm²", ["60 cm²", "16 cm²", "36 cm²"], "A área é base×altura/2=(10×6)/2=30 cm². A altura deve ser perpendicular à base escolhida.");
  } else if (math && /geometr|perímetro|área|volume|pitágoras|comprimento|superfície|capacidade/.test(t) && !/prisma|pirâmide|cilindro|cone|esfera|sólidos|geometria analítica|circunferência|elipse|hipérbole|parábola/.test(t)) {
    add("Um terreno retangular mede 18 m por 12 m. Será cercado com três voltas de arame, sem descontar portões. Quantos metros de arame são necessários?", "180 m", ["60 m", "360 m", "216 m"], "O perímetro é 2(18+12)=60 m. Três voltas exigem 3×60=180 m. Não se deve confundir perímetro com área.");
    add("Uma caixa retangular mede 40 cm × 30 cm × 20 cm. Qual é seu volume em litros?", "24 L", ["2,4 L", "240 L", "90 L"], "V=40×30×20=24.000 cm³. Como 1.000 cm³ equivalem a 1 L, o volume é 24 L.");
    add("Uma escada de 10 m está apoiada em uma parede. A base está a 6 m da parede. Qual altura alcança?", "8 m", ["6 m", "7 m", "9 m"], "Pelo teorema de Pitágoras, h²+6²=10². Então h²=64 e h=8 m. A escada é a hipotenusa.");
  } else if (math && /números inteiros|números naturais|números reais|operações fundamentais/.test(t)) {
    add("Qual é o resultado de −18 + 7 × (−2)?", "−32", ["−50", "−4", "32"], "A multiplicação vem antes da adição: 7×(−2)=−14. Depois, −18+(−14)=−32. Respeite a prioridade operacional e a regra de sinais.");
    add("Qual é o módulo de −13 e seu oposto, respectivamente?", "13 e 13", ["−13 e 13", "13 e −13", "−13 e −13"], "Módulo é a distância até zero, portanto |−13|=13. O oposto de −13 é 13. Módulo e oposto são conceitos diferentes.");
    add("Qual número é irracional?", "√3", ["0,125", "−7/4", "0,333... periódico"], "√3 não pode ser escrito como fração de inteiros e possui decimal infinito não periódico. Os demais são racionais: decimal finito, fração e dízima periódica.");
  } else if (math && /equações modulares|inequações modulares/.test(t)) {
    add("A equação |2x−6|=8 possui quais soluções?", "x=−1 ou x=7.", ["x=1 ou x=7.", "x=−7 ou x=1.", "x=−1 apenas."], "Separe em dois casos: 2x−6=8 ou 2x−6=−8. Assim, x=7 ou x=−1.");
    add("A inequação |x−2|<3 corresponde a:", "−1<x<5.", ["x<−1 ou x>5.", "−3<x<3.", "−1≤x≤5."], "Para |A|<k, com k positivo, temos −k<A<k. Logo, −3<x−2<3 e −1<x<5.");
    add("Qual é a principal cautela ao resolver inequações com módulo?", "Separar os intervalos definidos pelo sinal da expressão interna e respeitar os limites de igualdade.", ["Retirar o módulo sem analisar casos.", "Elevar sempre ambos os lados ao quadrado sem verificar equivalência.", "Considerar apenas soluções positivas."], "O módulo representa distância e exige análise por casos ou intervalos. A igualdade depende do símbolo da inequação e dos pontos de fronteira.");
  } else if (math && /equações exponenciais|inequações exponenciais/.test(t)) {
    add("Resolva 2^(x+1)=16.", "x=3", ["x=2", "x=4", "x=5"], "Como 16=2⁴, igualamos os expoentes: x+1=4, então x=3.");
    add("A solução de 3ˣ>27 é:", "x>3", ["x<3", "x≥3", "x>2"], "Como 27=3³ e a base 3 é maior que 1, a função é crescente. Portanto, 3ˣ>3³ implica x>3.");
    add("Resolva 5^(2x)=1/25.", "x=−1", ["x=1", "x=−2", "x=2"], "1/25=5⁻². Assim, 5^(2x)=5⁻² e 2x=−2, logo x=−1.");
  } else if (math && /equações logarítmicas|inequações logarítmicas/.test(t)) {
    add("Resolva log₂(x−1)=3.", "x=9", ["x=7", "x=8", "x=10"], "A forma logarítmica equivale a x−1=2³=8. Portanto, x=9, que satisfaz o domínio x>1.");
    add("Qual é a condição de existência de log₅(2x−6)?", "x>3", ["x≥3", "x<3", "Todos os reais"], "O argumento deve ser positivo: 2x−6>0, então x>3. A igualdade não é permitida.");
    add("Se logₐx=2, então:", "x=a², com a>0 e a≠1.", ["x=2a.", "x=2/a.", "x=a/2."], "A definição de logaritmo estabelece logₐx=y se, e somente se, aʸ=x, respeitando base positiva diferente de 1 e argumento positivo.");
  } else if (math && /inequação/.test(t) && !/trigonom|exponencial|logarítmic|modular/.test(t)) {
    add("A solução de (x−2)(x+3)>0 é:", "x<−3 ou x>2.", ["−3<x<2.", "x>−3.", "x<2."], "O produto é positivo quando os fatores têm o mesmo sinal. Isso ocorre para x<−3 ou x>2. As raízes dividem a reta em intervalos que devem ser testados.");
    add("Para a inequação (x−1)/(x+2)≤0, qual conjunto solução?", "−2<x≤1.", ["x≤−2 ou x≥1.", "−2≤x<1.", "x<−2 ou x>1."], "Os pontos críticos são −2 (denominador, excluído) e 1 (numerador, incluído). A análise de sinais mostra o quociente não positivo entre eles: (−2,1].");
    add("Ao resolver uma inequação racional, por que o zero do denominador deve ser excluído?", "Porque a expressão não está definida nesse ponto, mesmo que o sinal do quociente indique inclusão.", ["Porque todo zero do numerador também deve ser excluído.", "Porque o denominador pode ser cancelado sem restrições.", "Porque inequações racionais não admitem intervalos."], "O domínio exclui valores que anulam o denominador. A análise de sinais deve respeitar essa restrição; zero do numerador pode ser incluído se a desigualdade permitir.");
  } else if (math && /equação/.test(t) && !/sistema|trigonom|elipse|hipérbole|parábola|cônicas|exponencial|logarítmic|modular|polinomial|polinômio|binomial|reta|circunferência/.test(t)) {
    add("Qual valor de x satisfaz 3(2x−1)−2(x+4)=9?", "5", ["3", "4", "6"], "Distribuindo: 6x−3−2x−8=9. Assim, 4x−11=9, 4x=20 e x=5.");
    add("Um número somado ao seu dobro resulta em 42. Qual é esse número?", "14", ["12", "21", "28"], "Se x+2x=42, então 3x=42 e x=14. A tradução do enunciado para uma equação é a etapa central.");
    add("A solução de 5(x−2)=3x+8 é:", "9", ["7", "8", "10"], "5x−10=3x+8. Subtraindo 3x e somando 10: 2x=18, logo x=9.");
  } else if (math && /sistema/.test(t) && !/trigonom/.test(t)) {
    add("A soma de dois números é 31 e a diferença entre o maior e o menor é 7. Qual é o maior número?", "19", ["17", "12", "24"], "Se x+y=31 e x−y=7, somando as equações: 2x=38, portanto x=19. O outro número é 12.");
    add("Qual valor de x satisfaz 3(2x−1)−2(x+4)=9?", "5", ["3", "4", "6"], "Distribuindo: 6x−3−2x−8=9. Assim, 4x−11=9, 4x=20 e x=5.");
    add("Um sistema 2×2 tem determinante da matriz dos coeficientes diferente de zero. O que se conclui?", "O sistema possui solução única.", ["O sistema não possui solução.", "O sistema possui infinitas soluções.", "O sistema é necessariamente impossível de resolver."], "Para sistema quadrado, determinante não nulo indica matriz invertível e solução única. Determinante zero exige análise adicional; não define sozinho se há nenhuma ou infinitas soluções.");
  } else if (math && /análise combinatória|combinação|arranjo|permutação|fatorial|princípio multiplicativo|princípio aditivo/.test(t)) {
    add("De quantas maneiras diferentes 5 livros distintos podem ser organizados em uma prateleira?", "120", ["25", "60", "240"], "A ordem importa e todos os livros são usados: permutação de 5 elementos, 5!=5×4×3×2×1=120.");
    add("Uma comissão de 3 pessoas será escolhida entre 8 candidatos, sem cargos distintos. Quantas comissões são possíveis?", "56", ["336", "24", "512"], "A ordem não importa: C(8,3)=8!/(3!·5!)=56. Se os cargos fossem diferentes, seria um arranjo.");
    add("Uma senha tem 4 algarismos distintos, escolhidos entre 0 e 9, e o primeiro não pode ser zero. Quantas senhas são possíveis?", "4.536", ["5.040", "3.024", "10.000"], "Primeiro algarismo: 9 possibilidades (1 a 9). Depois: 9, 8 e 7 possibilidades. Total: 9×9×8×7=4.536.");
  } else if (math && /geometria espacial de posição|posições relativas entre|projeção ortogonal|perpendicularidade entre/.test(t)) {
    add("Duas retas distintas no espaço que não se cruzam e não são paralelas são classificadas como:", "Reversas.", ["Concorrentes.", "Paralelas.", "Coincidentes."], "No espaço, retas reversas não são coplanares. Não se intersectam e não são paralelas.");
    add("Uma reta é perpendicular a um plano quando:", "É perpendicular a duas retas concorrentes contidas nesse plano, no ponto de interseção.", ["É paralela a todas as retas do plano.", "Não possui ponto em comum com o plano.", "É perpendicular a apenas uma reta qualquer do plano."], "O critério de perpendicularidade exige perpendicularidade a duas retas concorrentes do plano que passam pelo pé da perpendicular.");
    add("A projeção ortogonal de um ponto sobre um plano é:", "O pé do segmento perpendicular traçado do ponto ao plano.", ["Qualquer ponto escolhido no plano.", "O ponto mais distante do plano.", "A interseção de duas retas paralelas ao plano."], "A projeção ortogonal é obtida pela perpendicular ao plano. A menor distância entre ponto e plano é o comprimento desse segmento.");
  } else if (math && /prisma|pirâmide|cilindro|cone|esfera|sólidos|geometria espacial métrica/.test(t)) {
    add("Um cilindro circular reto tem raio 3 cm e altura 5 cm. Qual é seu volume?", "45π cm³", ["30π cm³", "15π cm³", "90π cm³"], "O volume do cilindro é V=πr²h=π×9×5=45π cm³.");
    add("Uma pirâmide tem área da base 36 cm² e altura 9 cm. Qual é seu volume?", "108 cm³", ["324 cm³", "162 cm³", "54 cm³"], "O volume da pirâmide é um terço da área da base vezes a altura: V=(36×9)/3=108 cm³.");
    add("Uma esfera tem raio 3 cm. Qual é sua área superficial?", "36π cm²", ["9π cm²", "27π cm²", "12π cm²"], "A área da esfera é A=4πr²=4π×9=36π cm². Não confunda área com volume, que usa r³.");
  } else if (math && /geometria analítica|plano cartesiano|ponto médio|distância entre dois pontos|equação da reta|circunferência/.test(t)) {
    add("Qual é a distância entre os pontos A(1,2) e B(4,6)?", "5", ["4", "6", "7"], "d=√[(4−1)²+(6−2)²]=√(9+16)=√25=5.");
    add("Qual é o ponto médio do segmento com extremos (−2,4) e (6,8)?", "(2,6)", ["(4,6)", "(2,4)", "(−4,12)"], "O ponto médio é ((−2+6)/2,(4+8)/2)=(2,6).");
    add("Qual é a equação reduzida da reta de coeficiente angular 2 que passa por (1,3)?", "y=2x+1", ["y=2x+3", "y=x+2", "y=3x−2"], "Na forma y=mx+b, m=2. Substituindo (1,3): 3=2+b, então b=1.");
  } else if (math && /polinômio|polinomial|briot|d'alembert|teorema do resto|raízes de polinômios/.test(t)) {
    add("Qual é o resto da divisão de P(x)=x³−2x+5 por x−2?", "9", ["5", "7", "13"], "Pelo teorema do resto, o resto é P(2)=8−4+5=9.");
    add("Se P(2)=0, qual conclusão decorre do teorema do fator?", "x−2 é fator de P(x).", ["x+2 é necessariamente fator.", "P(x) não possui raízes.", "O grau de P é necessariamente 2."], "Se P(a)=0, então x−a é fator do polinômio. Como P(2)=0, x−2 divide P(x).");
    add("Um polinômio de grau 4 pode ter, no máximo, quantas raízes complexas contando multiplicidades?", "4", ["2", "3", "8"], "Pelo Teorema Fundamental da Álgebra, um polinômio de grau n possui n raízes complexas contando multiplicidades.");
  } else if (math && /equações polinomiais|teorema fundamental da álgebra|raízes imaginárias|relações de girard|bolzano/.test(t)) {
    add("Uma equação polinomial de grau 3, com coeficientes reais, possui duas raízes complexas não reais conjugadas. O que se pode afirmar sobre a terceira raiz?", "É real.", ["Também é não real e não conjugada.", "É necessariamente zero.", "Não existe terceira raiz."], "Em polinômios com coeficientes reais, raízes complexas não reais ocorrem em pares conjugados. A terceira raiz de uma cúbica deve ser real.");
    add("Para f contínua em [a,b], se f(a)<0 e f(b)>0, qual conclusão é garantida pelo Teorema do Valor Intermediário?", "Existe ao menos uma raiz em (a,b).", ["Existe exatamente uma raiz.", "Não existe raiz no intervalo.", "Todas as raízes são inteiras."], "Como f é contínua e muda de sinal, existe pelo menos um ponto entre a e b em que f(x)=0. Unicidade não é garantida.");
    add("Se as raízes de x²−7x+10=0 são r₁ e r₂, qual é a soma delas?", "7", ["10", "−7", "−10"], "Pelas relações de Girard, a soma das raízes é −b/a. Aqui, −(−7)/1=7; o produto é 10.");
  } else if (math && /números complexos|plano de argand|moivre|conjugado|raízes complexas/.test(t)) {
    add("Qual é o módulo do número complexo z=3−4i?", "5", ["1", "7", "25"], "O módulo é √(a²+b²)=√(3²+(−4)²)=√25=5.");
    add("Qual é o conjugado de z=−2+5i?", "−2−5i", ["2−5i", "−2+5i", "2+5i"], "O conjugado mantém a parte real e troca o sinal da parte imaginária.");
    add("Qual é o produto (2+i)(2−i)?", "5", ["3", "4+4i", "5+4i"], "O produto de conjugados é a²+b²: (2+i)(2−i)=4−i²=5.");
  } else if (math && /binômio de newton|coeficientes binomiais|equações binomiais/.test(t)) {
    add("Qual é o coeficiente de x² no desenvolvimento de (x+2)⁴?", "24", ["8", "16", "32"], "O termo com x² é C(4,2)x²·2². O coeficiente é 6×4=24.");
    add("Qual é o termo geral de (a+b)ⁿ?", "Tₖ₊₁=C(n,k)aⁿ⁻ᵏbᵏ.", ["Tₖ₊₁=C(n,k)aᵏbⁿ.", "Tₖ₊₁=n·a·b.", "Tₖ₊₁=C(k,n)aⁿbⁿ."], "O binômio de Newton usa coeficientes binomiais e potências complementares: o expoente de a diminui enquanto o de b aumenta.");
    add("Qual é o valor de C(6,2)?", "15", ["12", "30", "36"], "C(6,2)=6!/(2!·4!)=(6×5)/2=15.");
  } else if (math && /matriz inversa/.test(t)) {
    add("Uma matriz quadrada A possui inversa quando:", "Seu determinante é diferente de zero.", ["Seu determinante é igual a zero.", "Todos os elementos são positivos.", "É necessariamente diagonal."], "Uma matriz quadrada é invertível se, e somente se, seu determinante é não nulo.");
    add("Se A·A⁻¹=I, o símbolo I representa:", "A matriz identidade de mesma ordem.", ["A matriz nula.", "A matriz transposta de A.", "O determinante de A."], "A matriz identidade é o elemento neutro da multiplicação matricial e define a inversa.");
    add("Se A é invertível e AX=B, como se obtém X?", "X=A⁻¹B.", ["X=BA⁻¹.", "X=AB⁻¹.", "X=A+B."], "Multiplicando AX=B à esquerda por A⁻¹, resulta A⁻¹AX=A⁻¹B, logo X=A⁻¹B.");
  } else if (math && /lógica|proposição|negação|conectivo|condicional|tautologia|equivalência|implicação/.test(t)) {
    add("A proposição “Se estudo, então sou aprovado” é falsa em qual situação?", "Estudo e não sou aprovado.", ["Não estudo e sou aprovado.", "Não estudo e não sou aprovado.", "Estudo e sou aprovado."], "A condicional p→q só é falsa quando p é verdadeira e q é falsa. Nos demais casos, é verdadeira.");
    add("Qual é a negação lógica de “Todos os candidatos foram convocados”?", "Pelo menos um candidato não foi convocado.", ["Nenhum candidato foi convocado.", "Todos os candidatos não foram convocados.", "Alguns candidatos foram convocados."], "A negação de uma afirmação universal é existencial: existe ao menos um elemento que não satisfaz a propriedade.");
    add("A proposição p↔q é verdadeira quando:", "p e q possuem o mesmo valor lógico.", ["p é verdadeira e q é falsa.", "p é falsa e q é verdadeira.", "p e q possuem valores lógicos diferentes."], "A bicondicional expressa equivalência: é verdadeira quando ambas são verdadeiras ou ambas são falsas.");
  } else if (math && /mínimo múltiplo comum|mmc|máximo divisor comum|mdc|divisor/.test(t)) {
    add("Qual é o MMC de 18 e 24?", "72", ["36", "48", "96"], "Fatorando: 18=2×3² e 24=2³×3. O MMC utiliza os maiores expoentes: 2³×3²=72.");
    add("Qual é o MDC de 84 e 126?", "42", ["21", "14", "63"], "84=2²×3×7 e 126=2×3²×7. O MDC usa fatores comuns com menores expoentes: 2×3×7=42.");
    add("Dois eventos periódicos se repetem a cada 12 e 18 dias. Se coincidiram hoje, em quantos dias voltarão a coincidir?", "36 dias", ["6 dias", "30 dias", "216 dias"], "A próxima coincidência ocorre no MMC de 12 e 18: 36. O MMC é usado quando buscamos o primeiro instante comum de repetição.");
  } else if (math && /trigonom|seno|cosseno|tangente/.test(t)) {
    add("Em um triângulo retângulo, em relação ao ângulo θ, o cateto oposto mede 6 e a hipotenusa 10. Qual é sen θ?", "0,6", ["0,4", "0,8", "1,6"], "Seno é cateto oposto dividido pela hipotenusa: 6/10=0,6. Identifique os lados em relação ao ângulo indicado.");
    add("Se cos θ=3/5 em um triângulo retângulo e θ é agudo, qual é sen θ?", "4/5", ["2/5", "3/4", "5/4"], "Pela identidade sen²θ+cos²θ=1: sen²θ=1−9/25=16/25. Como o ângulo é agudo, o seno é positivo: 4/5.");
    add("No círculo trigonométrico, a coordenada x de um ponto associado ao ângulo θ representa:", "cos θ", ["sen θ", "tg θ", "cotg θ"], "No círculo trigonométrico unitário, a coordenada x corresponde ao cosseno e a coordenada y ao seno.");
  } else if (math && /progressão aritmética|\bpa\b|progressão geométrica|\bpg\b|sequência/.test(t)) {
    add("Em uma PA com primeiro termo 7 e razão −3, qual é o 8º termo?", "−14", ["−17", "−11", "−21"], "aₙ=a₁+(n−1)r. Logo, a₈=7+7(−3)=7−21=−14.");
    add("Em uma PG, a₁=3 e razão 2. Qual é o 6º termo?", "96", ["48", "64", "192"], "aₙ=a₁·q^(n−1). Então a₆=3·2⁵=96.");
    add("Uma sequência tem termos 2, 6, 18, 54. Qual é sua característica?", "É uma PG de razão 3.", ["É uma PA de razão 4.", "É uma PG de razão 2.", "Não possui regularidade."], "Cada termo é obtido multiplicando o anterior por 3. A razão geométrica é constante e igual a 3.");
  } else if (math && /função modular|modular/.test(t)) {
    add("Qual é o valor de |−7+2|?", "5", ["−5", "9", "−9"], "Primeiro resolva o interior: −7+2=−5. O módulo representa distância até zero, então |−5|=5.");
    add("A equação |x−3|=4 possui quais soluções?", "x=−1 ou x=7.", ["x=1 ou x=7.", "x=−7 ou x=1.", "x=−1 apenas."], "O módulo gera dois casos: x−3=4 ou x−3=−4. Assim, x=7 ou x=−1.");
    add("O gráfico de y=|x| apresenta qual característica?", "É formado por dois ramos lineares que se encontram no vértice (0,0).", ["É uma parábola com concavidade para baixo.", "É uma reta decrescente em todo o domínio.", "Não possui simetria."], "A função módulo é não negativa, tem vértice na origem e é simétrica em relação ao eixo y.");
  } else if (math && /função exponencial/.test(t)) {
    add("Se f(x)=2ˣ, qual é f(3)?", "8", ["6", "9", "16"], "Substitua x=3: 2³=8. A função exponencial tem a variável no expoente.");
    add("Para f(x)=aˣ, com 0<a<1, a função é:", "Decrescente em todo o domínio real.", ["Crescente em todo o domínio real.", "Constante.", "Crescente apenas para x positivo."], "A base entre zero e um produz decrescimento: quando x aumenta, a potência diminui.");
    add("Qual é o domínio da função f(x)=3ˣ?", "Todos os números reais.", ["Somente x>0.", "Somente inteiros.", "x≠0."], "A função exponencial de base positiva diferente de 1 está definida para todo x real e assume valores positivos.");
  } else if (math && /função logarítmica|logaritmo/.test(t)) {
    add("Qual é o valor de log₂ 32?", "5", ["4", "6", "16"], "log₂ 32 pergunta a que expoente devemos elevar 2 para obter 32. Como 2⁵=32, o valor é 5.");
    add("Qual é o domínio real de f(x)=log₃(x−2)?", "x>2", ["x≥2", "x<2", "Todos os reais"], "O argumento do logaritmo deve ser estritamente positivo: x−2>0, portanto x>2.");
    add("A propriedade logₐ(xy)=logₐx+logₐy é válida quando:", "A base a é positiva e diferente de 1, e x e y são positivos.", ["A base é negativa e x ou y podem ser zero.", "A base é igual a 1.", "x e y são necessariamente negativos."], "As condições de existência do logaritmo real exigem base positiva diferente de 1 e argumento positivo. A propriedade do produto respeita essas condições.");
  } else if (math && /elipse|hipérbole|parábola|cônicas/.test(t)) {
    add("Uma elipse centrada na origem tem semieixos a=5 e b=3, com eixo maior horizontal. Qual é a distância focal c?", "4", ["2", "6", "8"], "Na elipse, c²=a²−b². Logo, c²=25−9=16 e c=4. A distância entre os focos é 2c=8.");
    add("A hipérbole x²/9−y²/16=1 tem assíntotas:", "y=±(4/3)x.", ["y=±(3/4)x.", "y=±(4/3).", "y=±(9/16)x."], "Para hipérbole horizontal x²/a²−y²/b²=1, as assíntotas são y=±(b/a)x. Aqui a=3 e b=4.");
    add("Para uma parábola com equação y²=12x, qual é a distância do vértice ao foco?", "3", ["6", "12", "4"], "A forma padrão é y²=4px. Como 4p=12, p=3. O foco fica a distância 3 do vértice.");
  } else if (math && /função|gráfico|domínio|imagem|raiz|afim|quadrática|exponencial|logarítmica/.test(t)) {
    add("Para f(x)=−2x+6, qual é a raiz da função?", "x=3", ["x=−3", "x=6", "x=−2"], "A raiz satisfaz f(x)=0: −2x+6=0, então −2x=−6 e x=3.");
    add("A função f(x)=x²−4x+3 possui quais raízes?", "1 e 3", ["−1 e −3", "2 e 3", "−1 e 3"], "Fatorando: x²−4x+3=(x−1)(x−3). As raízes são x=1 e x=3.");
    add("Qual é o domínio real de f(x)=1/(x−5)?", "Todos os reais, exceto x=5.", ["Todos os reais.", "Somente x maior que 5.", "Somente números positivos."], "O denominador não pode ser zero. Assim, x−5≠0, logo x≠5.");
  } else if (math && /matriz|determinante|sistema linear/.test(t)) {
    add("Qual é o determinante da matriz [[2,1],[3,4]]?", "5", ["8", "11", "−5"], "Para matriz 2×2, det=ad−bc. Assim, 2×4−1×3=8−3=5.");
    add("Se A tem dimensão 2×3 e B tem dimensão 3×4, qual é a dimensão de AB?", "2×4", ["3×3", "4×2", "2×3"], "O produto existe porque as colunas de A (3) igualam as linhas de B (3). A matriz resultante conserva as linhas de A e as colunas de B: 2×4.");
    add("Um sistema linear quadrado tem determinante da matriz dos coeficientes igual a zero. Qual conclusão é correta?", "É necessário comparar os postos ou analisar as equações para saber se há nenhuma ou infinitas soluções.", ["Possui sempre solução única.", "Não possui solução em todos os casos.", "Possui sempre infinitas soluções."], "Determinante zero indica que não há solução única pelo critério de Cramer. O sistema pode ser impossível ou possível indeterminado; é necessária análise adicional.");
  } else if (math && /fração|racional|decimal/.test(t)) {
    add("Calcule 3/4 − 2/5.", "7/20", ["1/9", "1/20", "5/9"], "O mínimo denominador comum é 20. Então 3/4=15/20 e 2/5=8/20; a diferença é 7/20.");
    add("Qual fração representa 0,375 na forma irredutível?", "3/8", ["375/10", "5/8", "37/100"], "0,375=375/1000. Dividindo numerador e denominador por 125, obtemos 3/8.");
    add("Qual é o resultado de (−2)³ + 3²?", "1", ["−17", "17", "−1"], "(−2)³=−8, pois o expoente é ímpar. 3²=9. A soma é −8+9=1.");
  } else if (math) {
    add("Uma expressão matemática apresenta parênteses, potências, multiplicação e adição. Qual é a ordem operacional convencional?", "Parênteses, potências, multiplicações/divisões e adições/subtrações.", ["Adições, multiplicações, potências e parênteses.", "Multiplicações, adições, parênteses e potências.", "Resolver sempre da esquerda para a direita, sem prioridade."], "A prioridade operacional evita resultados diferentes para a mesma expressão. Operações de mesma prioridade são resolvidas da esquerda para a direita.");
    add("Ao resolver um problema, qual procedimento reduz o risco de erro de unidade?", "Converter as grandezas para unidades compatíveis antes de operar e conferir a unidade final.", ["Ignorar unidades durante o cálculo.", "Somar diretamente valores em unidades diferentes.", "Converter somente depois de escolher a alternativa."], "A análise dimensional ajuda a detectar operações incompatíveis e resultados absurdos. A unidade final deve corresponder à grandeza solicitada.");
    add("Uma solução algébrica satisfaz as transformações, mas viola uma restrição do enunciado. O que fazer?", "Rejeitar o valor como solução admissível e explicar a restrição violada.", ["Aceitar porque a conta algébrica está correta.", "Arredondar até que respeite a restrição.", "Alterar a condição do problema."], "Uma solução precisa satisfazer tanto a equação quanto o domínio e as condições do problema. Resolver a conta não elimina as restrições.");
  } else if (portuguese && /crase/.test(t)) {
    add("Assinale a frase em que o acento indicativo de crase está corretamente empregado.", "A equipe retornou à unidade após a vistoria.", ["A equipe começou à trabalhar cedo.", "O relatório foi entregue à ele.", "Os agentes ficaram frente à frente."], "Em “retornar a algum lugar” há preposição a, e “a unidade” admite artigo feminino: a+a=à. Não ocorre crase antes de verbo ou pronome pessoal. Em “frente a frente”, a expressão não recebe artigo.");
    add("Em “O atendimento ocorreu às 14 horas”, a crase ocorre porque:", "Há a preposição exigida pela expressão e o artigo que acompanha “horas”.", ["Toda indicação de horário recebe crase sem exceção.", "A palavra “horas” é um verbo.", "A crase é obrigatória antes de qualquer numeral."], "A indicação de horas determinadas normalmente recebe a preposição a e o artigo as: a + as = às. Compare com “daqui a duas horas”, sem artigo.");
    add("Complete: “O servidor dirigiu-se ___ sala e entregou o documento ___ autoridade.”", "à / à", ["a / a", "à / a", "a / à"], "“Dirigir-se” rege a preposição a; “sala” admite artigo a. “Entregar algo a alguém” exige preposição a, e “autoridade” admite artigo a. Nos dois casos ocorre fusão.");
  } else if (portuguese && /concordância/.test(t)) {
    add("Assinale a concordância adequada à norma-padrão.", "Faz dois anos que os dados foram publicados.", ["Fazem dois anos que os dados foram publicados.", "Houveram mudanças importantes no setor.", "Existe razões suficientes para a revisão."], "O verbo fazer indicando tempo decorrido é impessoal e fica no singular. “Haver” com sentido de existir também é impessoal; “existir” concorda com o sujeito: existem razões.");
    add("Em “A maioria dos candidatos ___ a prova”, a forma que atende à concordância com o núcleo partitivo é:", "realizou", ["realizaram", "realizarem", "realizasse"], "O núcleo do sujeito é “maioria”, singular. Em construções partitivas, pode haver concordância atrativa com o termo plural em determinados contextos, mas a concordância com o núcleo singular é a opção inequívoca.");
    add("Complete: “Seguem ___ as certidões solicitadas.”", "anexas", ["anexo", "anexa", "anexos"], "O adjetivo “anexas” concorda em gênero e número com “certidões”. A posição do adjetivo não elimina a concordância nominal.");
  } else if (portuguese && /regência/.test(t)) {
    add("De acordo com a regência tradicional, assinale a construção correta no sentido de “ver”.", "O candidato assistiu ao debate.", ["O candidato assistiu o debate.", "O candidato assistiu no debate.", "O candidato assistiu do debate."], "No sentido de ver/presenciar, assistir é tradicionalmente transitivo indireto e rege a preposição a: assistir ao debate. Outros sentidos do verbo têm regências diferentes.");
    add("Assinale a frase correta segundo a regência de “preferir”.", "Prefiro estudar a improvisar.", ["Prefiro mais estudar do que improvisar.", "Prefiro estudar do que improvisar.", "Prefiro antes estudar que improvisar."], "Na norma-padrão, preferir estabelece comparação com a preposição a: preferir X a Y. “Mais” e “antes” são redundantes na construção tradicional.");
    add("Em “A decisão foi favorável ___ proposta”, a lacuna é preenchida por:", "à", ["a", "na", "pela"], "O adjetivo favorável rege a preposição a. “Proposta” admite o artigo feminino a; a fusão resulta em à.");
  } else if (portuguese && /pontua/.test(t)) {
    add("Em qual alternativa a vírgula está empregada corretamente?", "Após a reunião, os servidores revisaram o relatório.", ["Os servidores, revisaram o relatório.", "Os servidores revisaram, o relatório.", "Após, a reunião os servidores revisaram o relatório."], "A vírgula separa o adjunto adverbial deslocado no início. Não deve separar sujeito e verbo nem verbo e objeto direto.");
    add("Qual par apresenta mudança de sentido decorrente da pontuação?", "“Os alunos que estudaram passaram” / “Os alunos, que estudaram, passaram”.", ["“Hoje chove” / “Hoje, chove”.", "“Maria chegou” / “Maria chegou.”", "“Ele saiu cedo” / “Ele saiu cedo”."], "Sem vírgulas, a oração adjetiva restringe quais alunos passaram. Com vírgulas, torna-se explicativa e sugere que todos os alunos estudaram e passaram.");
    add("Em “O diretor afirmou: ‘A prova será adiada’”, os dois-pontos introduzem:", "Uma fala/citação anunciada pelo termo anterior.", ["Uma oposição entre orações.", "Uma enumeração obrigatoriamente numérica.", "Uma oração subordinada adverbial causal."], "Os dois-pontos podem introduzir fala, citação, explicação ou enumeração. Aqui introduzem o conteúdo da afirmação.");
  } else if (portuguese && /colocação|próclise|ênclise|mesóclise/.test(t)) {
    add("Assinale a colocação pronominal adequada à norma-padrão.", "Nunca se divulgaram os dados pessoais.", ["Nunca divulgaram-se os dados pessoais.", "Nunca divulgaram os dados pessoais-se.", "Nunca os dados divulgaram-se pessoais."], "A palavra negativa “nunca” atrai o pronome átono, impondo próclise: nunca se divulgaram.");
    add("Em “Entregar-lhe-ei o documento amanhã”, ocorre:", "Mesóclise, associada ao futuro do presente sem fator de próclise.", ["Próclise, pois o pronome antecede o verbo.", "Ênclise, pois o pronome sucede o verbo.", "Colocação facultativa sem relação com o tempo verbal."], "O pronome aparece no interior da forma verbal no futuro do presente. A mesóclise é forma formal e não prevalece quando há fator de próclise.");
    add("Qual elemento favorece obrigatoriamente a próclise na construção apresentada?", "A palavra “não” antes do verbo.", ["Um sujeito nominal expresso antes do verbo.", "Uma pausa indicada por ponto final.", "Um substantivo depois do verbo."], "Palavras negativas são fatores clássicos de atração do pronome átono: “não me avisaram”.");
  } else if (portuguese && /sintaxe|oração|período|termos da oração|sujeito|predicado/.test(t)) {
    add("Em “A comissão entregou o relatório ao comandante”, os termos “o relatório” e “ao comandante” são, respectivamente:", "Objeto direto e objeto indireto.", ["Sujeito e predicativo.", "Objeto indireto e objeto direto.", "Complemento nominal e agente da passiva."], "Entregar algo a alguém: “o relatório” completa o verbo sem preposição (objeto direto); “ao comandante” indica o destinatário com preposição (objeto indireto).");
    add("Em “Precisa-se de profissionais experientes”, o sujeito é:", "Indeterminado, e “de profissionais experientes” é objeto indireto.", ["Simples: “profissionais experientes”.", "Inexistente, pois o verbo é impessoal.", "Composto, formado por “se” e “profissionais”."], "O verbo precisar, no sentido de necessitar, é transitivo indireto. Com índice de indeterminação do sujeito, o verbo fica na terceira pessoa do singular.");
    add("Um período com duas orações coordenadas e uma subordinada contém:", "Três orações.", ["Uma oração.", "Duas orações.", "Quatro orações necessariamente."], "A oração é organizada em torno de uma forma verbal ou locução verbal. Conte os núcleos verbais e identifique as relações de coordenação e subordinação.");
  } else if (portuguese && /figura/.test(t)) {
    add("Em “A cidade acordou inquieta”, atribui-se ação própria de ser animado à cidade. A figura é:", "Personificação (prosopopeia).", ["Hipérbole.", "Eufemismo.", "Metonímia."], "A cidade é apresentada como se pudesse acordar. Atribuir comportamento humano a elemento não humano caracteriza personificação.");
    add("Em “Li Clarice Lispector durante as férias”, entendendo-se que foram lidas obras da autora, ocorre:", "Metonímia.", ["Antítese.", "Onomatopeia.", "Hipérbole."], "O nome da autora substitui suas obras por relação de autoria. Essa substituição por proximidade é metonímia.");
    add("“Esperei um século por sua resposta” exemplifica:", "Hipérbole, pelo exagero intencional.", ["Eufemismo, por suavização.", "Ironia, necessariamente.", "Comparação explícita."], "A duração é exagerada para enfatizar a demora. Não se trata de informação temporal literal.");
  } else if (portuguese && /versificação|verso|rima|estrofe|poema/.test(t)) {
    add("Na contagem de sílabas poéticas de um verso, a contagem normalmente vai:", "Até a última sílaba tônica do verso.", ["Até a última sílaba gramatical, sempre.", "Até a primeira vogal do verso.", "Somente até a última palavra."], "A métrica poética considera a emissão sonora e termina na última sílaba tônica. Encontros vocálicos entre palavras podem sofrer sinalefa.");
    add("Quando duas palavras finais de versos apresentam sons semelhantes a partir da última vogal tônica, ocorre:", "Rima.", ["Aliteração obrigatória.", "Enjambement.", "Anáfora."], "A rima é a correspondência sonora entre finais de versos. Pode ser classificada conforme posição, qualidade e esquema.");
    add("Um conjunto de quatro versos forma, em regra, uma:", "Quadra ou quarteto.", ["Oitava.", "Dístico.", "Sextilha."], "Estrofe é um agrupamento de versos. Duas linhas formam dístico; quatro, quadra/quarteto; seis, sextilha; oito, oitava.");
  } else if (portuguese && /redação|gênero textual|coesão|coerência|argumentação|dissertação|parágrafo|texto argumentativo/.test(t)) {
    add("Em um texto dissertativo-argumentativo, a tese corresponde:", "Ao posicionamento central que será defendido ao longo do texto.", ["A uma lista de exemplos sem ponto de vista.", "À repetição literal do tema.", "À conclusão apresentada antes de qualquer desenvolvimento."], "A tese explicita a posição do autor sobre o tema. Os parágrafos de desenvolvimento devem sustentá-la com argumentos pertinentes.");
    add("Qual recurso contribui diretamente para a coesão referencial?", "Retomar um termo por pronome ou expressão equivalente, evitando ambiguidade.", ["Contradizer a ideia do parágrafo anterior sem explicação.", "Repetir conectivos sem relação lógica.", "Mudar de assunto sem transição."], "A coesão referencial liga partes do texto por pronomes, elipses e expressões nominais. A retomada deve permitir identificar claramente o referente.");
    add("Uma conclusão consistente de texto argumentativo deve:", "Retomar a tese e sintetizar a linha de raciocínio, sem introduzir argumento essencial novo.", ["Apresentar um tema diferente.", "Contradizer a tese sem justificar a mudança.", "Repetir a introdução palavra por palavra."], "A conclusão fecha o percurso argumentativo e mostra como os argumentos sustentam a tese. Em determinados gêneros, pode incluir proposta ou encaminhamento.");
  } else if (portuguese && /literatura|gêneros literários|barroco|arcadismo|romantismo|realismo|naturalismo|parnasianismo|simbolismo|modernismo|quinhentismo/.test(t)) {
    add("Qual característica é mais associada ao Barroco brasileiro?", "Conflito entre valores espirituais e terrenos, com contrastes, antíteses e linguagem elaborada.", ["Idealização pastoril e equilíbrio neoclássico como regra única.", "Objetividade científica e determinismo naturalista.", "Ruptura modernista com verso livre no início do século XX."], "O Barroco explora tensões, contrastes e dualidades, frequentemente com recursos como antítese, paradoxo e jogo de ideias.");
    add("O Arcadismo, em oposição ao excesso barroco, valoriza frequentemente:", "Equilíbrio, simplicidade formal, natureza idealizada e referências clássicas.", ["Linguagem caótica e fragmentação radical.", "Determinismo biológico e descrição clínica.", "Subjetividade ultrarromântica e culto da morte."], "O Arcadismo retoma ideais clássicos, simplicidade e equilíbrio, com convenções pastoris e valorização da natureza.");
    add("O Realismo brasileiro, associado a Machado de Assis, caracteriza-se por:", "Análise crítica das relações sociais e psicológicas, com ironia e exame das motivações humanas.", ["Idealização sentimental do herói nacional como regra central.", "Exaltação da natureza tropical sem crítica social.", "Defesa da linguagem exclusivamente científica."], "O Realismo rompe com idealizações românticas e investiga contradições sociais e psicológicas. Machado utiliza ironia e narradores complexos.");
  } else if (portuguese && /sinônimo|antônimo/.test(t)) {
    add("No contexto “O parecer foi conciso”, a substituição de “conciso” que preserva melhor o sentido é:", "Sucinto.", ["Confuso.", "Prolixo.", "Incompleto."], "Conciso significa breve, expresso com poucas palavras. Sucinto preserva a ideia; prolixo é praticamente o oposto.");
    add("Qual par apresenta relação de antonímia contextual?", "Provisório / definitivo.", ["Rápido / veloz.", "Iniciar / começar.", "Residência / moradia."], "Provisório e definitivo expressam oposição. Os demais pares apresentam sentidos próximos, não oposição.");
    add("Por que dois sinônimos de dicionário podem não ser intercambiáveis em uma frase?", "Porque podem diferir em regência, intensidade, registro ou combinação habitual.", ["Porque sinônimos nunca compartilham sentido.", "Porque a classe gramatical é sempre diferente.", "Porque a substituição não altera nenhum aspecto do texto."], "Sinonímia é contextual. Uma troca pode preservar o núcleo semântico e ainda alterar nuance, regência, formalidade ou colocação.");
  } else if (portuguese && /sentido próprio|figurado|semântica|ambiguidade|polissemia/.test(t)) {
    add("Em “O argumento do candidato não se sustenta”, a expressão destacada significa que o argumento:", "Não é consistente ou não se mantém diante da análise.", ["Não está fisicamente apoiado.", "Foi escrito em papel inadequado.", "Foi aceito sem questionamento."], "“Sustentar” está em sentido figurado: defender ou manter uma ideia com fundamentos. O contexto elimina a leitura física.");
    add("A frase “Vi o guarda com o binóculo” é ambígua porque:", "Não esclarece se o guarda ou o observador estava com o binóculo.", ["Apresenta erro obrigatório de concordância.", "Não possui verbo.", "Usa uma palavra sem significado."], "O adjunto “com o binóculo” pode se ligar ao verbo ver ou ao nome guarda. A estrutura permite duas leituras.");
    add("A substituição de uma palavra por sinônimo é inadequada quando:", "Altera a nuance ou a relação de sentido exigida pelo contexto.", ["Preserva o sentido e a regência.", "Mantém a coerência do período.", "Conserva a intenção comunicativa."], "Sinonímia é contextual. Palavras próximas podem diferir em intensidade, registro, regência ou combinação habitual.");
  } else if (portuguese && /substantivo/.test(t)) {
    add("Na frase “A coragem dos candidatos impressionou a banca”, a palavra “coragem” é:", "Substantivo abstrato.", ["Adjetivo.", "Advérbio.", "Verbo."], "“Coragem” nomeia uma qualidade/estado, funcionando como substantivo abstrato. É núcleo do sujeito da oração.");
    add("Em “O belo também pode ser funcional”, a palavra “belo” está substantivada por:", "Estar precedida de artigo e funcionar como núcleo nominal.", ["Receber flexão verbal.", "Modificar diretamente um advérbio.", "Exercer função de preposição."], "O artigo “o” substantiva o adjetivo “belo”, que passa a ocupar posição de núcleo nominal.");
    add("Qual alternativa apresenta um substantivo coletivo?", "Alcateia.", ["Rápido.", "Correr.", "Bastante."], "Alcateia designa um conjunto de lobos. As demais palavras pertencem a outras classes conforme o contexto.");
  } else if (portuguese && /adjetivo/.test(t)) {
    add("Em “A decisão extremamente prudente evitou novos riscos”, o adjetivo é:", "Prudente.", ["Extremamente.", "Decisão.", "Evitou."], "“Prudente” caracteriza o substantivo decisão. “Extremamente” é advérbio intensificador.");
    add("Em “servidor público”, o adjetivo “público” caracteriza:", "O substantivo “servidor”, delimitando sua natureza.", ["O verbo oculto.", "O advérbio “não”.", "A preposição “de”."], "O adjetivo atribui característica ao substantivo e concorda com ele. A expressão delimita o tipo de servidor.");
    add("Qual forma apresenta o superlativo absoluto sintético de “difícil”?", "Dificílimo.", ["Mais difícil.", "Menos difícil.", "Dificilmente."], "O superlativo absoluto sintético é formado por sufixo, como dificílimo. “Mais difícil” é superlativo relativo ou comparativo conforme o contexto.");
  } else if (portuguese && /numeral/.test(t)) {
    add("Em “Ambos os candidatos foram convocados”, “ambos” expressa:", "Numeral dual, indicando os dois elementos.", ["Advérbio de intensidade.", "Verbo no particípio.", "Preposição essencial."], "“Ambos” equivale a os dois e tem valor numeral. A classificação deve considerar o uso na frase.");
    add("Em “O primeiro colocado recebeu duas medalhas”, “primeiro” e “duas” indicam, respectivamente:", "Ordem e quantidade.", ["Quantidade e ordem.", "Multiplicação e fração.", "Aproximação e intensidade."], "“Primeiro” é numeral ordinal, indicando posição; “duas” é cardinal, indicando quantidade.");
    add("Em “Dobrou a quantidade de equipes”, a ideia de duplicação corresponde a numeral:", "Multiplicativo.", ["Ordinal.", "Fracionário.", "Coletivo."], "Numerais multiplicativos indicam multiplicação ou aumento proporcional, como dobro, triplo e quádruplo.");
  } else if (portuguese && /pronome/.test(t)) {
    add("Em “A candidata entregou o recurso; este será analisado amanhã”, “este” retoma:", "O recurso.", ["A candidata.", "Amanhã.", "A ação de entregar."], "O pronome demonstrativo retoma o termo masculino singular mais próximo e compatível: o recurso.");
    add("Em “Não encontrei meus documentos; alguém os guardou”, o pronome “os” funciona como:", "Objeto direto.", ["Sujeito.", "Objeto indireto.", "Adjunto adverbial."], "O pronome oblíquo átono retoma “meus documentos” e completa o verbo guardar sem preposição: guardou-os.");
    add("Qual frase emprega corretamente o pronome relativo?", "A norma a que me referi foi publicada ontem.", ["A norma que me referi foi publicada ontem.", "A norma onde me referi foi publicada ontem.", "A norma cujo me referi foi publicada ontem."], "O verbo referir-se rege a preposição a. O pronome relativo deve vir acompanhado da preposição exigida: a que.");
  } else if (portuguese && /verbo/.test(t)) {
    add("Em “Havia muitos candidatos no local”, o verbo “haver” é:", "Impessoal, com sentido de existir, e permanece no singular.", ["Pessoal, concordando com candidatos.", "Auxiliar de voz passiva.", "Verbo de ligação com sujeito plural."], "Haver com sentido de existir é impessoal. Por isso, fica na terceira pessoa do singular: havia candidatos.");
    add("Em “Se os fiscais mantivessem a calma, evitariam o tumulto”, a forma “mantivessem” está no:", "Pretérito imperfeito do subjuntivo.", ["Presente do indicativo.", "Futuro do subjuntivo.", "Pretérito perfeito do indicativo."], "A terminação e a estrutura da oração condicional identificam o pretérito imperfeito do subjuntivo, associado à hipótese.");
    add("Na locução “deve ser publicado”, o verbo “deve” atua como:", "Verbo auxiliar modal, indicando obrigação ou expectativa conforme o contexto.", ["Verbo principal transitivo direto.", "Substantivo abstrato.", "Conjunção subordinativa."], "A locução reúne auxiliar e particípio. O auxiliar acrescenta valor modal e o particípio integra a forma verbal passiva.");
  } else if (portuguese && /advérbio/.test(t)) {
    add("Em “O candidato respondeu muito rapidamente”, “muito” modifica:", "O advérbio “rapidamente”, intensificando-o.", ["O substantivo “candidato”.", "O artigo “O”.", "O verbo “respondeu” como objeto."], "“Muito” intensifica o advérbio “rapidamente”. Advérbios podem modificar outros advérbios.");
    add("Em “Talvez a prova seja adiada”, “talvez” expressa:", "Dúvida ou possibilidade.", ["Afirmação categórica.", "Lugar.", "Modo obrigatório."], "“Talvez” é advérbio que marca incerteza e normalmente aparece associado ao subjuntivo.");
    add("Em “Os candidatos chegaram cedo demais”, a expressão “cedo demais” indica:", "Circunstância de tempo com intensificação.", ["Circunstância de lugar.", "Causa e consequência.", "Condição e concessão."], "“Cedo” indica tempo; “demais” intensifica a circunstância, indicando excesso.");
  } else if (portuguese && /preposição/.test(t)) {
    add("Em “O relatório foi elaborado por servidores experientes”, a preposição “por” introduz:", "O agente da passiva.", ["O objeto direto.", "O predicativo do sujeito.", "Uma oração coordenada."], "Na voz passiva analítica, o agente da passiva indica quem pratica a ação: por servidores experientes.");
    add("Em “Estudou para a prova”, a preposição “para” estabelece relação de:", "Finalidade.", ["Oposição.", "Concessão.", "Conclusão."], "O contexto mostra o objetivo do estudo. A preposição introduz finalidade.");
    add("A preposição é considerada essencialmente relacional porque:", "Estabelece vínculo entre termos e contribui para a relação sintática e semântica.", ["Sempre funciona como núcleo do sujeito.", "Substitui o verbo da oração.", "Indica exclusivamente tempo."], "Preposições ligam termos e introduzem complementos ou adjuntos, marcando relações como causa, finalidade, origem, destino e meio.");
  } else if (portuguese && /conjunção/.test(t)) {
    add("Em “Embora estivesse cansada, a candidata concluiu a prova”, a conjunção introduz ideia de:", "Concessão.", ["Causa.", "Conclusão.", "Finalidade."], "“Embora” introduz uma circunstância que poderia impedir o fato principal, mas não o impede: valor concessivo.");
    add("Em “Não compareceu porque estava doente”, “porque” indica:", "Causa ou explicação do não comparecimento.", ["Oposição.", "Condição.", "Comparação."], "A oração introduzida por porque apresenta a razão do fato expresso na oração principal.");
    add("Em “Estudou bastante; portanto, obteve bom resultado”, “portanto” estabelece:", "Conclusão.", ["Concessão.", "Alternância.", "Proporção."], "“Portanto” é conectivo conclusivo. Ele apresenta uma conclusão decorrente da informação anterior.");
  } else if (portuguese && /classe|substantivo|adjetivo|numeral|pronome|verbo|advérbio|preposição|conjunção|morfologia/.test(t)) {
    add("Em “Os dois relatórios chegaram ontem”, as palavras “dois” e “ontem” são, respectivamente:", "Numeral e advérbio.", ["Pronome e adjetivo.", "Substantivo e verbo.", "Artigo e preposição."], "“Dois” quantifica o substantivo relatórios, sendo numeral. “Ontem” modifica a circunstância temporal do verbo chegaram, sendo advérbio.");
    add("Em “Embora estivesse cansado, continuou trabalhando”, a palavra “embora” estabelece relação de:", "Concessão.", ["Causa.", "Conclusão.", "Adição."], "“Embora” introduz oração subordinada adverbial concessiva: apresenta um fato que poderia impedir a ação, mas não a impede.");
    add("Em “A resposta foi extremamente clara”, “extremamente” modifica:", "O adjetivo “clara”, intensificando-o.", ["O substantivo “resposta”.", "O verbo “foi” como objeto.", "O artigo “A”."], "O advérbio de intensidade modifica o adjetivo clara, elevando seu grau.");
  } else if (portuguese && /ortograf|emprego das letras|acentua/.test(t)) {
    add("Assinale a frase em que a palavra está corretamente empregada.", "A viagem foi cancelada por causa da chuva.", ["A viajem foi cancelada por causa da chuva.", "O agente fez uma viajem longa.", "A viajem dos documentos ocorreu ontem."], "“Viagem” é substantivo e se escreve com g. “Viajem” com j é forma verbal: espero que eles viajem.");
    add("Em qual alternativa todas as palavras estão acentuadas corretamente?", "público, saída, também", ["publico, saìda, tambem", "público, saìda, tambêm", "públíco, saída, tambem"], "“Público” é proparoxítona; “saída” apresenta hiato com i tônico; “também” é oxítona terminada em -em.");
    add("A palavra “mas” pode ser substituída, sem alterar a relação de sentido, por:", "Porém.", ["Mais.", "Mal.", "Portanto."], "“Mas” é conjunção adversativa. “Porém” mantém a ideia de oposição; “mais” indica quantidade.");
  } else if (english && /simple present|present simple/.test(t)) {
    add("Choose the grammatically correct sentence.", "She doesn't work on Sundays.", ["She don't works on Sundays.", "She doesn't works on Sundays.", "She not work on Sundays."], "In the third person singular, the auxiliary does carries the tense and the main verb returns to the base form: doesn't work.");
    add("Complete: “___ your brother usually ___ breakfast at home?”", "Does / have", ["Do / has", "Does / has", "Is / have"], "Questions in the Simple Present use does with he/she/it. After does, use the base form have, not has.");
    add("“They rarely arrive late.” The adverb “rarely” expresses:", "Frequency.", ["Place.", "Manner.", "Possibility."], "Rarely indicates how often an action happens. It is an adverb of frequency.");
  } else if (english && /present continuous/.test(t)) {
    add("Choose the correct sentence for an action happening now.", "The students are taking an exam now.", ["The students taking an exam now.", "The students is taking an exam now.", "The students do taking an exam now."], "Present Continuous = am/is/are + verb-ing. The plural subject students takes are.");
    add("Complete: “Look! It ___.”", "is raining", ["rains yesterday", "rain", "does raining"], "Look! points to evidence in the present. Use is + raining for an action in progress.");
    add("Which sentence is grammatically correct?", "Are you studying at the moment?", ["Do you studying at the moment?", "Are you study at the moment?", "You are study at the moment?"], "In questions, invert the auxiliary be and the subject, keeping the main verb in -ing form.");
  } else if (english && /past simple/.test(t)) {
    add("Choose the correct question in the Past Simple.", "Did they visit the museum?", ["Did they visited the museum?", "Do they visited the museum?", "Were they visit the museum?"], "Did marks the past tense. The main verb remains in its base form: visit.");
    add("Complete: “We ___ the match last night.”", "watched", ["watch", "have watched", "watching"], "Last night identifies a finished past time. The regular verb watch takes -ed in the Past Simple.");
    add("Which is an irregular past form?", "bought", ["buyed", "buying", "buys"], "Buy is irregular: buy, bought, bought. It does not form the past with -ed.");
  } else if (english && /present perfect/.test(t)) {
    add("Choose the sentence that correctly describes an experience without specifying when it happened.", "I have visited London.", ["I have visited London yesterday.", "I has visited London.", "I am visit London."], "Present Perfect uses have/has + past participle and can express life experience. A finished time expression such as yesterday normally calls for Past Simple.");
    add("Complete: “She has lived here ___ 2020.”", "since", ["for", "during", "from"], "Since introduces the starting point of a period. For introduces its duration, such as for six years.");
    add("Which sentence describes an action that began in the past and continues now?", "They have worked here for five years.", ["They worked here yesterday.", "They are work here for five years.", "They have work here yesterday."], "Present Perfect can connect a past beginning to the present. Have + past participle is required.");
  } else if (english && /article|artigo/.test(t)) {
    add("Choose the correct article: “She waited for ___ hour.”", "an", ["a", "the", "no article"], "Hour begins with a vowel sound because h is silent. A/an depends on pronunciation, not merely the first written letter.");
    add("Choose the correct phrase.", "a university", ["an university", "the university" , "an hour university"], "University begins with the consonant sound /juː/, so the indefinite article is a.");
    add("When is “the” normally appropriate?", "When the listener can identify the specific referent.", ["Before every singular noun.", "Only before plural nouns.", "Whenever a noun begins with a vowel."], "The is the definite article. It marks a referent identifiable from context, shared knowledge or prior mention.");
  } else if (english && /modal|can|could|must|may|might|would|should|ought/.test(t)) {
    add("Which sentence expresses prohibition?", "You mustn't enter this area.", ["You don't have to enter this area.", "You should enter this area.", "You may enter this area."], "Mustn't means that something is prohibited. Don't have to means there is no obligation, which is different.");
    add("Choose the best advice.", "You should check the information before submitting it.", ["You mustn't check the information.", "You can to check the information.", "You should checking the information."], "Should expresses advice and is followed by the base form of the verb without to.");
    add("In “It may rain later”, “may” expresses:", "Possibility.", ["Past obligation.", "Prohibition.", "Habit."], "May indicates possibility in this context. Modal meaning depends on the situation.");
  } else if (english && /preposition|preposição/.test(t)) {
    add("Choose the correct preposition: “The meeting starts ___ 8 a.m.”", "at", ["in", "on", "for"], "At is used for a specific clock time. In is common for months/years and on for days/dates.");
    add("Complete: “The report is ___ the table.”", "on", ["at", "in", "by"], "On indicates contact with a surface. In indicates enclosure; at often marks a point or location.");
    add("Which phrase is correct?", "interested in music", ["interested on music", "interested at music", "interested for music"], "The adjective interested is conventionally followed by in. Learn prepositions together with the words that govern them.");
  } else if (english && /past continuous/.test(t)) {
    add("Complete: “At 9 p.m. yesterday, I ___ a book.”", "was reading", ["read", "am reading", "have read"], "Past Continuous usa was/were + verbo em -ing para uma ação em andamento em um momento passado específico.");
    add("Choose the sentence that correctly combines an ongoing action and an interrupting event.", "She was cooking when the phone rang.", ["She cooked when the phone was ringing always.", "She is cooking when the phone rang.", "She were cooking when the phone rang."], "A ação em progresso usa Past Continuous (was cooking); o evento pontual que a interrompe usa Past Simple (rang).");
    add("In “While they were walking, it started to rain”, the verb phrase “were walking” expresses:", "An action in progress in the past.", ["A completed action before another past action.", "A habitual action in the present.", "A future plan."], "Were walking is Past Continuous and presents an action underway when another event occurred.");
  } else if (english && /future|going to|will|shall/.test(t)) {
    add("The phone is ringing. You decide at that moment to answer it. Choose the most natural sentence.", "I'll answer it.", ["I'm going to answered it.", "I answering it yesterday.", "I will to answer it."], "Will is commonly used for a spontaneous decision made at the moment of speaking. It is followed by the base verb.");
    add("Look at those dark clouds! It ___ rain.", "is going to", ["will to", "is", "going"], "Be going to is commonly used for a prediction based on present evidence, such as visible dark clouds.");
    add("Choose the grammatically correct future form.", "They will arrive tomorrow.", ["They will arrives tomorrow.", "They are will arrive tomorrow.", "They will to arrive tomorrow."], "After will, use the base form of the verb without -s or to.");
  } else if (english && /gerund|infinitive/.test(t)) {
    add("Choose the correct completion: “She enjoys ___ novels.”", "reading", ["to read", "read", "reads"], "Enjoy is normally followed by a gerund (-ing): enjoys reading.");
    add("What is the difference between “stop smoking” and “stop to smoke”?", "The first means quit smoking; the second means interrupt another activity in order to smoke.", ["They always have exactly the same meaning.", "The first expresses future and the second past.", "The first is passive and the second imperative."], "Some verbs change meaning according to the complement. Stop + gerund means cease the activity; stop + infinitive means pause another action for a purpose.");
    add("Which sentence is correct after the modal verb “must”?", "You must leave now.", ["You must to leave now.", "You must leaving now.", "You must leaves now."], "Modal verbs are normally followed by the bare infinitive, without to and without third-person -s.");
  } else if (english && /phrasal/.test(t)) {
    add("Choose the correct sentence using the separable phrasal verb “turn off”.", "Please turn it off.", ["Please turn off it.", "Please off turn it.", "Please turning it off."], "With a separable phrasal verb and an object pronoun, the pronoun normally goes between the verb and particle: turn it off.");
    add("In “She looks after her younger brother”, “look after” means:", "Take care of.", ["Search for briefly.", "Look at.", "Wait for."], "Look after is a phrasal verb meaning take care of. Its meaning cannot be obtained by translating each word separately.");
    add("Which sentence uses “give up” correctly to mean quit?", "He gave up smoking last year.", ["He gave smoking up to last year.", "He gave up to smoke last year.", "He give up smoking last year."], "Give up + gerund means stop doing an activity. In the Past Simple, give becomes gave.");
  } else if (english && /tag question/.test(t)) {
    add("Complete: “You have finished the task, ___?”", "haven't you", ["don't you", "have you", "aren't you"], "Afirmative clause with have as auxiliary takes a negative tag with the same auxiliary and subject pronoun.");
    add("Complete: “She doesn't drive, ___?”", "does she", ["doesn't she", "is she", "did she"], "A negative statement normally takes a positive tag. The auxiliary does is repeated and the subject is replaced by she.");
    add("Choose the correct tag: “Let's start, ___?”", "shall we", ["do we", "will you", "aren't we"], "The conventional tag after Let's is shall we.");
  } else if (english && /substantivo|noun/.test(t)) {
    add("Choose the correct plural form of “child”.", "children", ["childs", "childes", "childrens"], "Child has an irregular plural: children. It does not take the regular -s ending.");
    add("Which noun is normally uncountable when referring to the substance?", "information", ["chair", "apple", "ticket"], "Information is normally uncountable in English. Use some information or a piece of information, not “an information”.");
    add("Complete: “There isn't ___ milk left.”", "much", ["many", "few", "several"], "Milk is uncountable in this meaning. Much is used with uncountable nouns, especially in negatives and questions.");
  } else if (english && /adjetivo|advérbio|adjective|adverb/.test(t)) {
    add("Choose the correct form: “She is a ___ driver.”", "careful", ["carefully", "care", "carefulness"], "The adjective careful describes the noun driver. Carefully is an adverb and would modify a verb.");
    add("Choose the correct sentence.", "He speaks English fluently.", ["He speaks English fluent.", "He fluent speaks English.", "He is speak English fluently."], "Fluently is an adverb modifying speaks. Fluent is an adjective.");
    add("What is the comparative form of “good”?", "better", ["gooder", "more good", "best"], "Good has an irregular comparative: better. Best is the superlative.");
  } else if (english) {
    add("In “Mary likes John. She likes him”, the words “she” and “him” are:", "Subject pronoun and object pronoun.", ["Object pronoun and subject pronoun.", "Possessive adjective and reflexive pronoun.", "Articles."], "She functions as the subject of likes. Him is the object receiving the action.");
    add("Choose the correct sentence.", "She drives carefully.", ["She drives careful.", "She careful drives.", "She is drive carefully."], "Carefully is an adverb modifying the verb drives. Careful is an adjective and normally modifies a noun.");
    add("In “Turn it off”, the pronoun is placed:", "Between the verb and the particle in a separable phrasal verb.", ["After the particle in every phrasal verb.", "Before the subject.", "At the end because pronouns cannot split phrasal verbs."], "With separable phrasal verbs such as turn off, an object pronoun must normally appear between verb and particle.");
  } else if (history && /pré-colonial/.test(t)) {
    add("Na periodização didática do Brasil pré-colonial, qual atividade marcou a presença portuguesa antes da colonização sistemática?", "Exploração do pau-brasil, escambo e expedições de reconhecimento e guarda.", ["Mineração aurífera em larga escala e interiorização maciça.", "Plantation açucareira plenamente estruturada em todo o território.", "Industrialização voltada ao mercado interno."], "O período convencional de 1500 a 1530 foi marcado pela exploração do pau-brasil, escambo e expedições. A colonização sistemática se intensificou a partir de 1530.");
    add("Por que o escambo não deve ser descrito como relação necessariamente igualitária?", "Porque ocorreu em contexto de interesses assimétricos e de expansão do controle colonial.", ["Porque não envolvia troca de bens.", "Porque eliminou conflitos entre europeus e povos indígenas.", "Porque todos os grupos indígenas compartilhavam uma única organização."], "A troca de trabalho e conhecimentos por objetos europeus ocorreu em relações de poder desiguais, que se transformaram com a ocupação, a violência e a imposição colonial.");
    add("Qual cuidado é essencial ao estudar sociedades indígenas no período colonial?", "Reconhecer a diversidade de povos, línguas, organizações e estratégias de resistência.", ["Tratá-las como uma sociedade homogênea.", "Considerar os relatos coloniais descrições neutras.", "Supor ausência de organização política."], "Os povos originários eram diversos. Fontes coloniais devem ser contextualizadas, pois expressam o olhar e os interesses de seus autores.");
  } else if (history && /independência|conjuração|inconfidência|emancipa/.test(t)) {
    add("Qual diferença geral entre a Inconfidência Mineira e a Conjuração Baiana é destacada pela historiografia?", "A Conjuração Baiana teve participação popular mais ampla e reivindicações sociais mais abrangentes.", ["A Inconfidência Mineira defendia necessariamente a abolição imediata e igualdade social plena.", "A Conjuração Baiana foi um movimento exclusivamente aristocrático.", "Ambas foram movimentos idênticos, sem diferenças de composição ou projeto."], "Os movimentos tinham projetos e bases sociais diferentes. A Conjuração Baiana reuniu participação popular e demandas sociais mais amplas, enquanto a Inconfidência foi articulada majoritariamente por setores da elite local.");
    add("Qual fator ajuda a explicar os movimentos emancipacionistas no mundo luso-americano?", "A combinação de ideias iluministas, crises fiscais, conflitos locais e transformações atlânticas.", ["Uma causa única, idêntica em todas as capitanias.", "A ausência de circulação de ideias políticas.", "A inexistência de conflitos entre grupos coloniais."], "Os movimentos resultaram de múltiplos fatores e apresentaram projetos distintos. Não devem ser reduzidos a uma causa ou a um programa uniforme.");
    add("Por que 1822 deve ser compreendido como parte de um processo?", "Porque a separação política foi precedida por transformações e disputas que não se resumem a um único episódio.", ["Porque não houve ruptura política.", "Porque a independência ocorreu antes de 1808.", "Porque foi resultado exclusivamente militar."], "A independência envolveu mudanças desde a transferência da Corte, tensões políticas, interesses econômicos e disputas entre grupos.");
  } else if (history && /regencial/.test(t)) {
    add("Qual característica marcou o Período Regencial?", "Disputas entre centralização e autonomia, acompanhadas de revoltas regionais diversas.", ["Estabilidade política sem conflitos regionais.", "Governo pessoal de D. Pedro II desde 1831.", "Abolição imediata da escravidão."], "A menoridade de D. Pedro II abriu período de disputas políticas e revoltas com causas e composições distintas.");
    add("O Ato Adicional de 1834 é associado a qual movimento político?", "Ampliação da descentralização política.", ["Restauração integral do absolutismo.", "Proclamação da República.", "Extinção das assembleias provinciais."], "O Ato Adicional ampliou a autonomia provincial; posteriormente, o Regresso Conservador retomou tendências centralizadoras.");
    add("Por que é incorreto tratar Cabanagem, Farroupilha e Balaiada como manifestações idênticas?", "Porque tiveram regiões, grupos sociais, reivindicações e trajetórias diferentes.", ["Porque ocorreram todas na mesma cidade.", "Porque não envolveram tensões sociais.", "Porque foram movimentos exclusivamente externos."], "A comparação histórica exige distinguir contexto, composição, objetivos, duração, repressão e resultados de cada revolta.");
  } else if (history && /segundo reinado|abolic|café|paraguai/.test(t)) {
    add("Qual foi o efeito jurídico da Lei Eusébio de Queirós, de 1850?", "Proibiu o tráfico transatlântico de pessoas escravizadas, sem abolir a escravidão.", ["Aboliu imediatamente a escravidão no Brasil.", "Concedeu liberdade a todos os filhos de pessoas escravizadas.", "Instituiu o trabalho assalariado obrigatório."], "A lei combateu o tráfico transatlântico, mas a escravidão permaneceu até 1888. Não confunda com a Lei Áurea.");
    add("Qual afirmação sobre a abolição em 1888 é historicamente adequada?", "Extinguiu juridicamente a escravidão, mas não assegurou ampla reparação ou integração social.", ["Foi acompanhada de reforma agrária e reparação universal.", "Eliminou imediatamente as desigualdades raciais.", "Ocorreu antes da Lei Eusébio de Queirós."], "A Lei Áurea aboliu juridicamente a escravidão, mas não criou políticas abrangentes de reparação e inclusão para a população liberta.");
    add("A expansão cafeeira no Segundo Reinado deve ser relacionada a:", "Transformações econômicas, trabalho escravizado e imigrante, infraestrutura e disputas políticas.", ["Uma economia sem conexão com o mercado externo.", "O desaparecimento imediato da escravidão.", "A ausência de mudanças territoriais."], "A economia cafeeira articulou mercado externo, expansão territorial, infraestrutura e mudanças nas relações de trabalho.");
  } else if (history && /segundo governo vargas|governo dutra|governo jk|governo jânio|governo jango|joão goulart|castello branco|costa e silva|médici|geisel|figueiredo/.test(t)) {
    add("No governo Dutra (1946-1951), qual orientação marcou a política externa brasileira no início da Guerra Fria?", "Alinhamento aos Estados Unidos e rompimento de relações diplomáticas com a União Soviética.", ["Aliança militar formal com a União Soviética.", "Neutralidade absoluta e isolamento internacional.", "Integração política imediata com Cuba."], "O governo Dutra alinhou-se ao bloco liderado pelos Estados Unidos no contexto da Guerra Fria e rompeu relações com a URSS em 1947.");
    add("O Plano de Metas do governo Juscelino Kubitschek tinha como lema:", "Cinquenta anos em cinco.", ["Brasil: ame-o ou deixe-o.", "O petróleo é nosso.", "Diretas já."], "O Plano de Metas buscava acelerar o desenvolvimento, com investimentos em energia, transporte, indústria, alimentação e educação, sintetizados no lema cinquenta anos em cinco.");
    add("A renúncia de Jânio Quadros, em 1961, provocou uma crise política relacionada:", "À resistência de setores militares e civis à posse do vice-presidente João Goulart.", ["À abdicação de D. Pedro I.", "À promulgação do AI-5.", "À Proclamação da República."], "A renúncia abriu uma crise sucessória. A posse de João Goulart enfrentou resistência, contornada inicialmente pela adoção do parlamentarismo.");
  } else if (history && /vargas|estado novo|1930/.test(t)) {
    add("Qual característica distingue o Estado Novo (1937-1945)?", "Regime ditatorial, com centralização, censura e repressão política.", ["Pluralismo partidário irrestrito e eleições presidenciais regulares.", "Descentralização completa do poder.", "Ausência de intervenção estatal na economia."], "O golpe de 1937 instaurou ditadura, fechou o Congresso e restringiu liberdades. A centralização e a propaganda foram marcas do período.");
    add("Como interpretar a legislação trabalhista da Era Vargas?", "Como ampliação de direitos formais combinada a mecanismos de controle estatal das relações de trabalho.", ["Como simples retirada de qualquer regulação estatal.", "Como abolição imediata das desigualdades trabalhistas.", "Como política sem relação com industrialização."], "A legislação reconheceu direitos, mas também integrou um projeto de organização e controle estatal dos sindicatos e trabalhadores.");
    add("Qual sequência apresenta corretamente as fases da Era Vargas?", "Governo Provisório, Governo Constitucional e Estado Novo.", ["Estado Novo, Governo Provisório e Segundo Reinado.", "República Velha, Regência e Estado Novo.", "Governo Constitucional, Primeira República e Estado Novo."], "A periodização usual distingue 1930-1934, 1934-1937 e 1937-1945, com mudanças institucionais relevantes.");
  } else if (history && /primeiro reinado|constituição de 1824|abdicação|cisplatina/.test(t)) {
    add("Qual característica marcou a Constituição de 1824?", "A instituição do Poder Moderador, exercido pelo imperador, além dos poderes Executivo, Legislativo e Judiciário.", ["A adoção do parlamentarismo republicano.", "A extinção do Poder Executivo.", "A adoção imediata do voto universal feminino."], "A Constituição de 1824 estabeleceu quatro poderes, incluindo o Moderador, que ampliava a capacidade de intervenção do imperador na organização política.");
    add("A Confederação do Equador (1824) relaciona-se principalmente:", "À oposição ao centralismo e ao autoritarismo do governo de D. Pedro I, no contexto da Constituição de 1824.", ["À defesa do retorno do domínio português.", "À campanha pela restauração do Estado Novo.", "À reação contra a Lei Áurea."], "O movimento expressou oposição ao centralismo imperial e às condições políticas do Primeiro Reinado, especialmente em Pernambuco e províncias próximas.");
    add("A Guerra da Cisplatina contribuiu para a crise do Primeiro Reinado porque:", "Gerou custos, desgaste político e terminou com a independência da Cisplatina como Uruguai.", ["Resultou na anexação permanente do Uruguai ao Brasil.", "Eliminou a dívida externa brasileira.", "Provocou a abdicação imediata de D. Pedro II."], "A guerra foi onerosa e impopular. A derrota diplomática e a independência uruguaia agravaram o desgaste do governo de D. Pedro I.");
  } else if (history && /primeira república|república da espada|coronelismo|café com leite|canudos|contestado|tenentismo|coluna prestes|revolta da vacina|chibata/.test(t)) {
    add("O coronelismo na Primeira República estava associado:", "Ao poder local de grandes proprietários, controle político e práticas de dependência eleitoral.", ["À participação eleitoral plenamente livre e sem coerção.", "À centralização absoluta das decisões nos sindicatos urbanos.", "À ausência de relações entre poder econômico e política."], "O coronelismo articulava poder local, clientelismo e controle eleitoral. O voto de cabresto é uma de suas práticas associadas.");
    add("Canudos e Contestado podem ser comparados por:", "Terem sido conflitos sociais rurais com forte repressão estatal, mas contextos e lideranças distintos.", ["Serem revoltas urbanas idênticas no mesmo estado.", "Terem sido movimentos exclusivamente militares.", "Não apresentarem dimensão religiosa ou social."], "Os dois conflitos envolveram tensões sociais, disputas territoriais e repressão, mas ocorreram em regiões e contextos específicos.");
    add("O Tenentismo criticava, entre outros aspectos:", "As estruturas oligárquicas da Primeira República e defendia reformas políticas.", ["A industrialização como fenômeno inexistente.", "A abolição da República e retorno à monarquia como pauta única.", "A política externa do Estado Novo."], "O movimento reuniu jovens oficiais críticos ao sistema oligárquico, à fraude eleitoral e à estrutura política da Primeira República.");
  } else if (history && /1945|ditadura militar|castello branco|costa e silva|médici|geisel|figueiredo|redemocratização/.test(t)) {
    add("O AI-5, decretado em 1968, representou:", "O endurecimento da ditadura, ampliando poderes repressivos e restringindo garantias políticas.", ["A convocação de eleições diretas para presidente.", "A promulgação da Constituição de 1988.", "O fim imediato da censura."], "O AI-5 aprofundou o autoritarismo, permitiu medidas excepcionais e marcou o período mais repressivo da ditadura.");
    add("A abertura política do governo Geisel foi apresentada como:", "Lenta, gradual e segura, conduzida sob controle do regime.", ["Ruptura imediata e incondicional com o regime.", "Restauração da monarquia.", "Implantação de eleições diretas para presidente em 1974."], "A abertura foi conduzida gradualmente e sob controle do governo militar, em meio a disputas internas e pressões sociais.");
    add("A campanha Diretas Já, na Nova República em formação, defendia:", "Eleição direta para a Presidência da República.", ["A volta do voto censitário.", "A extinção do Congresso Nacional.", "A prorrogação automática do mandato militar."], "A mobilização das Diretas Já pressionou pela retomada da escolha direta do presidente, embora a emenda não tenha sido aprovada naquele momento.");
  } else if (history && /nova república|plano real|hiperinflação|collor|sarney|fernando henrique|constituição de 1988/.test(t)) {
    add("A Constituição Federal de 1988 ficou conhecida como Constituição Cidadã porque:", "Ampliou o reconhecimento de direitos e garantias e consolidou a redemocratização.", ["Restabeleceu o Poder Moderador.", "Eliminou direitos sociais.", "Instituiu eleições indiretas permanentes."], "A Constituição de 1988 ampliou direitos civis, políticos e sociais e reorganizou instituições após a ditadura.");
    add("O Plano Real, implantado em 1994, teve como objetivo central:", "Estabilizar a moeda e controlar a hiperinflação.", ["Substituir o real pelo cruzeiro.", "Congelar salários por tempo indeterminado.", "Reintroduzir a indexação generalizada."], "O Plano Real combinou medidas de transição monetária e reorganização econômica para interromper a inflação elevada.");
    add("O impeachment de Fernando Collor ocorreu em contexto de:", "Denúncias de corrupção, crise política e mobilização social.", ["Guerra externa contra países vizinhos.", "Aprovação de uma nova Constituição monárquica.", "Extinção do sistema presidencialista."], "O processo foi marcado por denúncias, investigações e pressão política e social, culminando no afastamento e posterior renúncia.");
  } else if (history && /primeiro reinado|constituição de 1824|abdicação|cisplatina/.test(t)) {
    add("Qual característica marcou a Constituição de 1824?", "A instituição do Poder Moderador, exercido pelo imperador, além dos poderes Executivo, Legislativo e Judiciário.", ["A adoção do parlamentarismo republicano.", "A extinção do Poder Executivo.", "A adoção imediata do voto universal feminino."], "A Constituição de 1824 estabeleceu quatro poderes, incluindo o Moderador, que ampliava a capacidade de intervenção do imperador na organização política.");
    add("A Confederação do Equador (1824) relaciona-se principalmente:", "À oposição ao centralismo e ao autoritarismo do governo de D. Pedro I, no contexto da Constituição de 1824.", ["À defesa do retorno do domínio português.", "À campanha pela restauração do Estado Novo.", "À reação contra a Lei Áurea."], "O movimento expressou oposição ao centralismo imperial e às condições políticas do Primeiro Reinado, especialmente em Pernambuco e províncias próximas.");
    add("A Guerra da Cisplatina contribuiu para a crise do Primeiro Reinado porque:", "Gerou custos, desgaste político e terminou com a independência da Cisplatina como Uruguai.", ["Resultou na anexação permanente do Uruguai ao Brasil.", "Eliminou a dívida externa brasileira.", "Provocou a abdicação imediata de D. Pedro II."], "A guerra foi onerosa e impopular. A derrota diplomática e a independência uruguaia agravaram o desgaste do governo de D. Pedro I.");
  } else if (history && /primeira república|república da espada|coronelismo|café com leite|canudos|contestado|tenentismo|coluna prestes|revolta da vacina|chibata/.test(t)) {
    add("O coronelismo na Primeira República estava associado:", "Ao poder local de grandes proprietários, controle político e práticas de dependência eleitoral.", ["À participação eleitoral plenamente livre e sem coerção.", "À centralização absoluta das decisões nos sindicatos urbanos.", "À ausência de relações entre poder econômico e política."], "O coronelismo articulava poder local, clientelismo e controle eleitoral. O voto de cabresto é uma de suas práticas associadas.");
    add("Canudos e Contestado podem ser comparados por:", "Terem sido conflitos sociais rurais com forte repressão estatal, mas contextos e lideranças distintos.", ["Serem revoltas urbanas idênticas no mesmo estado.", "Terem sido movimentos exclusivamente militares.", "Não apresentarem dimensão religiosa ou social."], "Os dois conflitos envolveram tensões sociais, disputas territoriais e repressão, mas ocorreram em regiões e contextos específicos.");
    add("O Tenentismo criticava, entre outros aspectos:", "As estruturas oligárquicas da Primeira República e defendia reformas políticas.", ["A industrialização como fenômeno inexistente.", "A abolição da República e retorno à monarquia como pauta única.", "A política externa do Estado Novo."], "O movimento reuniu jovens oficiais críticos ao sistema oligárquico, à fraude eleitoral e à estrutura política da Primeira República.");
  } else if (history && /1945|ditadura militar|castello branco|costa e silva|médici|geisel|figueiredo|redemocratização/.test(t)) {
    add("O AI-5, decretado em 1968, representou:", "O endurecimento da ditadura, ampliando poderes repressivos e restringindo garantias políticas.", ["A convocação de eleições diretas para presidente.", "A promulgação da Constituição de 1988.", "O fim imediato da censura."], "O AI-5 aprofundou o autoritarismo, permitiu medidas excepcionais e marcou o período mais repressivo da ditadura.");
    add("A abertura política do governo Geisel foi apresentada como:", "Lenta, gradual e segura, conduzida sob controle do regime.", ["Ruptura imediata e incondicional com o regime.", "Restauração da monarquia.", "Implantação de eleições diretas para presidente em 1974."], "A abertura foi conduzida gradualmente e sob controle do governo militar, em meio a disputas internas e pressões sociais.");
    add("A campanha Diretas Já, na Nova República em formação, defendia:", "Eleição direta para a Presidência da República.", ["A volta do voto censitário.", "A extinção do Congresso Nacional.", "A prorrogação automática do mandato militar."], "A mobilização das Diretas Já pressionou pela retomada da escolha direta do presidente, embora a emenda não tenha sido aprovada naquele momento.");
  } else if (history && /nova república|plano real|hiperinflação|collor|sarney|fernando henrique|constituição de 1988/.test(t)) {
    add("A Constituição Federal de 1988 ficou conhecida como Constituição Cidadã porque:", "Ampliou o reconhecimento de direitos e garantias e consolidou a redemocratização.", ["Restabeleceu o Poder Moderador.", "Eliminou direitos sociais.", "Instituiu eleições indiretas permanentes."], "A Constituição de 1988 ampliou direitos civis, políticos e sociais e reorganizou instituições após a ditadura.");
    add("O Plano Real, implantado em 1994, teve como objetivo central:", "Estabilizar a moeda e controlar a hiperinflação.", ["Substituir o real pelo cruzeiro.", "Congelar salários por tempo indeterminado.", "Reintroduzir a indexação generalizada."], "O Plano Real combinou medidas de transição monetária e reorganização econômica para interromper a inflação elevada.");
    add("O impeachment de Fernando Collor ocorreu em contexto de:", "Denúncias de corrupção, crise política e mobilização social.", ["Guerra externa contra países vizinhos.", "Aprovação de uma nova Constituição monárquica.", "Extinção do sistema presidencialista."], "O processo foi marcado por denúncias, investigações e pressão política e social, culminando no afastamento e posterior renúncia.");
  } else if (history) {
    add("Qual procedimento produz uma análise histórica mais consistente de um processo?", "Relacionar contexto, grupos envolvidos, interesses, causas, acontecimentos, consequências e permanências.", ["Explicar o processo por uma única causa sem examinar evidências.", "Aplicar valores atuais aos agentes do passado sem contextualização.", "Memorizar datas isoladas e dispensar relações temporais."], "A análise histórica contextualiza agentes e estruturas, distingue causas imediatas e profundas e observa mudanças e permanências, evitando anacronismo e monocausalidade.");
    add("Ao utilizar um documento produzido por uma autoridade colonial, o historiador deve:", "Considerar autoria, finalidade, contexto, público e interesses presentes na fonte.", ["Tratá-lo como relato neutro e completo.", "Ignorar a data e as condições de produção.", "Supor que representa igualmente todos os grupos sociais."], "Fontes são evidências situadas. A crítica documental examina quem produziu, por que, para quem e quais vozes ficaram ausentes.");
    add("Uma explicação que identifica apenas o evento imediatamente anterior a outro como sua causa é insuficiente porque:", "Pode confundir causa imediata com fatores estruturais e processos de longa duração.", ["A história não possui relações causais.", "Todo acontecimento tem apenas uma causa.", "A cronologia é irrelevante para a análise."], "Processos históricos geralmente combinam condições estruturais, conjunturas e desencadeadores. A explicação deve demonstrar as relações entre eles.");
  } else if (geography && /clima|tempo atmosférico|vegetação|bioma|relevo|hidrografia|solo/.test(t) && !/estrutura geológica|geomorfologia|recursos hídricos|bacias hidrográficas|aquíferos|hidrovias|tipos de solos/.test(t)) {
    add("Qual alternativa distingue corretamente tempo atmosférico e clima?", "Tempo é a condição momentânea da atmosfera; clima corresponde a padrões observados em períodos longos.", ["Tempo e clima são sinônimos.", "Clima descreve apenas a temperatura de um dia.", "Tempo é a média atmosférica de décadas."], "Tempo é a condição atmosférica em um momento ou curto período. Clima é caracterizado por padrões e médias de longo prazo.");
    add("A retirada da cobertura vegetal de uma encosta pode aumentar a erosão principalmente porque:", "Reduz a proteção do solo e pode elevar o escoamento superficial.", ["Aumenta necessariamente a infiltração em qualquer solo.", "Elimina a ação da gravidade.", "Impede o transporte de sedimentos."], "A vegetação intercepta chuva, favorece estabilidade e infiltração. Sua retirada pode expor o solo ao impacto da água e intensificar o escoamento e a erosão.");
    add("Por que não se deve generalizar o impacto do desmatamento para todos os biomas?", "Porque clima, solo, relevo, espécies e regimes hídricos variam entre os ambientes.", ["Porque biomas não possuem componentes naturais.", "Porque a ação humana não altera sistemas naturais.", "Porque todos os biomas têm a mesma dinâmica ecológica."], "Os impactos dependem das características e interações locais. Uma análise geográfica considera especificidades ambientais e escala.");
  } else if (geography && /popula|demogra|migra|urban|cidade/.test(t) && !/urbanização|rede urbana|regiões metropolitanas|ride|problemas urbanos/.test(t)) {
    add("Uma cidade recebe migrantes, mas apresenta saldo natural negativo. Sua população pode crescer?", "Sim, se o saldo migratório positivo superar o crescimento vegetativo negativo.", ["Não, pois a população só cresce por nascimentos.", "Não, porque migração não altera o total populacional.", "Sim, apenas se a mortalidade for zero."], "Crescimento total combina crescimento vegetativo (nascimentos menos mortes) e saldo migratório (imigração menos emigração).");
    add("A densidade demográfica corresponde a:", "População dividida pela área territorial.", ["Número de habitantes nascidos no ano.", "Proporção de população urbana.", "Diferença entre imigração e emigração."], "Densidade demográfica é uma relação entre habitantes e área. Não equivale ao tamanho absoluto da população nem à taxa de urbanização.");
    add("A urbanização é medida principalmente pela:", "Proporção da população que vive em áreas urbanas.", ["Quantidade total de municípios.", "Taxa de natalidade rural.", "Área territorial de cada cidade isoladamente."], "Urbanização refere-se ao aumento da parcela urbana da população, não simplesmente ao crescimento absoluto de uma cidade.");
  } else if (geography && /econom|agric|indústr|energia|transporte|comércio/.test(t) && !/industrialização|indústria|mercosul|comércio exterior|globalização|parceiros econômicos/.test(t)) {
    add("A expansão de uma fronteira agrícola pode gerar crescimento econômico e, simultaneamente:", "Pressão sobre vegetação, água, terras e comunidades locais.", ["Eliminar automaticamente conflitos fundiários.", "Impedir qualquer aumento de exportações.", "Produzir apenas efeitos positivos e uniformes."], "A análise geográfica considera efeitos econômicos e socioambientais simultâneos, além de distribuição desigual de custos e benefícios.");
    add("A localização de uma indústria tende a considerar:", "Infraestrutura, energia, mão de obra, fornecedores, mercado e logística.", ["Apenas a distância em linha reta da capital.", "Somente as condições climáticas.", "Exclusivamente a disponibilidade de um único recurso."], "A localização resulta da combinação de fatores produtivos, logísticos, tecnológicos, institucionais e de mercado.");
    add("Uma rede logística influencia o espaço econômico porque:", "Conecta áreas produtoras, centros de distribuição e mercados, alterando fluxos e custos.", ["Elimina as desigualdades regionais por definição.", "Impede a circulação de mercadorias.", "Torna irrelevante a localização."], "Transportes e redes articulam produção e consumo e influenciam custos, acessibilidade e especialização territorial.");
  } else if (geography && /posição geográfica|fusos horários|limites do território/.test(t)) {
    add("Quando são 12h em Brasília (UTC−3), que horas são em uma localidade situada em UTC−4?", "11h", ["12h", "13h", "10h"], "UTC−4 está uma hora atrás de UTC−3. Portanto, 12h em Brasília correspondem a 11h na localidade.");
    add("A longitude é importante para a definição dos fusos horários porque:", "A rotação da Terra faz variar a hora solar conforme a posição leste-oeste.", ["A latitude determina diretamente a hora civil.", "A altitude altera o horário oficial.", "Os fusos são definidos pela distância até o Equador."], "A diferença de longitude está relacionada à rotação terrestre. Em termos convencionais, 15° correspondem aproximadamente a uma hora.");
    add("A linha do Equador divide o território brasileiro em quais hemisférios?", "Predominantemente nos hemisférios Norte e Sul, com a maior parte ao sul.", ["Exclusivamente no hemisfério Norte.", "Exclusivamente no hemisfério Sul.", "Nos hemisférios Oriental e Ocidental apenas."], "A linha do Equador atravessa a porção norte do Brasil. A maior parte do território brasileiro situa-se no hemisfério Sul.");
  } else if (geography && /estrutura geológica|geomorfologia|relevo|tipos de solos/.test(t)) {
    add("Escudos cristalinos brasileiros são importantes principalmente por:", "Concentrarem estruturas geológicas antigas e importantes ocorrências de minerais metálicos.", ["Serem formados exclusivamente por sedimentos recentes.", "Constituírem as principais áreas de petróleo em águas profundas.", "Não apresentarem recursos minerais."], "Escudos cristalinos são estruturas antigas, associadas a rochas ígneas e metamórficas e a importantes jazidas minerais.");
    add("As bacias sedimentares são relevantes economicamente porque:", "Podem concentrar combustíveis fósseis e aquíferos, além de depósitos sedimentares.", ["Não armazenam água subterrânea.", "São compostas apenas por rochas metamórficas.", "Impedem a formação de recursos energéticos."], "A acumulação de sedimentos ao longo do tempo pode gerar condições para petróleo, gás e aquíferos, embora isso varie por bacia.");
    add("A erosão acelerada de solos agrícolas pode ser reduzida por:", "Plantio em curvas de nível, cobertura vegetal e manejo conservacionista.", ["Retirada da vegetação e exposição do solo.", "Cultivo morro abaixo sem barreiras.", "Compactação intensa do terreno."], "Práticas conservacionistas reduzem escoamento superficial, impacto da chuva e perda de solo.");
  } else if (geography && /recursos hídricos|bacias hidrográficas|aquíferos|hidrovias/.test(t)) {
    add("Uma bacia hidrográfica é delimitada:", "Pelos divisores de água que direcionam o escoamento para um rio principal e seus afluentes.", ["Pelas fronteiras estaduais.", "Pelas linhas de latitude.", "Pelo limite entre áreas urbanas e rurais."], "A bacia reúne a área drenada por um sistema fluvial. Os divisores de água definem os limites topográficos.");
    add("O Aquífero Guarani é:", "Um importante sistema aquífero transfronteiriço da América do Sul.", ["Um rio exclusivamente brasileiro.", "Uma barragem artificial no Nordeste.", "Uma bacia oceânica."], "O Sistema Aquífero Guarani se estende por áreas do Brasil e de países vizinhos, sendo recurso estratégico de água subterrânea.");
    add("Hidrovias podem reduzir custos logísticos principalmente quando:", "Há rios navegáveis e infraestrutura adequada para transporte de cargas em grande volume.", ["Não existe conexão com áreas produtoras.", "O rio possui obstáculos sem obras ou sinalização.", "A carga é pequena e exige entrega porta a porta urgente."], "O transporte hidroviário é eficiente para grandes volumes e longas distâncias, mas depende de navegabilidade, terminais e integração logística.");
  } else if (geography && /industrialização|indústria|substituição das importações/.test(t)) {
    add("A industrialização por substituição de importações buscava:", "Produzir internamente bens antes importados, reduzindo dependência externa em determinados setores.", ["Eliminar toda a indústria nacional.", "Substituir exportações por importações de bens acabados.", "Impedir a urbanização."], "A estratégia incentivou a produção doméstica de bens industriais, com participação estatal, proteção de mercado e mudanças na estrutura produtiva.");
    add("A concentração industrial histórica no Sudeste brasileiro relaciona-se:", "À acumulação de capital, infraestrutura, mercado consumidor, mão de obra e integração logística.", ["À ausência de investimentos e infraestrutura.", "A fatores exclusivamente climáticos.", "À proibição de indústrias nas demais regiões."], "A concentração decorreu de fatores históricos e econômicos combinados, como cafeicultura, infraestrutura, mercado e políticas de industrialização.");
    add("A desconcentração industrial não significa necessariamente:", "Distribuição homogênea das atividades industriais por todo o território.", ["Deslocamento de unidades para outras regiões.", "Reorganização de cadeias produtivas.", "Busca por novos mercados e custos."], "A desconcentração pode redistribuir unidades sem eliminar desigualdades regionais. É preciso analisar localização, tecnologia e funções produtivas.");
  } else if (geography && /mercosul|comércio exterior|globalização|parceiros econômicos/.test(t)) {
    add("O Mercosul é um processo de integração regional que busca:", "Articular economias dos países participantes, com instrumentos de integração comercial e coordenação.", ["Criar um único governo nacional para todos os membros.", "Eliminar todas as fronteiras políticas.", "Substituir as moedas nacionais por uma moeda única obrigatória."], "O Mercosul é um bloco de integração econômica e política regional, com objetivos e níveis de integração definidos por tratados.");
    add("Uma balança comercial apresenta superávit quando:", "O valor das exportações supera o das importações.", ["As importações superam as exportações.", "Exportações e importações são necessariamente nulas.", "O país não participa do comércio internacional."], "Saldo comercial é exportações menos importações. Resultado positivo representa superávit.");
    add("A globalização produtiva caracteriza-se por:", "Cadeias de produção distribuídas entre países e articuladas por fluxos de capital, bens, serviços e informação.", ["Fim completo das relações comerciais.", "Produção concentrada obrigatoriamente em um único país.", "Desaparecimento das empresas transnacionais."], "A globalização integra mercados e cadeias produtivas, mas seus benefícios e custos são distribuídos de forma desigual.");
  } else if (geography && /estrutura político-administrativa|estados|municípios|divisão regional|ibge|complexos regionais|políticas públicas/.test(t)) {
    add("Quais são os entes federativos brasileiros?", "União, Estados, Distrito Federal e Municípios.", ["União, regiões e bairros.", "Estados, regiões metropolitanas e distritos.", "União e municípios apenas."], "A Federação brasileira é composta por União, Estados, Distrito Federal e Municípios, todos com autonomia nos termos da Constituição.");
    add("A regionalização do IBGE tem como finalidade principal:", "Organizar recortes territoriais para análise estatística, planejamento e divulgação de informações.", ["Criar novos estados federados.", "Substituir os governos municipais.", "Estabelecer fronteiras internacionais."], "As regiões do IBGE são recortes analíticos e administrativos, não entes federativos autônomos.");
    add("Uma política pública pode ser entendida como:", "Conjunto de decisões e ações estatais voltadas a enfrentar problemas coletivos e atender direitos ou objetivos públicos.", ["Apenas uma promessa eleitoral sem execução.", "Uma decisão privada sem impacto coletivo.", "Uma norma que dispensa avaliação de resultados."], "Políticas públicas envolvem agenda, formulação, decisão, implementação, monitoramento e avaliação, com participação de diferentes atores.");
  } else if (geography && /mercado de trabalho|desenvolvimento humano|indicadores socioeconômicos|urbanização|rede urbana|regiões metropolitanas|ride|problemas urbanos/.test(t)) {
    add("O IDH combina indicadores relacionados a:", "Renda, educação e longevidade.", ["Exportações, inflação e área territorial.", "Natalidade, extensão de rodovias e clima.", "Produção industrial, consumo de energia e turismo."], "O Índice de Desenvolvimento Humano considera dimensões de renda, educação e saúde/longevidade.");
    add("Conurbação ocorre quando:", "Manchas urbanas de municípios vizinhos se expandem e se unem fisicamente.", ["Uma cidade perde toda sua população.", "A zona rural se transforma em unidade federativa.", "Duas regiões administrativas deixam de existir."], "A conurbação é a continuidade física das áreas urbanizadas, embora os municípios mantenham autonomia político-administrativa.");
    add("A hierarquia urbana expressa:", "A influência e a centralidade de cidades na oferta de serviços e na articulação de fluxos.", ["A altitude média de cada município.", "A ordem alfabética das cidades.", "A quantidade de bairros rurais."], "A hierarquia urbana considera centralidade, alcance de serviços, redes e relações entre centros de diferentes níveis.");
  } else if (geography) {
    add("Em Geografia, território é melhor compreendido como:", "Espaço apropriado e organizado por relações de poder, controle e identidade.", ["Sinônimo exclusivo de paisagem natural.", "Área sem relações sociais.", "Conjunto de fenômenos apenas climáticos."], "Território envolve apropriação, poder, normas, identidade e disputas, não apenas uma superfície física.");
    add("As regiões do IBGE são:", "Recortes territoriais para análise e planejamento, não unidades federativas.", ["Estados com autonomia constitucional.", "Municípios agrupados em um único governo regional.", "Países independentes."], "Regionalizações são instrumentos analíticos e administrativos. Não criam entes federativos equivalentes a estados ou municípios.");
    add("Ao interpretar um mapa temático, é indispensável observar:", "Título, legenda, escala, período, fonte e distribuição espacial.", ["Apenas as cores, sem consultar a legenda.", "Somente o nome do autor.", "A orientação, dispensando a escala e o período."], "A leitura cartográfica depende dos elementos do mapa. Sem escala, legenda e período, a interpretação pode ser equivocada.");
  } else if (music && /compasso|unidade de tempo|unidade de compasso|fórmula/.test(t)) {
    add("Em um compasso simples 3/4, considerando a semínima como unidade de tempo, quantos tempos há?", "Três tempos.", ["Dois tempos.", "Quatro tempos.", "Seis tempos principais."], "O numerador 3 indica três unidades métricas; o denominador 4 indica a semínima como referência. O compasso contém três tempos de semínima.");
    add("Qual descrição corresponde normalmente ao compasso composto 6/8?", "Dois tempos principais, cada um subdividido em três colcheias.", ["Seis tempos principais de semínima.", "Três tempos principais subdivididos em duas colcheias.", "Um tempo principal subdividido em seis semínimas."], "No 6/8 composto, seis colcheias agrupam-se em dois pulsos principais, cada qual com subdivisão ternária.");
    add("Em uma fórmula de compasso, o denominador indica:", "A figura que serve de unidade de referência métrica.", ["A quantidade de compassos da peça.", "O andamento em batidas por minuto.", "A tonalidade da música."], "O numerador informa quantas unidades compõem o grupo; o denominador identifica a figura de referência.");
  } else if (music && /síncopa|contratempo|quiáltera/.test(t)) {
    add("Qual situação caracteriza uma síncope?", "Um som iniciado em parte fraca prolonga-se sobre uma parte forte, deslocando a acentuação esperada.", ["Toda nota executada no primeiro tempo.", "Uma pausa obrigatória em todos os tempos fortes.", "A divisão regular de um tempo em duas partes iguais."], "A síncope desloca ou prolonga a acentuação em relação ao padrão métrico, frequentemente atravessando o tempo forte.");
    add("Uma tercina de colcheias ocupa o espaço normalmente destinado a:", "Duas colcheias.", ["Três semínimas.", "Uma mínima.", "Quatro semicolcheias."], "A tercina divide uma unidade em três partes iguais no lugar da divisão binária habitual, como três colcheias no espaço de duas.");
    add("O contratempo se distingue da síncope porque:", "Articula em parte fraca ou tempo fraco sem o mesmo prolongamento que desloca o acento sobre o tempo forte.", ["É sempre uma nota longa ligada ao tempo forte seguinte.", "É uma alteração de altura por semitom.", "É uma mudança de andamento."], "Contratempo enfatiza ataques em posições fracas, geralmente com ausência de ataque no ponto forte; síncope envolve deslocamento ou prolongamento do acento.");
  } else if (music && /sustenido|bemol|bequadro|armadura|acidente/.test(t)) {
    add("Qual é a função do bequadro?", "Cancelar uma alteração anterior e restabelecer a altura natural da nota.", ["Elevar a nota em dois semitons.", "Abaixar a nota em um semitom.", "Indicar aumento gradual de intensidade."], "O bequadro anula sustenido ou bemol previamente aplicável à nota, conforme as regras de vigência do acidente.");
    add("Um sustenido altera a altura da nota em:", "Um semitom acima.", ["Um tom abaixo.", "Dois tons acima.", "Um semitom abaixo."], "O sustenido eleva a nota em um semitom; o bemol abaixa em um semitom.");
    add("A armadura de clave aparece normalmente:", "No início do pentagrama, após a clave e antes da indicação de compasso.", ["Somente no último compasso.", "Após cada nota alterada.", "No lugar da clave."], "A armadura reúne alterações associadas à tonalidade e é indicada no início do sistema musical, depois da clave.");
  } else if (music && /andamento|intensidade|metrônomo|dinâmica/.test(t)) {
    add("A indicação ♩=80 informa:", "O pulso de semínima a 80 batidas por minuto.", ["A intensidade em 80 decibéis.", "Oitenta compassos por minuto.", "Oitenta notas por compasso."], "A marcação metronômica define a velocidade do pulso e a figura de referência. Não indica intensidade sonora.");
    add("O termo crescendo determina:", "Aumento gradual da intensidade sonora.", ["Aceleração obrigatória do andamento.", "Diminuição gradual da altura.", "Interrupção do som."], "Crescendo é uma indicação dinâmica. Andamento e intensidade são dimensões diferentes.");
    add("Qual par associa corretamente os conceitos?", "Andamento: velocidade do pulso; dinâmica: intensidade sonora.", ["Andamento: timbre; dinâmica: duração.", "Andamento: altura; dinâmica: velocidade.", "Andamento: articulação; dinâmica: tonalidade."], "Andamento trata da velocidade; dinâmica, da intensidade. Articulação e timbre são outros parâmetros musicais.");
  } else if (music && /intervalo|tom e semitom/.test(t)) {
    add("No sistema tonal tradicional, o intervalo dó-mi é:", "Terça maior.", ["Terça menor.", "Quarta justa.", "Quinta justa."], "Dó-ré-mi abrange três nomes de notas, portanto é uma terça; a distância de quatro semitons caracteriza a terça maior.");
    add("A inversão de uma terça maior resulta em:", "Sexta menor.", ["Sexta maior.", "Quinta justa.", "Sétima maior."], "Intervalos complementares à oitava somam nove na classificação numérica. A qualidade se inverte: maior torna-se menor.");
    add("Ao classificar um intervalo, a primeira etapa é:", "Contar os nomes das notas, incluindo os extremos, e depois verificar a quantidade de semitons.", ["Contar apenas teclas brancas.", "Considerar somente a distância física no instrumento.", "Ignorar a grafia das notas."], "A classificação numérica depende dos nomes das notas; a qualidade depende dos tons e semitons. A grafia é relevante.");
  } else if (music && /acorde|três sons|invers/.test(t)) {
    add("Qual conjunto forma a tríade de dó maior em estado fundamental?", "Dó-mi-sol, com dó no baixo.", ["Dó-fá-lá, com fá no baixo.", "Mi-sol-dó, com mi no baixo.", "Sol-si-ré, com sol no baixo."], "A tríade maior é formada por fundamental, terça maior e quinta justa. Em dó maior: dó-mi-sol.");
    add("Na primeira inversão de uma tríade, qual nota fica no baixo?", "A terça.", ["A fundamental.", "A quinta.", "A sétima."], "Na primeira inversão, a terça está no baixo; na segunda, a quinta; no estado fundamental, a fundamental.");
    add("Uma tríade diminuta difere da maior principalmente por apresentar:", "Terça menor e quinta diminuta a partir da fundamental.", ["Terça maior e quinta justa.", "Duas terças maiores.", "Somente uma nota."], "A qualidade da tríade depende dos intervalos entre fundamental, terça e quinta. A diminuta possui terça menor e quinta diminuta.");
  } else if (music && /acento métrico|tempos fortes|tempos fracos|partes fortes|partes fracas/.test(t)) {
    add("Em um compasso quaternário simples, qual organização métrica é normalmente ensinada?", "Forte, fraco, meio-forte, fraco.", ["Fraco, forte, fraco, forte.", "Forte, forte, forte, forte.", "Meio-forte, fraco, forte, fraco."], "No compasso quaternário simples, o primeiro tempo é forte, o terceiro meio-forte e o segundo e quarto fracos.");
    add("O acento métrico está relacionado:", "À organização periódica de tempos e partes fortes e fracas dentro do compasso.", ["À altura absoluta das notas.", "À velocidade indicada pelo metrônomo apenas.", "À escolha da tonalidade."], "O acento métrico organiza a percepção dos pulsos e agrupamentos, distinguindo posições fortes e fracas.");
    add("Uma nota acentuada em parte fraca pode produzir:", "Deslocamento da acentuação percebida, dependendo de sua articulação e duração.", ["Mudança automática de tonalidade.", "Alteração obrigatória de compasso.", "Mudança da clave."], "A acentuação rítmica pode deslocar a expectativa métrica e contribuir para síncopes e efeitos de articulação.");
  } else if (music && /tetracórdio|escala maior|graus da escala|escalas diatônicas/.test(t)) {
    add("Qual sequência de tons e semitons forma uma escala maior natural?", "T–T–ST–T–T–T–ST.", ["T–ST–T–T–ST–T–T.", "ST–T–T–ST–T–T–T.", "T–T–T–T–T–T–T."], "A escala maior segue a sequência tom, tom, semitom, tom, tom, tom, semitom.");
    add("Em uma escala maior, o sétimo grau é chamado:", "Sensível, quando está a semitom da tônica.", ["Subdominante.", "Mediante.", "Superdominante."], "O sétimo grau da escala maior é a sensível, com forte tendência de resolução para a tônica.");
    add("Um tetracórdio é:", "Um grupo de quatro sons organizado dentro de uma estrutura intervalar.", ["Uma escala de quatro compassos.", "Um acorde formado obrigatoriamente por quatro tríades.", "Uma sequência de quatro claves."], "Tetracórdio é um agrupamento de quatro notas com organização intervalar específica, utilizado na construção e análise de escalas.");
  } else if (music && /escala cromática/.test(t)) {
    add("Uma escala cromática divide a oitava em:", "Doze semitons.", ["Sete tons inteiros.", "Oito tons.", "Seis tons e um semitom."], "No sistema temperado usual, a oitava é dividida em doze semitons iguais.");
    add("Na escrita de uma escala cromática, a escolha entre sustenidos e bemóis depende:", "Da direção, da tonalidade e das convenções de grafia musical.", ["Somente do volume sonoro.", "Do andamento da peça.", "Da quantidade de compassos."], "A grafia pode variar conforme direção melódica e contexto tonal. Enarmonia não elimina a função da escrita.");
    add("Dó sustenido e ré bemol são, no temperamento igual:", "Notas enarmônicas, com mesma altura sonora e grafias diferentes.", ["Notas de alturas separadas por um tom.", "A mesma nota escrita com a mesma função tonal.", "Notas que não podem ocorrer na mesma escala."], "Enarmonia designa alturas sonoras coincidentes com nomes e funções notacionais diferentes.");
  } else if (music && /tons vizinhos|tons afastados|tons relativos|afinidade tonal|tons homônimos/.test(t)) {
    add("Dó maior e lá menor são tonalidades:", "Relativas, pois compartilham a mesma armadura de clave.", ["Homônimas, pois têm a mesma tônica.", "Afastadas por trítone.", "Sem qualquer nota comum."], "Tonalidades relativas compartilham a armadura, mas possuem tônicas diferentes: dó maior e lá menor.");
    add("Dó maior e dó menor são tonalidades:", "Homônimas, pois possuem a mesma tônica e modos diferentes.", ["Relativas, pois têm armaduras idênticas.", "Enarmônicas, pois têm alturas diferentes.", "Idênticas em todos os aspectos."], "Tonalidades homônimas compartilham a tônica, mas diferem no modo maior/menor e na armadura.");
    add("A relação entre tonalidades vizinhas costuma ser identificada por:", "Proximidade no círculo das quintas e compartilhamento de notas/alterações.", ["Distância fixa de três oitavas.", "Mesmo andamento e dinâmica.", "Igualdade de todas as notas da escala."], "Tonalidades vizinhas possuem proximidade tonal e normalmente diferem por poucas alterações, facilitando modulações.");
  } else if (music && /série harmônica|formação do som|consonantes|dissonantes/.test(t)) {
    add("Em uma série harmônica ideal, os sons parciais correspondem:", "A frequências que são múltiplos inteiros da frequência fundamental.", ["A frequências aleatórias sem relação.", "Apenas frequências abaixo da fundamental.", "A sons sem altura definida em todos os casos."], "A série harmônica é formada pela fundamental e parciais em múltiplos inteiros de sua frequência, contribuindo para o timbre.");
    add("O timbre de um instrumento está relacionado principalmente:", "À composição e intensidade relativa dos harmônicos e ao envelope do som.", ["Somente à frequência fundamental.", "Apenas ao andamento da música.", "À fórmula de compasso."], "Instrumentos podem produzir a mesma nota fundamental e ainda soar diferentes por seus espectros harmônicos e características temporais.");
    add("A classificação de intervalos como consonantes ou dissonantes está relacionada:", "À percepção e às relações acústicas e históricas entre as alturas simultâneas.", ["À duração do compasso.", "À intensidade isolada de uma nota.", "À posição do instrumento no palco."], "Consonância e dissonância envolvem relações acústicas e convenções musicais; a classificação também varia historicamente e conforme o sistema.");
  } else if (music && /ornamento|apogiatura|mordente|trinado|grupeto|glissando|arpejo|portamento/.test(t)) {
    add("O trinado é caracterizado por:", "Alternância rápida entre uma nota principal e a nota diatônica ou cromaticamente superior, conforme contexto.", ["Deslizamento contínuo por todas as alturas.", "Execução simultânea de todas as notas do acorde.", "Aumento gradual do volume."], "O trinado ornamenta uma nota por alternância rápida com a nota superior, observando tonalidade e convenções da escrita.");
    add("O glissando consiste em:", "Deslizamento contínuo entre alturas.", ["Alternância rápida de duas notas.", "Repetição de uma única nota em staccato.", "Acentuação do primeiro tempo."], "Glissando é a passagem contínua entre alturas, com realização dependente do instrumento.");
    add("Um arpejo apresenta as notas de um acorde:", "Sucessivamente, em vez de simultaneamente.", ["Todas ao mesmo tempo, obrigatoriamente.", "Em ordem aleatória sem relação harmônica.", "Somente em oitavas alternadas."], "Arpejar é executar as notas de um acorde em sequência, preservando sua identidade harmônica.");
  } else if (nursing && /gestante|parturiente|puérpera|obstétr|recém-nascido|aleitamento|pediátric|materno-infantil/.test(t)) {
    add("No acompanhamento de uma gestante, qual achado exige avaliação e comunicação imediatas conforme protocolo?", "Sangramento vaginal importante, dor intensa ou sinais de instabilidade clínica.", ["Desconforto leve e transitório sem outros sinais.", "Aumento fisiológico do volume abdominal.", "Movimentação fetal percebida conforme idade gestacional."], "Sinais de alarme obstétrico exigem avaliação rápida. O técnico deve reconhecer alterações, acolher, registrar e comunicar a equipe responsável.");
    add("Qual orientação favorece o aleitamento materno exclusivo nos primeiros seis meses, conforme recomendações de saúde pública?", "Oferecer somente leite materno, salvo indicação clínica específica, e apoiar pega e posicionamento adequados.", ["Introduzir água e chás diariamente.", "Substituir o leite materno por sucos.", "Interromper a amamentação diante de qualquer desconforto inicial."], "A recomendação geral é aleitamento materno exclusivo até seis meses. Apoio à pega, posição e manejo de dificuldades favorece continuidade.");
    add("Na avaliação do recém-nascido, o técnico de enfermagem deve:", "Observar sinais clínicos, manter aquecimento e segurança e comunicar alterações à equipe.", ["Ignorar mudanças de cor ou padrão respiratório.", "Oferecer qualquer alimento sem orientação.", "Realizar procedimentos fora da competência."], "A observação sistemática, prevenção de perda de calor, identificação e comunicação de sinais de risco são fundamentais no cuidado neonatal.");
  } else if (nursing && /saúde mental|psiquiátr|ansiedade|esquizofrenia|humor|demência|alzheimer|dependência química/.test(t)) {
    add("Durante o cuidado a uma pessoa em sofrimento psíquico, qual abordagem é mais adequada?", "Comunicação respeitosa, escuta qualificada, ambiente seguro e observação de riscos, sem julgamento.", ["Confrontar de forma hostil crenças ou percepções.", "Ignorar relatos por considerar que não são relevantes.", "Prometer sigilo absoluto mesmo diante de risco iminente."], "A assistência deve preservar dignidade, segurança e vínculo terapêutico, comunicando riscos e seguindo o plano de cuidado.");
    add("Diante de agitação intensa e risco de auto ou heteroagressão, a prioridade é:", "Garantir segurança, solicitar apoio da equipe e seguir protocolo institucional de manejo.", ["Conter fisicamente sem avaliação ou autorização.", "Deixar a pessoa sozinha em ambiente inseguro.", "Discutir ou provocar a pessoa."], "A abordagem deve ser proporcional, menos restritiva possível e orientada por equipe treinada e protocolo. O técnico comunica a situação e protege todos os envolvidos.");
    add("No cuidado à pessoa com demência, uma medida que favorece segurança e orientação é:", "Manter rotina, comunicação simples, ambiente organizado e supervisão adequada.", ["Mudar frequentemente o ambiente sem necessidade.", "Usar frases longas e instruções simultâneas.", "Restringir toda interação social."], "Rotina previsível, comunicação clara e ambiente seguro ajudam a reduzir confusão e riscos, respeitando autonomia e individualidade.");
  } else if (nursing && /medicamento|farmacolog|cálculo|dose|via de administração/.test(t)) {
    add("A prescrição indica 750 mg. A apresentação disponível contém 250 mg por comprimido. Qual quantidade corresponde matematicamente à dose prescrita?", "3 comprimidos.", ["2 comprimidos.", "2,5 comprimidos.", "4 comprimidos."], "750 mg ÷ 250 mg/comprimido = 3 comprimidos. O cálculo matemático não substitui a conferência de prescrição, paciente, apresentação, via, alergias e protocolo.");
    add("Antes de administrar um medicamento, qual conduta é mais segura?", "Conferir prescrição, identificação do paciente, medicamento, dose, via, horário, alergias e registro, seguindo o protocolo.", ["Confiar apenas na cor da embalagem.", "Administrar primeiro e registrar depois, sem conferência.", "Alterar a dose se parecer baixa."], "A segurança exige verificações sistemáticas e respeito à prescrição, competência profissional e protocolos. Dúvidas devem ser esclarecidas antes da administração.");
    add("Uma conversão de dose apresenta resultado dez vezes maior que o esperado. O que deve ser feito?", "Interromper a etapa, revisar unidades e cálculo e confirmar a prescrição com o responsável.", ["Arredondar o valor para o mais próximo.", "Administrar porque a conta foi feita rapidamente.", "Dividir por dez sem verificar a origem do erro."], "Resultados discrepantes exigem rechecagem independente de unidades, concentração, volume e prescrição. Não se deve improvisar correções.");
  } else if (nursing && /infecção|esteril|desinfec|assepsia|isolamento|precaução|higiene das mãos/.test(t)) {
    add("Qual afirmação diferencia corretamente esterilização e desinfecção?", "Esterilização elimina todas as formas microbianas viáveis, inclusive esporos, quando o processo é validado; desinfecção reduz microrganismos em objetos.", ["Desinfecção sempre elimina esporos e esterilização apenas reduz bactérias.", "São termos idênticos.", "Esterilização é indicada apenas para superfícies de baixo risco."], "Esterilização busca eliminar todas as formas microbianas viáveis. Desinfecção reduz a carga microbiana, com eficácia dependente do agente e do processo.");
    add("Um artigo que penetra tecido estéril é classificado como:", "Crítico e requer processamento compatível com esterilização.", ["Não crítico e exige apenas limpeza.", "Semicrítico e dispensa desinfecção.", "Não necessita processamento se parecer limpo."], "Artigos críticos alcançam tecidos estéreis ou sistema vascular e exigem esterilização. A classificação orienta o processamento.");
    add("Qual é a finalidade das precauções padrão?", "Reduzir risco de transmissão considerando que sangue e determinados fluidos podem oferecer risco infeccioso.", ["Aplicá-las somente a pacientes com diagnóstico confirmado.", "Substituir higiene das mãos por luvas.", "Dispensar avaliação do risco e uso adequado de EPI."], "Precauções padrão são aplicadas a todos os pacientes conforme risco de exposição e incluem higiene das mãos, EPI e práticas seguras.");
  } else if (nursing && /sinais vitais|pressão|temperatura|pulso|respira|oxigen/.test(t)) {
    add("Durante a aferição da pressão arterial, qual conduta melhora a confiabilidade da medida?", "Usar manguito adequado, posicionar corretamente o paciente e evitar conversa durante a aferição.", ["Usar qualquer tamanho de manguito.", "Aferir imediatamente após esforço sem considerar o contexto.", "Registrar apenas “normal” ou “alterada”, sem valor."], "Técnica, tamanho do manguito, posição, repouso quando indicado e registro completo influenciam a validade da medida.");
    add("Um sinal vital inesperado deve ser interpretado:", "Em conjunto com quadro clínico, técnica de aferição, tendência e protocolo institucional.", ["Isoladamente, sem reavaliar a técnica.", "Como diagnóstico definitivo.", "Sem comunicar a equipe em qualquer situação."], "Um valor isolado não substitui avaliação clínica. Reavalie conforme protocolo e comunique alterações relevantes sem atrasar cuidados.");
    add("Qual registro é mais útil para acompanhar uma tendência?", "Valor numérico, unidade, horário, condições da medida e identificação do responsável.", ["Apenas a palavra “normal”.", "Somente o horário, sem valor.", "Uma estimativa sem método de aferição."], "Registros objetivos permitem comparação ao longo do tempo e interpretação segura.");
  } else if (nursing && /vacina|imuniza|rede de frio|pni/.test(t)) {
    add("Qual é a finalidade central da rede de frio?", "Manter condições adequadas de conservação e rastreabilidade dos imunobiológicos.", ["Acelerar a aplicação das doses.", "Substituir o registro de lote e validade.", "Permitir armazenamento em qualquer temperatura."], "A rede de frio preserva potência e segurança por meio de armazenamento, transporte, monitoramento e registro adequados.");
    add("Antes de administrar uma vacina, deve-se conferir:", "Pessoa, vacina, dose, via, idade, intervalo, lote, validade e conservação.", ["Somente o nome comercial.", "Apenas a cor do frasco.", "Somente a data da última consulta."], "A administração segura exige conferir dados do paciente, produto, esquema e condições de conservação conforme o PNI e protocolo vigente.");
    add("Calendários de vacinação devem ser estudados com atenção à data porque:", "Podem ser atualizados por notas técnicas e orientações oficiais.", ["São imutáveis desde sua criação.", "Dependem apenas da preferência do profissional.", "Não possuem contraindicações ou precauções."], "Esquemas e recomendações podem mudar. Use sempre a versão oficial vigente e diferencie contraindicação, precaução e falsa contraindicação.");
  } else if (nursing && /ética|deontologia|sigilo|responsabilidade|cofen|lei nº 7/.test(t)) {
    add("Em relação ao sigilo profissional, qual conduta é adequada?", "Compartilhar informações apenas com pessoas legitimamente envolvidas no cuidado ou nas hipóteses normativas justificadas.", ["Comentar o caso em ambiente público sem citar o nome.", "Divulgar prontuário por curiosidade de colegas.", "Omitir informação relevante da equipe responsável."], "O sigilo protege a privacidade, mas admite exceções como dever legal, justa causa ou autorização, observadas as normas. O compartilhamento deve ser necessário e restrito.");
    add("O técnico de enfermagem deve exercer suas atividades:", "Dentro das competências legais e sob orientação e supervisão do enfermeiro, conforme a legislação.", ["Sem limites de competência quando houver urgência.", "Com autonomia irrestrita para qualquer diagnóstico.", "Sem necessidade de registro ou comunicação."], "A atuação profissional é delimitada pela legislação e normas éticas. Supervisão, comunicação e registro integram a segurança do cuidado.");
    add("Ao identificar uma prática insegura, o profissional deve:", "Proteger o paciente, comunicar pelos canais adequados e registrar conforme as normas.", ["Ignorar se não houve dano imediato.", "Alterar o prontuário para ocultar o ocorrido.", "Divulgar o caso em redes sociais."], "A segurança do paciente exige comunicação, registro fidedigno e medidas institucionais de prevenção, sem exposição indevida de dados.");
  } else if (nursing && /anatomia|fisiologia|cardiovascular|respiratório|digestivo|urinário|nervoso|endócrino/.test(t)) {
    add("Qual alternativa diferencia corretamente anatomia e fisiologia?", "Anatomia estuda estruturas; fisiologia estuda o funcionamento dessas estruturas.", ["Anatomia estuda doenças; fisiologia estuda apenas medicamentos.", "Anatomia e fisiologia são sinônimos.", "Fisiologia descreve somente a localização dos órgãos."], "Anatomia descreve forma, localização e organização das estruturas. Fisiologia explica funções e mecanismos. As duas áreas se complementam.");
    add("O sistema cardiovascular tem como função central:", "Transportar sangue, gases, nutrientes e outras substâncias pelo organismo.", ["Produzir todos os hormônios do corpo.", "Realizar exclusivamente a digestão de proteínas.", "Controlar diretamente todos os movimentos voluntários."], "Coração e vasos formam a rede de circulação. O sistema transporta substâncias e contribui para perfusão e homeostase.");
    add("Por que a avaliação de um sistema corporal deve considerar os demais?", "Porque os sistemas interagem e alterações em um podem repercutir em outros.", ["Porque cada sistema funciona isoladamente.", "Porque sinais clínicos nunca têm causas sistêmicas.", "Porque a anatomia dispensa interpretação funcional."], "O organismo funciona de forma integrada. A compreensão de relações entre sistemas ajuda a interpretar manifestações e alterações fisiológicas.");
  } else if (nursing && /saúde pública|sus|tuberculose|hanseníase|diabetes|hipertensão|epidemi/.test(t)) {
    add("Quais são os princípios doutrinários clássicos do SUS?", "Universalidade, integralidade e equidade.", ["Hierarquia, disciplina e seletividade.", "Privatização, focalização e cobrança direta.", "Exclusividade, centralização e competição."], "Universalidade garante acesso; integralidade considera necessidades em conjunto; equidade orienta redução de desigualdades e atenção conforme necessidades.");
    add("Em vigilância epidemiológica, o monitoramento de casos tem como finalidade:", "Produzir informação para orientar prevenção, controle e resposta em saúde coletiva.", ["Substituir o atendimento individual.", "Punir automaticamente pessoas doentes.", "Dispensar investigação e análise dos dados."], "Vigilância transforma dados em informação para identificar riscos, acompanhar agravos e orientar medidas de prevenção e controle.");
    add("No acompanhamento de pessoa com hipertensão, uma abordagem coerente com a atenção integral inclui:", "Aferição adequada, avaliação de risco, orientação, adesão terapêutica, registro e encaminhamento quando necessário.", ["Apenas entregar uma orientação genérica sem avaliação.", "Suspender medicamento por conta própria.", "Ignorar fatores de risco e acompanhamento longitudinal."], "O cuidado envolve avaliação, promoção, prevenção, tratamento e acompanhamento, respeitando protocolos e atribuições da equipe.");
  } else if (nursing && /primeiros socorros|hemorragia|choque|queimadura|trauma|reanimação|rcp|convulsão|intoxica/.test(t)) {
    add("Em uma emergência, qual sequência inicial é mais adequada?", "Garantir segurança da cena, avaliar responsividade e respiração, pedir ajuda e acionar o serviço de emergência.", ["Iniciar procedimento invasivo sem avaliar a cena.", "Oferecer alimento ou líquido a pessoa inconsciente.", "Aguardar melhora espontânea sem acionar ajuda."], "A segurança da cena evita novas vítimas. A avaliação inicial e o acionamento precoce da emergência orientam intervenções conforme treinamento e protocolo.");
    add("Uma pessoa está inconsciente e não respira normalmente. Qual prioridade deve orientar a resposta treinada?", "Acionar emergência, solicitar DEA e iniciar RCP conforme treinamento e protocolo.", ["Dar água e aguardar.", "Colocar a pessoa em pé.", "Realizar compressão abdominal de rotina."], "Ausência de respiração normal em pessoa inconsciente é situação crítica. Acionamento, DEA e RCP conforme treinamento são prioritários. Em atendimento real, siga o serviço de emergência e protocolo vigente.");
    add("Por que não se deve realizar procedimento invasivo fora da competência profissional?", "Porque pode causar dano e ultrapassar limites legais e técnicos de atuação.", ["Porque procedimentos nunca são necessários em urgências.", "Porque o registro é opcional.", "Porque protocolos não se aplicam a emergências."], "Urgência não elimina limites profissionais. Atue dentro do treinamento, competência e protocolo e acione o profissional/serviço responsável.");
  } else if (law && /inquérito|prova|busca|apreensão|processo penal|cadeia de custódia|ação penal|prisão|medidas cautelares|liberdade provisória|ministério público|defensor/.test(t)) {
    add("Qual característica distingue o inquérito policial da ação penal?", "O inquérito é procedimento investigatório pré-processual; a ação penal é a via processual para submeter a pretensão acusatória ao Judiciário.", ["O inquérito é julgamento definitivo realizado pelo juiz.", "A ação penal é sempre conduzida exclusivamente pela autoridade policial.", "O inquérito e a ação penal são fases idênticas."], "O inquérito reúne elementos informativos na investigação. A ação penal inicia a persecução em juízo, com as garantias processuais correspondentes.");
    add("A cadeia de custódia tem como finalidade principal:", "Documentar e permitir rastrear a história cronológica do vestígio, desde o reconhecimento até o descarte.", ["Substituir a perícia por depoimentos.", "Garantir que qualquer prova seja automaticamente válida.", "Dispensar registro de coleta e transporte."], "A cadeia de custódia documenta reconhecimento, isolamento, fixação, coleta, acondicionamento, transporte, recebimento, processamento, armazenamento e descarte, conforme a disciplina legal.");
    add("Uma prova obtida com violação de garantia constitucional deve ser analisada à luz:", "Das regras de licitude probatória e das consequências previstas na Constituição e no CPP.", ["Da conveniência investigativa, que sempre supera garantias.", "Da regra de que todo resultado útil valida o meio.", "Da dispensa de controle judicial."], "A utilidade da informação não sana automaticamente a ilicitude do meio de obtenção. A análise deve observar Constituição, CPP e hipóteses legais.");
  } else if (law && /legislação aplicada à pmerj/.test(subjectName)) {
    if (/constituição federal/.test(t)) {
      add("Segundo o art. 42 da Constituição Federal, os membros das Polícias Militares e dos Corpos de Bombeiros Militares são:", "Militares dos Estados, do Distrito Federal e dos Territórios, em instituições organizadas com base na hierarquia e na disciplina.", ["Servidores civis da União, organizados por livre associação.", "Integrantes das Forças Armadas subordinados diretamente ao Presidente da República.", "Agentes municipais sem regime constitucional próprio."], "O art. 42 qualifica os membros das PMs e dos Corpos de Bombeiros Militares como militares dos respectivos entes e destaca hierarquia e disciplina.");
      add("O art. 144, § 5º, da Constituição atribui às Polícias Militares:", "A polícia ostensiva e a preservação da ordem pública.", ["A apuração de todas as infrações penais comuns.", "A polícia judiciária da União.", "A administração do sistema prisional estadual."], "O § 5º atribui às PMs polícia ostensiva e preservação da ordem pública. A apuração de infrações penais comuns é atribuída às Polícias Civis, ressalvadas competências constitucionais.");
      add("O art. 125 da Constituição trata principalmente:", "Da organização da Justiça dos Estados e, em seus parágrafos, de competências da Justiça Militar estadual.", ["Da remuneração dos militares estaduais.", "Da estrutura do Poder Executivo federal.", "Da organização das Forças Armadas."], "O caput do art. 125 estabelece que os Estados organizarão sua Justiça. Os §§ 4º e 5º disciplinam competências da Justiça Militar estadual e dos juízes de direito do juízo militar.");
    } else if (/constituição estadual/.test(t)) {
      add("Ao estudar os arts. 91 a 93 da Constituição do Estado do Rio de Janeiro, qual procedimento evita confundir a norma estadual com a federal?", "Ler o texto estadual vigente, identificar o sujeito e a competência de cada dispositivo e compará-lo com os limites da Constituição Federal.", ["Presumir que os artigos estaduais reproduzem literalmente os federais.", "Aplicar qualquer regra estadual mesmo quando contrariar a Constituição Federal.", "Substituir o texto constitucional por comentários sem conferir os dispositivos."], "A Constituição estadual deve ser interpretada em conformidade com a Constituição Federal. A resposta exige leitura literal dos dispositivos do recorte do edital.");
      add("Uma questão cobra a redação de dispositivo da Constituição Estadual. Qual fonte deve orientar a resposta?", "O texto oficial e atualizado da Constituição do Estado do Rio de Janeiro.", ["Uma postagem sem referência normativa.", "A redação antiga de uma apostila, independentemente de alterações.", "A Constituição de outro Estado."], "Em questões de legislação estadual, a fonte primária é o texto oficial vigente do próprio ente. Confira emendas e alterações.");
      add("Se houver aparente conflito entre uma norma estadual e a Constituição Federal, deve prevalecer:", "A Constituição Federal, parâmetro superior de validade das normas estaduais.", ["A norma estadual por ser mais específica em qualquer hipótese.", "A norma mais recente, independentemente da hierarquia.", "A norma que for mais conveniente à Administração."], "A Constituição Federal ocupa posição superior na hierarquia normativa. A norma estadual deve respeitar os limites constitucionais.");
    } else if (/decreto-lei.*667/.test(t)) {
      add("A Lei nº 14.751/2023 alterou profundamente o Decreto-Lei nº 667/1969. Qual é a situação atual dos arts. 8º a 12 e 22, 23 e 25?", "Esses dispositivos constam como revogados pela Lei nº 14.751/2023 no texto consolidado oficial.", ["Permanecem integralmente vigentes com a redação original de 1969.", "Foram transformados em artigos da Constituição Estadual.", "Foram revogados apenas por decreto estadual."], "O texto consolidado do Planalto assinala expressamente a revogação dos arts. 8º a 12 e 22, 23 e 25 pela Lei nº 14.751/2023. O recorte do edital precisa ser confrontado com a legislação posterior.");
      add("Qual é a redação atual do art. 24 do Decreto-Lei nº 667/1969, após a Lei nº 13.954/2019?", "Direitos, deveres, remuneração, prerrogativas e situações especiais dos militares estaduais são estabelecidos em leis específicas dos respectivos entes federativos.", ["Todos os direitos dos militares estaduais são definidos exclusivamente por decreto federal.", "A remuneração dos militares estaduais é fixada diretamente pelo Exército.", "O dispositivo proíbe que leis estaduais tratem de direitos e deveres."], "O art. 24 foi reformulado pela Lei nº 13.954/2019. Ele remete a disciplina de direitos, deveres, remuneração, prerrogativas e situações especiais às leis específicas dos entes federativos.");
      add("O edital ainda menciona dispositivos do Decreto-Lei nº 667/1969 que aparecem revogados no texto consolidado. Qual conduta de estudo é tecnicamente correta?", "Registrar a divergência, distinguir redação histórica de norma vigente e acompanhar eventual retificação ou orientação oficial do concurso.", ["Memorizar a redação revogada como se ainda produzisse efeitos atuais.", "Ignorar a legislação posterior porque o edital é anterior.", "Misturar os artigos revogados com a Lei nº 14.751/2023 sem identificar a fonte."], "O edital delimita o conteúdo programático, mas a legislação pode ser alterada depois de sua publicação. Para prova, a divergência deve ser identificada e confirmada em comunicados oficiais, sem apresentar dispositivo revogado como vigente.");
    } else if (/lei estadual.*443/.test(t)) {
      add("Segundo o art. 1º da Lei Estadual nº 443/1981, o Estatuto dos Policiais-Militares do RJ regula:", "A situação, as obrigações, os deveres, os direitos e as prerrogativas dos policiais-militares estaduais.", ["Apenas a remuneração mensal dos militares.", "Somente a organização do Poder Judiciário estadual.", "Exclusivamente o processo penal militar."], "O art. 1º delimita o objeto do Estatuto: situação, obrigações, deveres, direitos e prerrogativas dos policiais-militares do Estado do Rio de Janeiro.");
      add("O art. 2º da Lei nº 443/1981 caracteriza a PMERJ como instituição:", "Permanente, organizada com base na hierarquia e na disciplina e destinada à manutenção da ordem pública.", ["Temporária, organizada por eleição e sem estrutura disciplinar.", "Federal, subordinada diretamente ao Poder Judiciário.", "Privada, voltada à prestação comercial de segurança."], "O dispositivo descreve a instituição, a base organizacional e sua destinação. A lei também a qualifica como Força Auxiliar e reserva do Exército.");
      add("Qual cuidado é indispensável ao estudar a Lei nº 443/1981?", "Conferir a redação atualizada, pois o Estatuto recebeu alterações posteriores.", ["Usar apenas a redação original de 1981.", "Ignorar emendas e decisões judiciais relacionadas ao texto.", "Presumir que todo artigo permanece inalterado."], "O texto da Lei nº 443/1981 recebeu alterações, inclusive posteriores. O candidato deve conferir o texto consolidado e o recorte do edital antes de memorizar requisitos.");
    } else if (/9537/.test(t)) {
      add("A Lei Estadual nº 9.537/2021 institui o SPSMERJ. Segundo seu art. 1º, o sistema reúne:", "Direitos, serviços e ações permanentes e interativas de remuneração, pensão, saúde e assistência.", ["Somente o pagamento de soldo mensal.", "Apenas serviços de saúde para militares da ativa.", "Exclusivamente regras de promoção na carreira."], "O art. 1º define o SPSMERJ como conjunto integrado de direitos, serviços e ações de remuneração, pensão, saúde e assistência.");
      add("Qual é a relação da Lei nº 9.537/2021 com a Lei Estadual nº 279/1979?", "A Lei nº 9.537/2021 também alterou dispositivos da lei de remuneração dos militares estaduais.", ["Revogou integralmente a lei de remuneração e a substituiu por código penal.", "Não possui qualquer relação com normas remuneratórias.", "Transformou a Lei nº 279/1979 em norma federal."], "A ementa da Lei nº 9.537/2021 informa expressamente que ela altera a Lei Estadual nº 279/1979, além de instituir o SPSMERJ.");
      add("Ao estudar o SPSMERJ, qual alternativa representa sua natureza integrada?", "A articulação de direitos e ações nas áreas de remuneração, pensão, saúde e assistência.", ["Apenas uma gratificação eventual.", "Somente um regime disciplinar.", "Um sistema restrito à formação profissional."], "O art. 1º apresenta o sistema como conjunto integrado de direitos, serviços e ações, e não como benefício isolado.");
    } else if (/279/.test(t)) {
      add("Na Lei Estadual nº 279/1979, com alterações posteriores, o soldo é definido como:", "A parte básica da remuneração do militar do Estado.", ["Uma indenização por invalidez.", "Uma pensão destinada exclusivamente aos dependentes.", "Uma gratificação eventual por serviço extraordinário."], "O art. 4º define o soldo como parte básica da remuneração. A Lei nº 9.537/2021 alterou a disciplina remuneratória, portanto deve ser estudada a redação consolidada.");
      add("Por que é incorreto estudar a Lei nº 279/1979 apenas em sua redação original?", "Porque a Lei nº 9.537/2021 promoveu alterações na disciplina remuneratória e na ementa.", ["Porque a lei foi integralmente revogada em 1980.", "Porque passou a tratar exclusivamente de Direito Penal.", "Porque leis estaduais não podem ser alteradas."], "A Lei nº 9.537/2021 alterou dispositivos da Lei nº 279/1979. A redação vigente deve ser conferida antes de memorizar conceitos e parcelas.");
      add("Ao analisar uma parcela remuneratória prevista na Lei nº 279/1979, deve-se verificar:", "Natureza jurídica, hipótese de cabimento, destinatários e redação vigente do dispositivo.", ["Somente o nome informal usado na corporação.", "Apenas o valor nominal, sem verificar requisitos.", "Se a parcela parece justa, independentemente da lei."], "O estudo remuneratório exige separar soldo, vantagens e indenizações e conferir os requisitos legais atuais, sem generalizar.");
    } else if (/3527/.test(t)) {
      add("A Lei Estadual nº 3.527/2001 tem como objeto central:", "Instituir auxílio-invalidez por lesão à integridade física para os destinatários definidos em lei.", ["Criar gratificação geral de atividade para todos os servidores.", "Instituir o sistema de proteção social dos militares.", "Disciplinar exclusivamente a promoção por antiguidade."], "A ementa da lei indica a instituição de auxílio-invalidez por lesão à integridade física. Os requisitos e destinatários devem ser lidos na redação consolidada.");
      add("Ao estudar o auxílio-invalidez previsto na Lei nº 3.527/2001, qual cuidado é essencial?", "Consultar a redação atualizada, inclusive alterações recentes que modificaram o art. 1º.", ["Usar sem conferência um resumo antigo.", "Presumir que o benefício é devido a qualquer servidor sem requisitos.", "Ignorar as condições legais de incapacidade e enquadramento."], "A lei recebeu alteração posterior, inclusive pela Lei nº 11.042/2025. Critérios de elegibilidade devem ser conferidos no texto consolidado.");
      add("A natureza do auxílio-invalidez não deve ser confundida automaticamente com:", "Soldo ou remuneração básica do militar.", ["Benefício de caráter indenizatório previsto em lei.", "Regra legal específica com requisitos próprios.", "Prestação sujeita a verificação dos critérios legais."], "O auxílio-invalidez é disciplinado como prestação específica e de caráter indenizatório no texto legal. Não se confunde com o soldo da Lei nº 279/1979.");
    } else {
      add("Qual é a primeira providência ao resolver questão sobre **" + title + "**?", "Localizar o dispositivo exato do edital e conferir sua redação vigente em fonte oficial.", ["Aplicar uma regra de outra lei por semelhança de assunto.", "Usar a redação original sem verificar alterações.", "Responder apenas pela prática administrativa, sem base normativa."], "O título do edital delimita o diploma legal cobrado. O texto consolidado e as alterações posteriores devem ser conferidos para evitar estudar redação superada.");
      add("Uma alternativa atribui à lei um requisito que não aparece no dispositivo indicado. Como avaliá-la?", "Rejeitar a afirmação se o requisito não tiver fundamento no texto normativo aplicável.", ["Aceitá-la porque parece razoável.", "Presumir que todo requisito pode ser criado por interpretação livre.", "Considerá-la correta se aparecer em outra lei sem relação."], "Em questões de legislação, a resposta precisa estar apoiada na fonte e no dispositivo pertinentes. Não se deve importar requisitos de diplomas distintos.");
      add("Qual técnica de revisão é mais eficaz para uma lei específica?", "Organizar artigo, sujeito, direito/dever, condição, prazo, exceção e consequência.", ["Memorizar apenas a ementa.", "Ler sem destacar verbos e destinatários.", "Misturar dispositivos de leis diferentes em uma única regra."], "A leitura ativa do dispositivo revela quem é alcançado, o que a norma determina e em quais condições. Isso reduz confusão entre diplomas.");
    }
  } else if (law && /princípio|princípios/.test(t)) {
    add("Um agente utiliza recursos públicos para promover sua imagem pessoal em publicidade institucional. Qual princípio é diretamente comprometido?", "Impessoalidade.", ["Continuidade.", "Autotutela.", "Especialidade."], "A publicidade institucional deve ter caráter educativo, informativo ou de orientação social, sem promoção pessoal. Isso decorre da impessoalidade e do art. 37, §1º, da Constituição.");
    add("Uma decisão administrativa restringe um direito além do necessário para atingir finalidade legítima. Qual parâmetro deve ser examinado?", "Razoabilidade e proporcionalidade.", ["Hierarquia como justificativa suficiente.", "Publicidade como substituta da motivação.", "Autotutela como autorização para qualquer restrição."], "A proporcionalidade exige adequação, necessidade e equilíbrio entre meios e fins. A finalidade pública não legitima restrição excessiva.");
    add("A Administração identifica que praticou ato ilegal. Qual instrumento se relaciona à correção de seus próprios atos?", "Autotutela, com anulação de atos ilegais nos limites jurídicos.", ["Revogação obrigatória de todo ato válido.", "Delegação automática ao Poder Judiciário.", "Convalidação de qualquer vício, inclusive insanável."], "A autotutela permite à Administração rever seus atos: anula os ilegais e pode revogar os válidos por conveniência e oportunidade, respeitados limites e direitos.");
  } else if (law && /ato administrativo|elementos do ato|atributos/.test(t)) {
    add("Uma autoridade competente pratica ato com finalidade pessoal, embora observe a forma legal. Qual elemento está viciado?", "Finalidade.", ["Competência.", "Forma.", "Objeto, necessariamente."], "A finalidade deve ser pública e prevista pelo ordenamento. O uso da competência para alcançar objetivo pessoal caracteriza desvio de finalidade.");
    add("A Administração retira do mundo jurídico um ato ilegal. Em regra, trata-se de:", "Anulação.", ["Revogação por mérito.", "Caducidade por lei nova, necessariamente.", "Cassação por descumprimento do particular."], "Anulação decorre de ilegalidade. Revogação incide sobre ato válido por razões de conveniência e oportunidade, respeitados limites.");
    add("A autoexecutoriedade significa que:", "Em hipóteses autorizadas pelo ordenamento, a Administração pode executar materialmente o ato sem ordem judicial prévia.", ["Todo ato administrativo pode ser executado coercitivamente.", "A Administração está dispensada de base legal.", "O particular perde o direito de controle judicial."], "Autoexecutoriedade não está presente em todos os atos. Depende de previsão legal ou situação juridicamente admitida e não afasta controle judicial.");
  } else if (law && /poder administrativo|poder de polícia|poder hierárquico|poder disciplinar|poder regulamentar/.test(t)) {
    add("Um superior distribui tarefas e fiscaliza a atuação de subordinados dentro do mesmo órgão. Qual poder está exercendo?", "Poder hierárquico.", ["Poder de polícia.", "Poder regulamentar autônomo.", "Poder jurisdicional."], "O poder hierárquico organiza a estrutura administrativa, distribui funções e permite fiscalização e revisão nos limites legais.");
    add("A Administração condiciona o funcionamento de estabelecimento para proteger a segurança e a saúde coletivas. O caso envolve:", "Poder de polícia.", ["Poder disciplinar exclusivamente.", "Poder hierárquico entre particulares.", "Poder constituinte."], "O poder de polícia limita ou condiciona direitos e atividades em benefício do interesse público, com fundamento legal e respeito à proporcionalidade.");
    add("Um regulamento administrativo contraria a lei que deveria detalhar. Qual é o problema central?", "O poder regulamentar é secundário e não pode inovar contra a lei.", ["O regulamento sempre prevalece sobre a lei.", "A Administração pode revogar lei por decreto.", "Regulamentos não se submetem ao princípio da legalidade."], "O regulamento executivo complementa a lei para sua fiel execução. Não pode contrariá-la nem substituir o legislador fora das hipóteses constitucionais.");
  } else if (law && /organização administrativa|administração pública|descentralização|desconcentração|órgãos/.test(t)) {
    add("A criação de departamentos dentro de uma mesma secretaria, sem criação de pessoa jurídica, caracteriza:", "Desconcentração.", ["Descentralização por outorga.", "Privatização.", "Delegação legislativa."], "Desconcentração distribui competências dentro da mesma pessoa jurídica e cria órgãos. Descentralização envolve outra pessoa ou delegatário.");
    add("Uma autarquia é criada por lei específica. Em relação ao ente político instituidor, ela integra:", "A Administração indireta, com personalidade jurídica própria.", ["A Administração direta como órgão sem personalidade.", "O Poder Legislativo.", "O terceiro setor privado."], "Autarquias são pessoas jurídicas de direito público criadas diretamente por lei e integram a Administração indireta, sujeitas a controle finalístico, não hierarquia ordinária.");
    add("Administração Pública em sentido objetivo/material refere-se:", "À atividade administrativa exercida para atender finalidades públicas.", ["Ao conjunto de órgãos e agentes exclusivamente.", "Aos titulares de mandatos eletivos.", "À estrutura física dos prédios públicos."], "O sentido objetivo destaca a função/atividade administrativa; o subjetivo identifica os sujeitos, órgãos e entidades que a exercem.");
  } else if (law && /processo administrativo|contraditório|ampla defesa|pad/.test(t)) {
    add("Em processo administrativo sancionador, qual garantia assegura ciência da acusação e oportunidade de reação?", "Contraditório e ampla defesa.", ["Sigilo absoluto sem acesso aos autos.", "Dispensa de motivação.", "Punição automática antes da instrução."], "O contraditório envolve ciência e possibilidade de participação/influência; a ampla defesa assegura meios e recursos juridicamente admitidos.");
    add("Uma decisão administrativa impõe sanção sem indicar fatos e fundamentos jurídicos. Qual exigência foi violada?", "Motivação.", ["Descentralização.", "Publicidade irrestrita de dados pessoais.", "Poder regulamentar."], "A motivação explicita pressupostos de fato e de direito e permite controle da legalidade, coerência e proporcionalidade da decisão.");
    add("O princípio da oficialidade no processo administrativo significa que:", "A Administração pode impulsionar a instrução e o andamento do processo de ofício, nos limites legais.", ["Somente o interessado pode praticar qualquer ato.", "A autoridade pode dispensar defesa.", "O processo deve ser mantido parado até provocação judicial."], "A oficialidade permite impulso oficial, sem afastar participação, contraditório, ampla defesa e regras procedimentais.");
  } else if (law && /agente público|servidor/.test(t)) {
    add("Um mesário convocado exerce temporariamente função pública, sem ocupar cargo efetivo. Ele pode ser considerado:", "Agente público, na categoria de particular em colaboração, conforme a classificação adotada.", ["Pessoa sem qualquer relação com a função pública.", "Servidor estatutário efetivo.", "Agente político eleito."], "O conceito de agente público é amplo e alcança quem exerce função pública mesmo temporariamente ou sem remuneração, conforme a classificação doutrinária.");
    add("Qual distinção entre cargo e emprego público é correta em termos gerais?", "Cargo se vincula a regime estatutário; emprego público, em regra, a vínculo contratual celetista.", ["Ambos são sempre regidos pela CLT.", "Cargo é sempre temporário e emprego sempre vitalício.", "Não há distinção jurídica."], "A forma de vínculo e o regime jurídico diferenciam cargo e emprego, sem prejuízo das regras constitucionais e legais aplicáveis.");
    add("Um agente atua de fato em função pública, embora haja irregularidade na investidura. A classificação doutrinária pode reconhecê-lo como:", "Agente público de fato.", ["Agente político necessariamente.", "Concessionário de serviço público em qualquer caso.", "Pessoa jurídica da Administração indireta."], "A teoria dos agentes de fato trata de situações em que alguém exerce função pública sob aparência de legitimidade ou em situação irregular, com efeitos avaliados pelo ordenamento.");
  } else if (law && /drogas|lei nº? 11\.343|11\.343/.test(t)) {
    add("A Lei nº 11.343/2006 institui o SISNAD e trata, entre outros pontos, de:", "Prevenção do uso indevido, atenção e reinserção social de usuários e dependentes, além da repressão à produção não autorizada e ao tráfico ilícito.", ["Apenas da organização do sistema prisional.", "Somente de crimes praticados por servidores públicos.", "Exclusivamente da autorização para uso recreativo de todas as substâncias."], "A lei institui o Sistema Nacional de Políticas Públicas sobre Drogas e reúne ações de prevenção, atenção, reinserção social e repressão à produção e ao tráfico ilícitos.");
    add("Na análise da distinção entre porte para consumo pessoal e tráfico, a Lei nº 11.343/2006 determina considerar:", "Natureza e quantidade da substância, local e condições da ação, circunstâncias sociais e pessoais, conduta e antecedentes.", ["Apenas a quantidade, de forma automática e isolada.", "Somente a declaração do abordado.", "Exclusivamente o local da abordagem."], "O art. 28, § 2º, prevê avaliação conjunta de natureza e quantidade da substância, local e condições da ação, circunstâncias sociais e pessoais, conduta e antecedentes. Não há critério único isolado.");
    add("Qual é o erro de interpretação ao afirmar que a Lei nº 11.343/2006 trata somente de repressão penal?", "Ignorar que o SISNAD também contempla prevenção, atenção e reinserção social.", ["Confundir prevenção com sanção penal.", "Reconhecer a existência de políticas de saúde.", "Distinguir usuário de traficante conforme o caso concreto."], "O diploma tem dimensão de política pública e de repressão penal. Reduzi-lo ao aspecto punitivo ignora objetivos expressos do sistema.");
  } else if (law && /crime|pena|penal|abuso de autoridade|hediondo|ação penal/.test(t)) {
    add("Para a análise tripartida do conceito analítico de crime, examinam-se:", "Fato típico, ilicitude e culpabilidade.", ["Tipicidade, competência e publicidade.", "Conduta, processo e sentença.", "Dolo, pena e reincidência em todos os casos."], "Na concepção tripartida, crime é fato típico, ilícito e culpável. Elementos e causas de exclusão devem ser examinados conforme o caso e a lei.");
    add("Uma lei penal posterior deixa de considerar determinada conduta criminosa. Em regra, ocorre:", "Abolitio criminis, com retroatividade benéfica.", ["Novatio legis in pejus.", "Ultratividade obrigatória da lei revogada.", "Irretroatividade absoluta, mesmo em benefício."], "A lei penal mais benéfica retroage. A abolitio criminis extingue efeitos penais nos termos legais, sem necessariamente apagar efeitos civis.");
    add("Na distinção entre dolo e culpa, o ponto decisivo é:", "A presença de vontade/assunção do risco no dolo, em contraste com violação do dever de cuidado na culpa.", ["A gravidade do resultado isoladamente.", "A profissão do agente.", "A existência de testemunhas."], "Dolo e culpa dependem do elemento subjetivo e da forma de realização do tipo. O resultado, sozinho, não determina a modalidade.");
  } else if (law && /direitos humanos|declaração universal|pacto|refugi|imigr|tortura|tribunal penal|uso dos instrumentos/.test(t)) {
    add("Uma política pública trata pessoas de modo discriminatório sem justificativa legítima. Qual fundamento de direitos humanos é diretamente afetado?", "Igualdade e não discriminação.", ["Supremacia irrestrita da conveniência administrativa.", "Imunidade estatal absoluta.", "Restrição de direitos por mera preferência pessoal."], "A igualdade e a não discriminação são fundamentos centrais dos direitos humanos. Restrições estatais exigem base legal e justificativa compatível com direitos fundamentais.");
    add("Em uma intervenção de segurança pública, o uso da força deve observar:", "Legalidade, necessidade, proporcionalidade, prestação de contas e proteção da vida.", ["A conveniência pessoal do agente.", "A punição como finalidade principal.", "A ausência de registro quando não houver lesão."], "A finalidade pública não autoriza arbitrariedade. O uso da força deve ser regulado, necessário, proporcional e sujeito a controle e responsabilização.");
    add("Qual é a forma mais segura de estudar um tratado internacional indicado no edital?", "Identificar texto, âmbito, direitos protegidos, obrigações, incorporação e status no ordenamento brasileiro.", ["Presumir que todo tratado tem automaticamente o mesmo status constitucional.", "Usar apenas resumos sem conferir o instrumento.", "Confundir declaração, tratado e lei ordinária."], "Instrumentos internacionais possuem natureza e processo de incorporação distintos. A análise exige texto, âmbito, obrigações e status jurídico no Brasil.");
  } else {
    const first = guide.explanation.split(/[.!?]/)[0]?.trim() || "O conteúdo deve ser analisado conforme sua definição e condições de aplicação";
    add("Qual afirmação é compatível com o conteúdo de **" + title + "**?", first + ".", ["O conceito pode ser aplicado sem considerar contexto, condições ou limites.", "A semelhança superficial entre situações basta para concluir que são juridicamente ou tecnicamente idênticas.", "A conclusão deve ser aceita mesmo quando contradiz os dados apresentados."], "A explicação do assunto afirma: " + guide.explanation + " A alternativa correta preserva essa definição. As demais introduzem generalizações ou ignoram condições relevantes.");
    add("Ao resolver um caso sobre **" + title + "**, qual método é mais consistente?", guide.method, ["Escolher a primeira regra lembrada, sem verificar se o caso preenche seus requisitos.", "Ignorar dados que contrariem a hipótese inicial.", "Concluir por intuição, sem justificar a relação entre os fatos e o conceito."], "O método adequado é: " + guide.method + " A resposta exige demonstrar como o conceito se aplica ao caso, e não apenas reconhecer palavras-chave.");
    add("Qual dado do exemplo ajuda a reconhecer **" + title + "**?", guide.example, ["Um detalhe sem relação com o conceito, tratado como decisivo.", "Uma conclusão que não decorre das premissas.", "Uma regra contrária à explicação apresentada."], "Exemplo orientador: " + guide.example + " Observe quais elementos são essenciais e quais são acessórios. Uma boa resposta não acrescenta fatos que o enunciado não fornece.");
  }

  return items.slice(0, 3).map((q, index) => makeMcq(
    unit.code + "-q" + (index + 1),
    q.prompt,
    q.correct,
    q.wrong,
    q.why + "\n\n**Revisão do conceito:** " + guide.explanation + "\n\n**Exemplo relacionado:** " + guide.example + "\n\n**Estratégia:** " + guide.method,
    index + unit.code.length,
  ));
}

function buildInteractiveQuestions(subject: Subject, units: { code: string; title: string }[]) {
  return units.flatMap((unit) => topicQuestionSet(subject, unit, explainUnit(subject, unit.title)));
}

function deepenUnit(subject: Subject, title: string, guide: { explanation: string; example: string; method: string }) {
  const name = lower(subject.name);
  if (/legislação aplicada à pmerj/.test(name) && /decreto-lei.*667/.test(lower(title))) return "**ALERTA DE ATUALIZAÇÃO LEGISLATIVA:** o edital menciona os arts. 8º a 12 e 22 a 25 do Decreto-Lei nº 667/1969, mas o texto consolidado oficial do Planalto registra como revogados pela Lei nº 14.751/2023 os arts. 8º a 12, 22, 23 e 25. O art. 24 foi reformulado pela Lei nº 13.954/2019 e remete a disciplina dos direitos, deveres, remuneração, prerrogativas e situações especiais às leis específicas dos entes federativos. **Não memorize a redação revogada como regra vigente.** Diferencie o que o edital publicou, o que a legislação atualmente dispõe e eventual orientação/retificação oficial do concurso.\n\n**Fontes oficiais:** [texto consolidado do Decreto-Lei nº 667/1969](https://planalto.gov.br/ccivil_03/decreto-lei/del0667.htm) · [Lei nº 14.751/2023](https://planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14751.htm).\n  if (/matemática/.test(name)) return "**Como estruturar a resolução:** primeiro traduza o enunciado para grandezas, relações ou símbolos. Registre os dados e aquilo que se pede. Escolha a propriedade somente depois de identificar as condições em que ela vale. Desenvolva as operações sem saltar etapas, mantenha as unidades e verifique o resultado por substituição, estimativa ou método alternativo.\n\n**Erros que a banca explora:** trocar relação direta por inversa; operar percentuais sobre bases erradas; confundir área com perímetro ou volume; ignorar domínio; misturar unidades; e aceitar uma solução algébrica que viola as condições do problema.\n\n**Treino de transferência:** altere um dado do exemplo, resolva novamente e explique qual etapa mudou. Em seguida, crie um caso-limite em que a regra não possa ser aplicada.";
  if (/português/.test(name)) return "**Análise linguística em contexto:** não classifique palavras ou estruturas isoladamente. Identifique a frase completa, a relação sintática, o sentido produzido e a intenção comunicativa. Uma mesma forma pode exercer funções diferentes conforme o contexto; uma alteração de pontuação, conectivo ou regência pode mudar a interpretação.\n\n**Como a banca constrói distratores:** usa uma regra verdadeira aplicada ao contexto errado, troca causa por consequência, transforma inferência em certeza, ou apresenta uma classificação correta para outra palavra da frase. Sempre localize a pista que sustenta sua resposta.\n\n**Treino de transferência:** reescreva a frase alterando apenas um elemento e explique o efeito na concordância, regência, posição pronominal, pontuação ou sentido.";
  if (/inglês/.test(name)) return "**Forma, função e contexto:** observe sujeito, tempo, auxiliar, forma verbal, posição dos pronomes e relação entre as palavras. A tradução literal nem sempre preserva a estrutura do inglês. Em tempos verbais, procure a relação temporal e o aspecto, não apenas uma palavra isolada como now ou yesterday.\n\n**Como a banca constrói distratores:** omite auxiliar, mantém flexão depois de do/does/did, confunde adjetivo e advérbio, ou escolhe preposição pela tradução do português.\n\n**Treino de transferência:** transforme uma frase afirmativa em negativa e interrogativa, altere o sujeito e explique quais elementos precisam mudar.";
  if (/história/.test(name)) return "**Leitura histórica aprofundada:** situe o tema no tempo e no espaço, identifique os grupos envolvidos e diferencie causas estruturais, conjunturais e imediatas. Depois examine os interesses em disputa, as ações, as consequências e as permanências. Não confunda simultaneidade com causalidade e não trate periodizações didáticas como fronteiras absolutas.\n\n**Crítica das fontes:** pergunte quem produziu o documento, em qual contexto, com qual finalidade e quais grupos aparecem ou foram silenciados. Compare evidências antes de aceitar uma interpretação.\n\n**Treino de transferência:** compare o processo com outro período e indique uma semelhança e duas diferenças sem apagar as particularidades de cada contexto.";
  if (/geografia/.test(name)) return "**Raciocínio espacial:** identifique a escala de análise, a localização, a distribuição e os fluxos envolvidos. Relacione fatores naturais, sociais, econômicos e políticos, observando como atuam em conjunto. Um fenômeno pode ter causas locais e conexões nacionais ou globais.\n\n**Leitura de dados:** em mapas, gráficos e tabelas, confira título, legenda, escala, unidade, período e fonte. Diferencie correlação espacial de causalidade e evite generalizar um resultado local para todo o território.\n\n**Treino de transferência:** explique como o mesmo fenômeno pode produzir efeitos diferentes em duas regiões com condições ambientais, infraestrutura ou relações sociais distintas.";
  if (/musical/.test(name)) return "**Da teoria à execução:** reconheça o símbolo ou conceito, explique sua função, represente-o corretamente e demonstre como afeta a leitura ou a execução musical. Separe altura, duração, intensidade, timbre, andamento, articulação e organização métrica antes de integrá-los.\n\n**Erros recorrentes:** confundir unidade de tempo com unidade de compasso; dinâmica com andamento; síncope com contratempo; nome do intervalo com sua qualidade; ou posição de uma nota com a função harmônica.\n\n**Treino de transferência:** escreva ou imagine um exemplo, altere um elemento e descreva o que muda na estrutura e no efeito musical.";
  if (/enfermagem/.test(name)) return "**Raciocínio seguro em Enfermagem:** associe fundamento científico, avaliação da pessoa, identificação de riscos, planejamento, execução dentro da competência, registro e reavaliação. Uma conduta não deve ser escolhida apenas porque parece familiar: verifique prescrição, protocolo, condições clínicas e limites profissionais.\n\n**Segurança e responsabilidade:** confira identificação, comunicação, técnica, materiais, unidades e documentação. Quando houver dúvida, alteração clínica ou risco, interrompa a ação insegura e comunique o profissional responsável conforme o protocolo. Calendários, normas e protocolos precisam estar atualizados.\n\n**Treino de transferência:** altere uma condição clínica ou um dado do procedimento e explique como isso modifica a avaliação, a prioridade ou a necessidade de comunicação. Este material é educacional e não substitui supervisão.";
  if (/direito|legislação|humanos|penal|processo/.test(name)) return "**Método jurídico de resolução:** identifique o ramo e a fonte normativa; delimite o sujeito, a conduta, os requisitos, a competência, o procedimento, os efeitos e as exceções. Leia o comando com atenção a expressões como “sempre”, “nunca”, “somente” e “salvo”, que podem alterar o alcance da regra.\n\n**Controle de precisão:** diferencie Constituição, lei, decreto, tratado, regulamento e entendimento jurisprudencial. Não presuma que institutos próximos são sinônimos. Em legislação, confira a redação consolidada e a vigência na data de referência da prova.\n\n**Treino de transferência:** modifique um requisito do caso e explique se a consequência jurídica permanece. Se a resposta depender de dispositivo específico, confirme o texto legal antes de memorizar artigo ou prazo.";
  return "**Estudo em profundidade:** delimite a definição, os elementos que compõem o assunto, suas classificações, condições de aplicação e limites. Relacione o conteúdo com os tópicos vizinhos do edital e identifique quais conhecimentos prévios são necessários.\n\n**Análise crítica:** diferencie o que é regra, o que é exceção e o que depende do contexto. Não transforme exemplos em regras universais nem aceite uma conclusão sem verificar as premissas.\n\n**Treino de transferência:** produza um exemplo próprio, um contraexemplo e uma situação em que uma pequena mudança de condição altera a resposta.";
}

function renderUnits(subject: Subject, units: { code: string; title: string }[]) {
  return units.map((unit) => {
    const guide = explainUnit(subject, unit.title);
    const isMath = /matemática/i.test(subject.name);
    const isLanguage = /português|inglês/i.test(subject.name);
    const isLaw = /direito|legislação|humanos/i.test(subject.name);
    const isHealth = /enfermagem/i.test(subject.name);
    const application = isMath
      ? "Resolva novamente o exemplo sem consultar. Escreva a fórmula ou propriedade antes de substituir os valores, mostre cada transformação e confira se a unidade e a ordem de grandeza fazem sentido."
      : isLanguage
        ? "Reescreva o exemplo alterando uma palavra, tempo verbal ou estrutura. Explique exatamente o que mudou na gramática ou no sentido e por que a nova construção está correta ou incorreta."
        : isLaw
          ? "Transforme a regra em um caso concreto. Identifique sujeito, conduta, requisito, exceção e consequência. Não conclua apenas pela intuição: indique qual elemento normativo sustenta a resposta."
          : isHealth
            ? "Descreva a situação, os riscos, a avaliação necessária, os cuidados dentro da competência profissional, o registro e quando comunicar o enfermeiro ou acionar o protocolo. Não use este exercício como orientação para atendimento real."
            : "Explique a situação em ordem cronológica ou lógica, identifique causas, conceitos envolvidos e consequências. Depois altere uma condição e diga como a análise muda.";
    const expected = isMath
      ? "A resposta deve apresentar a propriedade adequada, os cálculos intermediários, o resultado com unidade e uma conferência de plausibilidade."
      : isLanguage
        ? "A resposta deve identificar a estrutura ou o efeito de sentido, apontar a pista presente na frase e justificar a classificação pelo contexto."
        : isLaw
          ? "A resposta deve indicar a regra aplicável, seus requisitos, eventual exceção e a consequência jurídica, respeitando a redação vigente da norma."
          : isHealth
            ? "A resposta deve priorizar segurança, avaliação, limites de atuação, protocolo atualizado, comunicação e registro. Condutas clínicas dependem de supervisão e do contexto."
            : "A resposta deve apresentar os conceitos corretos, relacioná-los com os dados do caso e justificar a conclusão sem saltar etapas.";
    return "### " + unit.code + " · " + unit.title
      + "\n\n**Conceito e explicação aprofundada:** " + guide.explanation + " Este conceito deve ser compreendido em três níveis: definição formal, condições de aplicação e limites que impedem generalizações indevidas. Em prova, a banca pode preservar quase toda a definição e alterar apenas uma condição; observe sujeito, contexto, unidade, exceção e finalidade.
      + "\n\n**Exemplo explicado:** " + guide.example + " Refaça o exemplo sem consultar, altere um dado e observe qual etapa precisa mudar. Se o resultado não mudar quando deveria, revise a propriedade utilizada.
      + "\n\n**Aplicação passo a passo:** " + guide.method + " " + application + " Ao finalizar, confira se cada etapa responde ao comando e se a conclusão é compatível com todas as informações apresentadas.
      + "\n\n**Bateria automática de questões · nível muito difícil**\n\n" + hardQuestions(subject, unit, guide)
      + "\n\n**Critérios de correção:** " + expected
      + "\n\n**Pegadinha para evitar:** não confunda o nome do assunto com o domínio dele. Identifique a condição que define o conceito, confira os limites e explique por que uma situação parecida pode exigir outra resposta."
      + "\n\n**Verificação de domínio:** feche o material e explique o conceito em voz alta, crie um segundo exemplo e um contraexemplo e responda: qual condição faria a regra deixar de se aplicar?";
  }).join("\n\n---\n\n");
}

export function buildStudyLesson(subject: Subject, topic: Topic): StudyLesson {
  const units = unitsOf(topic);
  const detailedUnits = renderUnits(subject, units);
  const isLaw = /direito|legislação|humanos/.test(lower(subject.name));
  const isHealth = /enfermagem/.test(lower(subject.name));
  const isMath = /matemática/.test(lower(subject.name));
  const isLanguage = /português|inglês/.test(lower(subject.name));
  const studyMethod = isMath
    ? "Resolva em papel, mostrando cada transformação. Faça primeiro um exemplo guiado, depois um exercício sem consulta e, por fim, uma questão contextualizada. Confira sinal, unidade, domínio e plausibilidade."
    : isLanguage
      ? "Leia o enunciado e o contexto antes de classificar. Identifique a pista linguística, justifique a regra e compare alternativas. Produza frases próprias e altere uma palavra para observar a mudança de sentido ou estrutura."
      : isLaw
        ? "Leia a norma vigente e transforme cada dispositivo em perguntas objetivas. Separe regra, exceção, competência, prazo e consequência. Em questões, volte ao artigo e identifique a palavra que torna a alternativa correta ou incorreta."
        : isHealth
          ? "Associe fundamento científico, avaliação, segurança, execução, registro e comunicação. Use protocolos oficiais e institucionais atualizados. O material é didático e não substitui prática supervisionada nem protocolo clínico."
          : "Estude em três passagens: compreensão do contexto, organização dos conceitos e aplicação em questões. Explique relações de causa e consequência, compare exemplos e revise os erros.";
  const scope = units.map((u) => u.code + " " + u.title);
  return {
    title: clean(topic.title),
    objective: "Dominar " + clean(topic.title) + " em " + subject.name + ", cobrindo individualmente os " + units.length + " item(ns) identificados no edital e aplicando o conhecimento em questões.",
    estimatedMinutes: Math.max(35, Math.min(240, 25 + units.length * 12)),
    quizQuestions: buildInteractiveQuestions(subject, units),
    sections: [
      { title: "1. Aula aprofundada: conceitos e explicações", content: "## Roteiro desta aula\n\n" + bullets(scope) + "\n\nA aula abaixo separa cada item do edital para evitar que subtemas sejam apenas citados. Leia a definição, acompanhe o exemplo e pratique o método de resolução.\n\n" + detailedUnits },
      { title: "2. Fundamentos e conexões entre os assuntos", content: "O conhecimento não deve ficar fragmentado. Relacione cada item aos seus pré-requisitos e às consequências que produz. Pergunte: **qual problema esse conceito resolve? De que informação depende? Com qual conceito pode ser confundido? Em que situação deixa de valer?**\n\n" + studyMethod + "\n\n**Mapa de conexões:**\n" + units.map((u, i) => (i + 1) + ". " + u.title + (i < units.length - 1 ? " → compare com " + units[i + 1]!.title : " → integre com o tópico completo")).join("\n") },
      { title: "3. Comparações que evitam confusões", content: "Para cada par de conceitos próximos, faça uma tabela com definição, elemento distintivo, exemplo e contraexemplo. Em questões objetivas, a banca costuma trocar uma condição, um sujeito, uma unidade, um tempo verbal ou uma exceção para tornar uma alternativa quase correta.\n\n" + units.map((u) => "- **" + u.title + "**: diferencie a definição central das aplicações semelhantes; procure a condição que delimita seu uso.").join("\n") },
      { title: "4. Erros frequentes e estratégia de prova", content: "1. Decorar o título sem saber explicar o mecanismo.\n2. Ignorar condições, exceções, unidades ou contexto.\n3. Confundir termos próximos por semelhança de nome.\n4. Responder por intuição sem localizar a pista do enunciado.\n5. Não revisar o motivo do erro.\n\n**Estratégia:** leia o comando, delimite o assunto, elimine alternativas incompatíveis com a regra e confirme a resposta com uma justificativa. Em legislação e saúde, confira a versão vigente da norma/protocolo." },
      { title: "5. Banco de questões difíceis por subtema", content: units.map((u) => "**Subtema: " + u.title + "**\n\n" + hardQuestions(subject, u, explainUnit(subject, u.title))).join("\n\n---\n\n") + "\n\n**Questão integradora de alta complexidade:** selecione três subtemas desta aula e construa um caso único em que os três sejam necessários. Resolva em etapas, indique qual informação é decisiva para cada subtema e explique por que a retirada de uma dessas informações altera ou impede a conclusão." },
      { title: "6. Revisão ativa: teste sem consulta", content: "Responda por escrito, sem abrir a aula:\n\n1. Defina o tema com precisão.\n2. Explique cada item do roteiro em até três frases.\n3. Dê um exemplo e um contraexemplo de cada item.\n4. Quais condições, exceções ou limites precisam ser observados?\n5. Qual é a confusão mais provável em uma questão objetiva?\n6. Como você justificaria a resposta citando a regra, o cálculo, o texto ou o processo correto?\n\n**Critério:** se não conseguir explicar sem consultar, marque o item para revisão. Não considere leitura concluída como sinônimo de aprendizagem." },
      { title: "7. Plano de domínio e revisão espaçada", content: "**Primeiro contato:** estude a seção 1 e escreva dúvidas.\n\n**Após 24 horas:** refaça os exemplos sem olhar e responda à revisão ativa.\n\n**Após 7 dias:** resolva questões inéditas e revise somente os erros.\n\n**Após 30 dias:** faça revisão cumulativa misturando este tópico com outros da mesma matéria.\n\n**Domínio real:** você explica todos os itens do edital, aplica o conceito em situações novas, reconhece exceções e justifica por que alternativas incorretas estão erradas." },
    ],
  };
}

export function lessonFor(subject: Subject, topic: Topic): StudyLesson {
  return buildStudyLesson(subject, topic);
}
