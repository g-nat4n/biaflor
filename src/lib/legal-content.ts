import { APP_NAME, EMAIL, STORE_CITY, STORE_STATE, WHATSAPP_URL } from "@/lib/constants";

const contactLine = `Em caso de dúvida, fale conosco pelo e-mail ${EMAIL} ou pelo WhatsApp da loja.`;

export const privacyPolicy = {
  title: "Política de Privacidade",
  description:
    "Como a Bia Flor coleta, usa e protege seus dados pessoais, em conformidade com a LGPD.",
  updatedAt: "16 de dezembro de 2026",
  sections: [
    {
      title: "1. Quem somos",
      paragraphs: [
        `A ${APP_NAME} Moda Íntima (“nós”) opera a loja online e os canais de atendimento associados, com sede em ${STORE_CITY}/${STORE_STATE}. Esta política explica quais dados tratamos quando você navega no site, cria conta, finaliza compras ou entra em contato conosco.`,
      ],
    },
    {
      title: "2. Dados que coletamos",
      paragraphs: [
        "Podemos tratar dados fornecidos por você ou gerados pelo uso da loja:",
      ],
      bullets: [
        "Identificação e contato: nome, e-mail, telefone/WhatsApp e CPF (quando necessário para pagamento ou emissão de documentos).",
        "Dados de entrega: endereço, CEP, cidade e estado.",
        "Dados de conta: login, preferências e histórico de pedidos.",
        "Dados de pagamento: processados pelo Mercado Pago; não armazenamos número completo do cartão no nosso servidor.",
        "Dados de navegação: páginas visitadas, dispositivo, IP e cookies essenciais ao funcionamento da loja.",
      ],
    },
    {
      title: "3. Para que usamos seus dados",
      bullets: [
        "Processar pedidos, pagamentos, frete e comunicação sobre a compra.",
        "Criar e gerenciar sua conta de cliente.",
        "Atender dúvidas, trocas, devoluções e suporte.",
        "Melhorar a experiência do site e prevenir fraudes.",
        "Cumprir obrigações legais e regulatórias.",
      ],
    },
    {
      title: "4. Base legal e compartilhamento",
      paragraphs: [
        "Tratamos dados com base na execução do contrato de compra, no consentimento (quando aplicável), no legítimo interesse (segurança e melhoria do serviço) e no cumprimento de obrigação legal.",
        "Podemos compartilhar dados com processadores de pagamento (Mercado Pago), serviços de hospedagem/banco de dados, transportadoras e autoridades quando exigido por lei. Não vendemos seus dados pessoais.",
      ],
    },
    {
      title: "5. Cookies",
      paragraphs: [
        "Usamos cookies e tecnologias semelhantes para manter sessão, carrinho, autenticação e preferências essenciais. Você pode bloquear cookies no navegador, mas algumas funções da loja podem deixar de funcionar.",
      ],
    },
    {
      title: "6. Seus direitos (LGPD)",
      paragraphs: [
        "Você pode solicitar confirmação de tratamento, acesso, correção, anonimização, portabilidade, eliminação de dados desnecessários e informações sobre compartilhamento, nos termos da Lei nº 13.709/2018.",
      ],
      bullets: [contactLine],
    },
    {
      title: "7. Segurança e retenção",
      paragraphs: [
        "Adotamos medidas técnicas e organizacionais razoáveis para proteger os dados. Mantemos informações pelo tempo necessário para cumprir o contrato, obrigações legais e eventuais defesas em disputas.",
      ],
    },
    {
      title: "8. Atualizações",
      paragraphs: [
        "Esta política pode ser atualizada para refletir mudanças na loja ou na legislação. A data de atualização aparece no topo da página.",
      ],
    },
  ],
};

export const termsOfUse = {
  title: "Termos de Uso",
  description:
    "Condições gerais para navegar, comprar e usar a loja online da Bia Flor.",
  updatedAt: "16 de dezembro de 2026",
  sections: [
    {
      title: "1. Aceitação",
      paragraphs: [
        `Ao acessar o site da ${APP_NAME} ou concluir uma compra, você declara ter lido e concordado com estes Termos de Uso, com a Política de Privacidade e com as regras de Trocas e Devoluções.`,
      ],
    },
    {
      title: "2. Cadastro e conta",
      paragraphs: [
        "Você é responsável por manter seus dados atualizados e por proteger login e senha. Informações falsas ou uso indevido da conta podem resultar em suspensão do acesso.",
      ],
    },
    {
      title: "3. Produtos e preços",
      paragraphs: [
        "As imagens são ilustrativas; cores e texturas podem variar conforme o dispositivo. Preços, estoque e promoções podem mudar sem aviso prévio. O valor final (produtos + frete) é confirmado no checkout antes do pagamento.",
      ],
    },
    {
      title: "4. Pedidos e pagamento",
      paragraphs: [
        "A compra só é confirmada após a aprovação do pagamento pelo meio escolhido (Pix, cartão ou boleto, quando disponível). Em caso de recusa, estorno ou cancelamento pelo antifraude, o pedido poderá ser cancelado automaticamente.",
      ],
    },
    {
      title: "5. Entrega",
      paragraphs: [
        "Prazos de entrega são estimativas e dependem da transportadora, CEP e disponibilidade. É responsabilidade do cliente informar endereço completo e correto. Tentativas de entrega sem sucesso podem gerar nova cobrança de frete.",
      ],
    },
    {
      title: "6. Propriedade intelectual",
      paragraphs: [
        "Marca, layout, textos, fotos e demais conteúdos do site pertencem à Bia Flor ou a seus licenciadores. É vedada a reprodução sem autorização.",
      ],
    },
    {
      title: "7. Conduta",
      bullets: [
        "Não utilizar o site para fins ilícitos ou abusivos.",
        "Não tentar acessar áreas restritas sem autorização.",
        "Não interferir no funcionamento técnico da loja.",
      ],
    },
    {
      title: "8. Limitação",
      paragraphs: [
        "Na máxima extensão permitida pela lei, a Bia Flor não se responsabiliza por indisponibilidades temporárias, falhas de terceiros (pagamento, hospedagem, transporte) ou danos indiretos decorrentes do uso do site, sem prejuízo dos direitos do consumidor.",
      ],
    },
    {
      title: "9. Contato",
      paragraphs: [contactLine, `WhatsApp: ${WHATSAPP_URL}`],
    },
  ],
};

