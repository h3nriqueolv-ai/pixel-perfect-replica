import type { Subject, Topic } from "@/lib/content";

export type StudyLesson = {
  title: string;
  objective: string;
  estimatedMinutes: number;
  sections: { title: string; content: string }[];
};

function clean(value: string) {
  return value.replace(/[;.]$/, "").trim();
}

function subjectGuide(subject: Subject, topic: Topic) {
  const name = subject.name.toLocaleLowerCase("pt-BR");
  const title = topic.title.toLocaleLowerCase("pt-BR");

  if (/matemática/.test(name)) return {
    lens: "Matemática é uma disciplina de procedimento e raciocínio. Antes de calcular, identifique os dados, a pergunta, as condições e a representação adequada. Registre as etapas: isso permite localizar erros e evita depender de tentativa e erro.",
    steps: "1. Reescreva o enunciado com suas próprias palavras. 2. Separe dados e incógnita. 3. Escolha a propriedade, fórmula ou representação. 4. Resolva sem pular transformações. 5. Confira unidades, sinal, domínio e plausibilidade do resultado.",
    example: "Exemplo de método: se uma questão informa que 3 cadernos custam R$ 24 e pergunta o preço de 5, reconheça a proporcionalidade direta (mesmo preço por unidade): 24 ÷ 3 = 8; 5 × 8 = R$ 40. A conta só é válida porque o preço unitário foi considerado constante.",
    traps: "Erros recorrentes: aplicar regra de três sem verificar o tipo de proporcionalidade; trocar unidade; ignorar restrições do domínio; errar sinais; decorar fórmula sem saber o que cada variável representa; não conferir se a resposta faz sentido."
  };
  if (/português|língua portuguesa/.test(name)) return {
    lens: "Português exige observar forma, função e efeito de sentido no contexto. Uma palavra não deve ser classificada isoladamente quando a questão pergunta seu papel na frase. Em interpretação, toda conclusão precisa de pistas textuais.",
    steps: "1. Leia o texto inteiro. 2. Identifique o comando. 3. Localize o trecho relevante. 4. Observe a relação entre palavras e orações. 5. Justifique a resposta com uma regra ou pista do texto. 6. Revise concordância, regência, pontuação e sentido quando forem pertinentes.",
    example: "Exemplo: em “Os candidatos estudaram, portanto estavam mais preparados”, “portanto” introduz conclusão. Se fosse substituído por “embora”, a relação lógica mudaria e a construção exigiria outra organização sintática.",
    traps: "Erros recorrentes: confundir classe gramatical com função sintática; analisar palavra fora do contexto; ignorar exceções e regências; tratar toda pausa como vírgula obrigatória; escolher interpretação que extrapola o texto."
  };
  if (/inglês/.test(name)) return {
    lens: "A leitura em inglês deve começar pela ideia geral e pela função das palavras no contexto. Não é necessário traduzir cada termo. Reconheça cognatos, conectores, pronomes, tempos verbais e palavras que indicam contraste, causa, condição ou sequência.",
    steps: "1. Leia título e primeira leitura para captar o assunto. 2. Observe conectores e marcadores temporais. 3. Identifique sujeito, verbo e complementos. 4. Volte ao trecho citado na questão. 5. Confira se a alternativa preserva tempo, negação, quantidade e referente.",
    example: "Exemplo: “Although it was raining, they continued the match.” Although sinaliza concessão: apesar da chuva, a partida continuou. A alternativa que disser que a partida foi cancelada contradiz a frase.",
    traps: "Erros recorrentes: traduzir palavra por palavra; confundir false friends; ignorar not/never; trocar sujeito do pronome; interpretar modal como certeza quando expressa possibilidade, conselho ou obrigação."
  };
  if (/história/.test(name)) return {
    lens: "História estuda processos no tempo, não uma lista solta de datas. Relacione contexto, grupos sociais, interesses, causas, acontecimentos, consequências e permanências. Diferencie o que os agentes pretendiam do que efetivamente ocorreu.",
    steps: "1. Situe o período na linha do tempo. 2. Identifique a estrutura política, econômica e social. 3. Mapeie grupos e interesses. 4. Separe causas imediatas e estruturais. 5. Relacione o acontecimento às consequências. 6. Compare continuidades e rupturas com o período anterior.",
    example: "Exemplo de análise: ao estudar uma revolta, não memorize apenas o nome. Pergunte: quem participou? Contra qual autoridade ou condição? Em que contexto? Quais reivindicações? Como terminou? O que mudou e o que permaneceu?",
    traps: "Erros recorrentes: anacronismo; atribuir a todos os participantes os mesmos objetivos; confundir causa com consequência; trocar ordem cronológica; reduzir processos complexos a uma única explicação."
  };
  if (/geografia/.test(name)) return {
    lens: "Geografia relaciona sociedade, natureza e espaço. Localização é apenas o começo: explique distribuição, escala, redes, fluxos, agentes, causas e impactos. Sempre conecte fenômenos físicos e humanos quando o tema exigir.",
    steps: "1. Localize o fenômeno e a escala (local, regional, nacional ou global). 2. Identifique elementos naturais e humanos. 3. Explique distribuição e dinâmica. 4. Relacione causas e consequências. 5. Interprete mapas, gráficos, tabelas e legendas.",
    example: "Exemplo: ao analisar urbanização, conecte industrialização, migração, oferta de trabalho, expansão da infraestrutura, segregação socioespacial e pressão sobre serviços. Não trate crescimento urbano como sinônimo automático de melhoria da qualidade de vida.",
    traps: "Erros recorrentes: ignorar escala; confundir clima com tempo; ler mapa sem legenda; transformar correlação em causa; generalizar uma região inteira a partir de um caso."
  };
  if (/teoria musical/.test(name)) return {
    lens: "Teoria musical exige associar nomenclatura, representação escrita e percepção sonora. Estude cada conceito identificando sua função, como aparece na partitura e como se relaciona com pulso, altura, duração, intensidade e organização tonal.",
    steps: "1. Defina o conceito com precisão. 2. Identifique o símbolo ou representação. 3. Faça a leitura rítmica ou melódica lentamente. 4. Compare exemplos e contraexemplos. 5. Pratique escrita, identificação e execução, quando aplicável.",
    example: "Exemplo: ao estudar fórmula de compasso, não decore apenas os números. Identifique o que o numerador indica sobre a organização dos tempos e o denominador sobre a figura usada como unidade, conforme a convenção estudada.",
    traps: "Erros recorrentes: confundir unidade de tempo com unidade de compasso; ignorar acidentes e armadura; misturar valor de figura com andamento; decorar nomes sem reconhecer a representação."
  };
  if (/enfermagem/.test(name)) return {
    lens: "Enfermagem combina fundamentos científicos, segurança do paciente, ética, legislação e execução técnica. Para cada procedimento, estude finalidade, indicação, materiais, preparo, sequência, registro, riscos, prevenção de eventos adversos e limites de atuação profissional.",
    steps: "1. Entenda a necessidade do paciente. 2. Revise anatomia, fisiologia e fundamento do cuidado. 3. Estude indicação e contraindicação. 4. Organize materiais e técnica. 5. Identifique riscos e medidas de segurança. 6. Registre e comunique alterações conforme protocolos e supervisão.",
    example: "Exemplo de raciocínio: diante de um procedimento, pergunte primeiro qual resultado se pretende obter, quais dados precisam ser verificados antes, que riscos podem ocorrer, como preveni-los e quais alterações exigem comunicação imediata ao enfermeiro responsável.",
    traps: "Erros recorrentes: decorar procedimento sem compreender o motivo; ignorar identificação do paciente e higiene das mãos; confundir atribuições profissionais; usar protocolo desatualizado; deixar de registrar ou comunicar intercorrências."
  };
  if (/direitos humanos/.test(name)) return {
    lens: "Direitos Humanos devem ser estudados por princípios, titularidade, deveres estatais, instrumentos de proteção e mecanismos de responsabilização. Diferencie texto normativo, alcance jurídico e aplicação prática.",
    steps: "1. Identifique o direito protegido. 2. Localize o instrumento e sua natureza. 3. Estude titulares e deveres correspondentes. 4. Observe limites e garantias. 5. Aplique a norma a uma situação hipotética sem perder o texto legal.",
    example: "Exemplo: ao analisar uma situação de restrição de liberdade, separe a existência de base legal, finalidade legítima, necessidade, proporcionalidade, garantias processuais e possibilidade de controle. Não conclua que qualquer objetivo estatal autoriza qualquer meio.",
    traps: "Erros recorrentes: confundir declaração, tratado e lei; tratar direito como absoluto sem examinar o próprio texto normativo; ignorar garantias; confundir atribuições de órgãos e mecanismos de controle."
  };
  if (/direito administrativo/.test(name)) return {
    lens: "Direito Administrativo organiza a atuação da Administração Pública e seus controles. Em cada instituto, identifique fundamento, competência, finalidade, requisitos, limites, efeitos e forma de controle.",
    steps: "1. Defina o instituto. 2. Identifique quem pode praticar o ato. 3. Localize fundamento e finalidade. 4. Estude requisitos e limites. 5. Compare institutos próximos. 6. Resolva casos práticos e confira a legislação vigente.",
    example: "Exemplo: diante de uma decisão administrativa, verifique competência, finalidade pública, forma exigida, motivos apresentados e objeto. Depois pergunte se há vinculação ou margem discricionária e quais controles são possíveis.",
    traps: "Erros recorrentes: confundir anulação com revogação; poder hierárquico com disciplinar; descentralização com desconcentração; discricionariedade com arbitrariedade; decorar princípios sem saber aplicá-los."
  };
  if (/legislação aplicada/.test(name)) return {
    lens: "Legislação institucional exige leitura literal e compreensão da estrutura normativa. Estude a redação vigente, o âmbito de aplicação, os destinatários, as competências, os direitos, os deveres e as consequências previstas.",
    steps: "1. Abra o texto legal atualizado. 2. Leia artigo por artigo do recorte do edital. 3. Destaque sujeito, verbo normativo, condição, prazo e exceção. 4. Faça fichas de comparação. 5. Resolva questões e retorne ao dispositivo para confirmar.",
    example: "Exemplo de leitura: em um artigo que estabelece que determinado órgão “compete” realizar uma atividade, identifique o titular da competência e o verbo que delimita a atribuição. Não transfira a competência a outro órgão por parecer intuitivo.",
    traps: "Erros recorrentes: estudar versão revogada; trocar competência, dever e faculdade; ignorar parágrafos e exceções; confundir norma federal e estadual; memorizar resumo sem conferir o artigo."
  };
  if (/direito penal/.test(name)) return {
    lens: "Direito Penal deve ser estudado com atenção aos elementos do tipo, sujeito, conduta, resultado, nexo, elemento subjetivo, consumação, tentativa, causas de exclusão e consequências. A classificação depende dos fatos e da lei aplicável.",
    steps: "1. Leia o dispositivo. 2. Identifique a conduta descrita. 3. Separe elementos objetivos e subjetivos. 4. Compare figuras próximas. 5. Verifique consumação, tentativa e causas modificadoras. 6. Resolva casos e justifique cada elemento.",
    example: "Exemplo: ao diferenciar duas figuras penais parecidas, não se baseie apenas no nome. Compare verbo do tipo, objeto material, finalidade específica, circunstâncias e elemento subjetivo previstos na lei.",
    traps: "Erros recorrentes: confundir dolo e culpa; consumação e tentativa; autoria e participação; ilicitude e culpabilidade; aplicar qualificadora ou causa de aumento sem verificar seus requisitos legais."
  };
  if (/processual penal/.test(name)) return {
    lens: "Processo Penal organiza a investigação, a acusação, a produção de provas e a atuação dos sujeitos processuais. Diferencie investigação de processo judicial e estude finalidade, competência, forma, garantias e controle de cada etapa.",
    steps: "1. Identifique a fase procedimental. 2. Determine quem atua e com qual atribuição. 3. Verifique finalidade e requisitos do ato. 4. Estude direitos e garantias envolvidos. 5. Compare regra, exceção e consequência de eventual irregularidade.",
    example: "Exemplo: diante de uma questão sobre prova, pergunte como foi obtida, quem a produziu, se houve documentação e preservação, qual sua finalidade e como pode ser submetida ao contraditório.",
    traps: "Erros recorrentes: confundir inquérito e ação penal; atribuir ao investigado o mesmo papel processual do acusado; ignorar cadeia de custódia; tratar toda irregularidade como consequência idêntica."
  };
  return {
    lens: "Comece pela definição do assunto e construa relações entre seus conceitos. Use o próprio recorte do edital como limite: aprofunde os termos listados, identifique pré-requisitos e conecte cada parte a situações concretas.",
    steps: "1. Defina os conceitos centrais. 2. Divida o assunto em partes menores. 3. Explique a relação entre elas. 4. Produza um exemplo próprio. 5. Compare conceitos semelhantes. 6. Faça recuperação ativa sem consultar o material.",
    example: "Exemplo de estudo ativo: feche o material e explique o tópico em voz alta como se estivesse ensinando alguém. Quando travar, marque exatamente o conceito que faltou, retorne à seção correspondente e tente novamente.",
    traps: "Erros recorrentes: leitura passiva; decorar palavras sem compreender relações; ignorar pré-requisitos; estudar apenas o que parece fácil; não revisar erros; confundir familiaridade com domínio."
  };
}

