export type PortugueseLesson = {
  title: string;
  objective: string;
  estimatedMinutes: number;
  sections: { title: string; content: string }[];
  quizQuestions: { id: string; prompt: string; options: string[]; answer: number; explanation: string }[];
};

const interpretation: PortugueseLesson = {
  title: "Leitura, compreensão e interpretação de textos",
  objective: "Localizar informações, construir inferências e reconhecer a intenção do autor sem confundir o que o texto diz com o que o leitor imagina.",
  estimatedMinutes: 55,
  quizQuestions: [
    {
      id: "interpretacao-q1",
      prompt: "Leia: “Embora o relatório registre redução nos chamados, a direção evitou atribuir o resultado exclusivamente à nova plataforma, pois o período também foi marcado por mudanças no efetivo e no protocolo de atendimento.” Qual conclusão respeita os limites inferenciais do trecho?",
      options: [
        "A plataforma foi a causa principal da redução, ainda que a direção não queira reconhecê-lo.",
        "A redução ocorreu, mas o texto não permite isolar a contribuição da plataforma diante de outras mudanças simultâneas.",
        "As mudanças no efetivo e no protocolo foram responsáveis por toda a redução.",
        "A direção considera que a plataforma não produziu qualquer efeito mensurável."
      ],
      answer: 1,
      explanation: "O trecho afirma a redução dos chamados e informa a existência de fatores concomitantes. Não identifica qual fator causou o resultado nem permite concluir que a plataforma foi inútil ou decisiva. A resposta correta preserva a diferença entre ocorrência observada e atribuição causal."
    },
    {
      id: "interpretacao-q2",
      prompt: "Em “A medida não eliminou o problema; tornou, contudo, sua identificação mais rápida”, a substituição de “contudo” por “portanto” preservaria a relação lógico-semântica original?",
      options: [
        "Sim, porque ambos introduzem uma conclusão decorrente da primeira oração.",
        "Sim, porque os dois conectivos indicam consequência temporal.",
        "Não, porque “contudo” marca contraste, enquanto “portanto” introduz conclusão ou consequência.",
        "Não, porque “contudo” expressa causa e “portanto” expressa condição."
      ],
      answer: 2,
      explanation: "A primeira oração limita o alcance da medida, enquanto a segunda apresenta um resultado positivo que contrasta com a expectativa de eliminação do problema. “Contudo” marca oposição/concessão; “portanto” converteria a relação em conclusão."
    },
    {
      id: "interpretacao-q3",
      prompt: "Um texto afirma: “Quando a equipe passou a registrar também as tentativas frustradas, o total de ocorrências notificadas aumentou.” Qual inferência é metodologicamente mais segura?",
      options: [
        "O fenômeno real necessariamente se agravou no mesmo período.",
        "O aumento das notificações pode decorrer da ampliação do registro, sem demonstrar, por si só, aumento do fenômeno real.",
        "A equipe passou a produzir ocorrências que antes não existiam.",
        "O registro anterior era fraudulento, pois apresentava números menores."
      ],
      answer: 1,
      explanation: "O enunciado descreve uma mudança no critério de registro. A elevação do número notificado pode refletir maior cobertura de observação, não necessariamente mudança na incidência real. As demais opções acrescentam causalidade ou julgamento que o texto não sustenta."
    }
  ],
  sections: [
    { title: "1. Compreensão e interpretação", content: `**Compreender** é identificar informações expressas no texto. **Interpretar** é construir conclusões justificadas pelas informações, pela organização e pelo contexto.

Exemplo: “A prova começará às 13 horas.” A informação explícita é o horário de início. Se o texto disser “levou o guarda-chuva porque o céu escureceu”, podemos inferir que a pessoa considera provável chover. Não podemos afirmar que choveu, pois isso não foi informado.

A regra central: toda interpretação precisa de apoio no texto. Conhecimentos externos ajudam a entender, mas não autorizam inventar fatos.

Comandos comuns:
- **De acordo com o texto:** fidelidade ao conteúdo apresentado.
- **Infere-se / depreende-se:** conclusão sustentada por pistas.
- **Está explícito:** informação literalmente registrada.
- **Intenção do autor:** propósito comunicativo, gênero e escolhas linguísticas.` },
    { title: "2. Assunto, tema, ideia central e tese", content: `Esses conceitos se relacionam, mas não são iguais.

- **Assunto:** campo geral. Ex.: segurança pública.
- **Tema:** recorte específico. Ex.: formação continuada dos profissionais de segurança.
- **Ideia central:** núcleo da mensagem, resumido em uma frase.
- **Tese:** posicionamento defendido pelo autor.
- **Argumentos:** razões, dados e exemplos usados para sustentar a tese.

Exemplo: “Investir na formação continuada melhora o atendimento. A atualização permite conhecer novas técnicas e mudanças legais. Por isso, a capacitação deve ser permanente.”

Assunto: formação profissional. Tema: formação continuada e qualidade do atendimento. Ideia central: capacitação permanente melhora o serviço. Tese: ela deve ser parte permanente do serviço. Argumentos: atualização técnica e conhecimento das mudanças legais.

Para encontrar a ideia central, pergunte: “O que o autor quer que eu entenda ao terminar a leitura?”. Não confunda um exemplo isolado com a mensagem do texto inteiro.` },
    { title: "3. Explícito, implícito e inferência", content: `A informação explícita está declarada. A implícita depende de uma operação de leitura. **Inferir não é adivinhar:** é combinar pistas com uma conclusão lógica, sem ultrapassar o que elas permitem.

Exemplo: “Marina consultou o relógio três vezes e acelerou o passo ao perceber que o portão estava fechando.”
- Explícito: olhou o relógio, o portão fechava e ela acelerou.
- Inferência possível: provavelmente não queria perder o acesso.
- Extrapolação: afirmar que estava atrasada para uma prova. O texto não diz isso.

**Pressuposto:** informação tratada como previamente válida por uma expressão. “João voltou a estudar” pressupõe que estudava antes.

**Subentendido:** conteúdo sugerido pela situação ou escolha de palavras, sem afirmação direta.

Pegadinha: alternativas que transformam “pode”, “talvez” ou “provavelmente” em certeza absoluta, ou acrescentam motivos e consequências não mencionados.` },
    { title: "4. Fato, opinião e ponto de vista", content: `**Fato** é informação verificável. **Opinião** expressa avaliação ou julgamento.

“A reunião começou às 9h” é verificável. “A reunião foi produtiva” é avaliação. Uma frase pode misturar os dois: “A equipe reduziu o tempo em 20%, um resultado excelente.” A redução é dado; “excelente” é opinião.

O ponto de vista aparece em adjetivos avaliativos, advérbios, verbos de julgamento, seleção de informações e modo de apresentar os fatos. Identificar o ponto de vista não significa concordar com ele.` },
    { title: "5. Finalidade, intenção e público-alvo", content: `Pergunte: quem produz a mensagem? Para quem? Em qual contexto? O que pretende fazer: informar, explicar, narrar, orientar, convencer, criticar ou entreter?

A finalidade não depende apenas do assunto. Um texto sobre saúde pode informar uma campanha, ensinar um procedimento, narrar uma experiência ou defender uma política.

Pistas: dados e definições sugerem informação; instruções orientam; tese e argumentos defendem uma posição; humor e ironia podem criticar; sequência de acontecimentos caracteriza narração.

O público-alvo influencia vocabulário, formalidade e exemplos. Não conclua que o texto é para especialistas por causa de uma palavra técnica isolada.` },
    { title: "6. Tipos e gêneros textuais", content: `**Tipo textual** é a organização predominante:
- Narração: acontecimentos, personagens, tempo e espaço.
- Descrição: características de seres, objetos e ambientes.
- Exposição: explicação e apresentação de informações.
- Argumentação: defesa de um ponto de vista.
- Injunção: instruções, orientações ou ordens.

**Gênero textual** é a forma concreta de comunicação: notícia, reportagem, crônica, artigo de opinião, editorial, carta, anúncio, manual, receita, regulamento, conto etc.

Um gênero pode combinar tipos diferentes. Uma reportagem pode narrar um fato, descrever um local e explicar suas causas. Identifique a organização predominante e a finalidade global.` },
    { title: "7. Coesão, coerência e conectivos", content: `**Coesão** é a ligação linguística entre partes do texto, feita por pronomes, sinônimos, elipse e conectivos. **Coerência** é a construção de sentido global.

Conectivos:
- Adição: e, além disso, também.
- Oposição/concessão: mas, porém, contudo, embora.
- Causa: porque, visto que, já que.
- Conclusão/consequência: portanto, por isso, assim.
- Condição: se, caso, desde que.
- Finalidade: para que, a fim de que.
- Comparação: como, tal qual.

“O candidato estudou, porém não revisou.” **Porém** indica oposição ou quebra de expectativa. Substituí-lo por “portanto” mudaria a relação lógica.

Pronomes retomam termos anteriores ou apontam para elementos do contexto. Em questões, volte às frases vizinhas para identificar o referente correto.` },
    { title: "8. Denotação, conotação, ironia e ambiguidade", content: `Na **denotação**, a palavra é usada em sentido literal: “A temperatura caiu”. Na **conotação**, assume sentido figurado: “A notícia caiu como uma bomba”.

A **ironia** sugere sentido diferente ou contrário ao literal, normalmente com intenção crítica ou humorística. “Que pontualidade!”, dito a alguém muito atrasado, pode ser irônico.

A **ambiguidade** permite mais de uma interpretação: “Vi o policial com o binóculo.” Quem estava com o binóculo? O contexto pode resolver a dúvida.` },
    { title: "9. Método para resolver questões", content: `1. Leia o comando e identifique o que ele pede.
2. Faça uma leitura global.
3. Volte ao trecho relacionado e leia as frases vizinhas.
4. Formule uma resposta antes de olhar as alternativas.
5. Elimine opções que contradizem, exageram, generalizam ou acrescentam informações.
6. Escolha a alternativa mais bem sustentada pelo texto.

Armadilhas frequentes: trocar possibilidade por certeza; confundir opinião de personagem com a do autor; escolher algo verdadeiro no mundo real, mas não dito no texto; confundir tema com tese; ignorar conectivos; tomar um exemplo como ideia central.` },
    { title: "10. Exercícios comentados", content: `Leia: “Uma cidade pode ampliar o número de câmeras, mas tecnologia, sozinha, não resolve todos os desafios da segurança. Os equipamentos auxiliam as equipes; sua eficácia depende de planejamento, profissionais capacitados e respeito às garantias legais.”

**1. Ideia central:**
A) Câmeras são inúteis. B) Tecnologia ajuda, mas precisa de planejamento, capacitação e respeito à lei. C) Equipamentos eliminam a necessidade de profissionais. D) Monitoramento substitui todas as políticas.
**Gabarito: B.** O texto reconhece a contribuição e aponta que ela não basta.

**2. “Mas” expressa:** A) causa. B) finalidade. C) oposição. D) conclusão.
**Gabarito: C.** “Mas” introduz ressalva/oposição.

**3. Infere-se que:** A) tecnologia é dispensável. B) equipamentos devem ser acompanhados de condições humanas e organizacionais. C) a cidade reduziu a criminalidade. D) profissionais dispensam limites legais.
**Gabarito: B.** É a única conclusão sustentada pelo trecho.

**4. “Tecnologia, sozinha, não resolve” significa:** A) não tem utilidade. B) é sempre suficiente. C) pode ajudar, mas não basta isoladamente. D) segurança depende só de equipamentos.
**Gabarito: C.** O texto não rejeita a tecnologia, apenas limita seu alcance.` },
    { title: "11. Resumo e domínio", content: `- Compreensão localiza o que está escrito; interpretação constrói conclusões apoiadas no texto.
- Inferência não é adivinhação.
- Assunto é amplo; tema é o recorte; ideia central resume; tese é o posicionamento.
- Fato é verificável; opinião contém avaliação.
- Tipo textual é organização; gênero é forma concreta de comunicação.
- Coesão liga partes; coerência organiza o sentido global.
- Conectivos alteram a relação lógica.
- Ironia e sentido figurado exigem contexto.
- Elimine alternativas que contradizem, exageram ou inventam informações.

**Meta:** explicar a ideia central em uma frase, apontar as pistas de uma inferência e justificar por que as alternativas incorretas não se sustentam.` }
  ]
};

export const PORTUGUESE_LESSONS: Record<string, PortugueseLesson> = {
  "pt-1": interpretation,
  "esa-por-1": interpretation,
};