export const exchangesPolicy = {
  title: "Trocas e Devoluções",
  description:
    "Como solicitar troca ou devolução com segurança e dentro do prazo legal.",
  updatedAt: "16 de dezembro de 2026",
  sections: [
    {
      title: "1. Direito de arrependimento",
      paragraphs: [
        "Para compras feitas pela internet, você pode desistir da compra em até 7 (sete) dias corridos após o recebimento, conforme o Código de Defesa do Consumidor. O produto deve estar sem uso, com etiquetas e na embalagem original.",
      ],
    },
    {
      title: "2. Troca por tamanho ou modelo",
      paragraphs: [
        "Aceitamos solicitação de troca por tamanho (quando houver estoque) em até 7 dias após o recebimento, desde que a peça esteja em perfeitas condições, sem sinais de uso, lavagem ou remoção de etiquetas.",
      ],
    },
    {
      title: "3. Produto com defeito",
      paragraphs: [
        "Se receber item com defeito de fabricação ou divergência do pedido, entre em contato imediatamente com fotos e número do pedido. Avaliaremos a melhor solução: troca, reparo ou reembolso, conforme o caso.",
      ],
    },
    {
      title: "4. Itens não elegíveis",
      bullets: [
        "Peças íntimas usadas, lavadas ou com higiene comprometida.",
        "Produtos sem etiqueta, danificados por mau uso ou fora do prazo.",
        "Itens em promoção final / liquidação, quando indicado no anúncio.",
      ],
    },
    {
      title: "5. Como solicitar",
      bullets: [
        `Envie mensagem para ${EMAIL} ou WhatsApp informando número do pedido, motivo e fotos (se aplicável).`,
        "Aguarde a orientação de logística e autorização de postagem/coleta.",
        "Após a conferência, processamos a troca ou o estorno no mesmo meio de pagamento, quando possível.",
      ],
    },
    {
      title: "6. Frete da devolução",
      paragraphs: [
        "No arrependimento, o frete de devolução pode ser de responsabilidade do cliente, salvo orientação diferente no atendimento. Em caso de erro nosso ou defeito, a Bia Flor arca com o retorno.",
      ],
    },
  ],
};

export const paymentMethodsInfo = {
  title: "Formas de Pagamento",
  description: "Meios disponíveis no checkout e informações sobre confirmação.",
  updatedAt: "16 de dezembro de 2026",
  sections: [
    {
      title: "1. Pix",
      paragraphs: [
        "Pagamento instantâneo. Após gerar o QR Code ou código copia-e-cola, o pedido é confirmado automaticamente quando o Mercado Pago registra a aprovação.",
      ],
    },
    {
      title: "2. Cartão de crédito",
      paragraphs: [
        "Processado com segurança pelo Mercado Pago (Checkout Transparente). Os dados do cartão são tokenizados e não ficam armazenados no servidor da Bia Flor. A aprovação depende do emissor e das regras antifraude.",
      ],
    },
    {
      title: "3. Boleto",
      paragraphs: [
        "Quando disponível, o boleto pode levar até 1 a 3 dias úteis para compensação. O pedido permanece pendente até a confirmação do pagamento.",
      ],
    },
    {
      title: "4. Segurança",
      paragraphs: [
        "Utilizamos ambiente com conexão segura e parceiro de pagamento certificado. Em caso de cobrança duplicada ou suspeita de fraude, fale conosco imediatamente.",
      ],
      bullets: [contactLine],
    },
  ],
};

export const sizeGuide = {
  title: "Guia de Tamanhos",
  description:
    "Referência rápida para escolher o tamanho ideal. Em dúvida, fale com a gente no WhatsApp.",
  updatedAt: "16 de dezembro de 2026",
  sections: [
    {
      title: "1. Como medir",
      bullets: [
        "Busto: contorne a parte mais cheia do peito, sem apertar.",
        "Cintura: meça a menor circunferência do tronco.",
        "Quadril: contorne a parte mais larga abaixo da cintura.",
      ],
    },
    {
      title: "2. Tabela de referência (lingerie)",
      paragraphs: [
        "Valores aproximados em centímetros. Modelagens podem variar por peça — confira sempre a descrição do produto.",
      ],
      bullets: [
        "P — Busto 82–88 · Cintura 62–68 · Quadril 88–94",
        "M — Busto 88–94 · Cintura 68–74 · Quadril 94–100",
        "G — Busto 94–100 · Cintura 74–80 · Quadril 100–106",
        "GG — Busto 100–108 · Cintura 80–88 · Quadril 106–114",
      ],
    },
    {
      title: "3. Dicas",
      bullets: [
        "Entre dois tamanhos, prefira o maior para mais conforto.",
        "Tecidos com elastano vestem mais justos no primeiro uso.",
        "Para conjuntos, priorize o ajuste do sutiã/top pelo busto.",
      ],
    },
    {
      title: "4. Ainda com dúvida?",
      paragraphs: [
        `Envie suas medidas no WhatsApp e ajudamos a indicar o tamanho. ${contactLine}`,
      ],
    },
  ],
};