export function buildStudyLesson(subject: Subject, topic: Topic): StudyLesson {
  const guide = subjectGuide(subject, topic);
  const subtopics = topic.subtopics.map((item) => "- **" + item.code + " " + clean(item.title) + "**").join("\n");
  const scope = subtopics || "- **" + topic.code + " " + clean(topic.title) + "**";
  const subjectName = subject.name;
  return {
    title: clean(topic.title),
    objective: "Dominar o tópico do edital de " + subjectName + ", compreender seus conceitos e conseguir aplicá-los em questões.",
    estimatedMinutes: Math.max(25, Math.min(90, 20 + topic.subtopics.length * 5)),
    sections: [
      { title: "1. O que você precisa dominar", content: "**Matéria:** " + subjectName + "\n\n**Tópico do edital:** " + clean(topic.title) + "\n\n" + guide.lens + "\n\nO estudo deve cobrir todos os itens abaixo, sem pular os subitens:\n\n" + scope },
      { title: "2. Como construir o conhecimento", content: guide.steps + "\n\n**Regra de ouro:** não avance só porque terminou a leitura. Avance quando conseguir explicar o conceito sem olhar, reconhecer um exemplo e justificar por que uma alternativa está errada." },
      { title: "3. Exemplo aplicado e raciocínio", content: guide.example + "\n\nAgora faça o mesmo com o tópico **" + clean(topic.title) + "**: crie um caso, identifique os dados relevantes, explique qual conceito se aplica e justifique a conclusão. Se houver subitens, faça um exemplo para cada um." },
      { title: "4. Subtemas em checklist", content: "Use esta lista como roteiro de cobertura. Marque mentalmente cada item somente depois de conseguir defini-lo, explicá-lo e aplicá-lo:\n\n" + scope + "\n\nPara cada item, produza três registros: **definição em uma frase; exemplo próprio; erro ou confusão que deve evitar**." },
      { title: "5. Pegadinhas e erros frequentes", content: guide.traps + "\n\n**Técnica de prova:** desconfie de alternativas com “sempre”, “nunca”, “somente” e “qualquer”, mas não as descarte automaticamente. Confira se a regra realmente admite exceções. Em legislação, a redação vigente prevalece sobre resumos antigos." },
      { title: "6. Treino de recuperação ativa", content: "Responda sem consultar o texto:\n\n1. Qual é o conceito central de **" + clean(topic.title) + "**?\n2. Quais são seus elementos, etapas, propriedades ou classificações?\n3. Como você explicaria cada subtema do edital?\n4. Qual exemplo demonstra o conceito?\n5. Com qual assunto próximo ele costuma ser confundido?\n6. Como uma banca poderia transformar essa confusão em alternativa errada?\n\n**Correção:** compare sua resposta com as seções anteriores. Toda resposta vaga deve virar uma dúvida específica para revisar." },
      { title: "7. Revisão espaçada e domínio", content: "**No mesmo dia:** faça um resumo de memória e resolva questões.\n\n**Após 24 horas:** tente explicar os conceitos sem reler.\n\n**Após 7 dias:** refaça questões erradas e revise os pontos fracos.\n\n**Após 30 dias:** faça uma revisão cumulativa.\n\nConsidere o tópico dominado quando conseguir explicar os conceitos, resolver questões inéditas e justificar por que as alternativas incorretas estão erradas." },
    ],
  };
}

export function lessonFor(subject: Subject, topic: Topic): StudyLesson {
  return buildStudyLesson(subject, topic);
}
