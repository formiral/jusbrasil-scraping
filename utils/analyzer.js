const axios = require('axios');

class JuridicalAnalyzer {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
  }

  // Extrair artigos mencionados (ex: "Art. 5º da CF")
  extractArticles(text) {
    const patterns = [
      /art\.?\s*(\d+)[º°]?\s*(?:da|do)?\s*(CF|Constituição|CLT|CC|CPC|CPP|Lei)/gi,
      /artigo\s*(\d+)[º°]?\s*(?:da|do)?\s*(CF|Constituição|CLT|CC|CPC|CPP|Lei)/gi,
      /§\s*(\d+)[º°]?\s*(?:do)?\s*art\.?\s*(\d+)/gi
    ];

    const articles = [];
    
    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        articles.push({
          full: match[0],
          article: match[1],
          law: match[2] || match[3],
          position: match.index
        });
      }
    });

    return [...new Set(articles.map(a => a.full))]; // Remove duplicatas
  }

  // Detectar palavras-chave jurídicas
  extractKeywords(text) {
    const juridicalTerms = [
      // Direito Civil
      'responsabilidade civil', 'danos morais', 'danos materiais', 'indenização',
      'contrato', 'obrigação', 'direito real', 'propriedade', 'posse',
      
      // Direito Penal
      'crime', 'contravenção', 'dolo', 'culpa', 'legítima defesa',
      'estado de necessidade', 'prescrição', 'decadência',
      
      // Direito Trabalhista
      'CLT', 'salário', 'FGTS', 'rescisão', 'justa causa', 'aviso prévio',
      'horas extras', 'adicional noturno', 'insalubridade', 'periculosidade',
      
      // Direito Constitucional
      'direitos fundamentais', 'devido processo legal', 'ampla defesa',
      'contraditório', 'isonomia', 'legalidade', 'moralidade',
      
      // Direito Processual
      'petição inicial', 'contestação', 'tréplica', 'sentença', 'acórdão',
      'recurso', 'apelação', 'agravo', 'embargos', 'execução'
    ];

    const foundTerms = [];
    const textLower = text.toLowerCase();
    
    juridicalTerms.forEach(term => {
      if (textLower.includes(term.toLowerCase())) {
        const regex = new RegExp(term, 'gi');
        const matches = text.match(regex);
        if (matches) {
          foundTerms.push({
            term,
            count: matches.length,
            category: this.categorizeKeyword(term)
          });
        }
      }
    });

    return foundTerms.sort((a, b) => b.count - a.count);
  }

  categorizeKeyword(term) {
    const categories = {
      'civil': ['responsabilidade civil', 'danos morais', 'danos materiais', 'indenização', 'contrato', 'obrigação'],
      'penal': ['crime', 'contravenção', 'dolo', 'culpa', 'legítima defesa'],
      'trabalhista': ['CLT', 'salário', 'FGTS', 'rescisão', 'justa causa'],
      'constitucional': ['direitos fundamentais', 'devido processo legal', 'ampla defesa'],
      'processual': ['petição inicial', 'contestação', 'sentença', 'acórdão', 'recurso']
    };

    for (const [category, terms] of Object.entries(categories)) {
      if (terms.some(t => t.toLowerCase() === term.toLowerCase())) {
        return category;
      }
    }
    return 'geral';
  }

  // Resumo automático usando OpenAI (opcional)
  async generateSummary(text, maxLength = 200) {
    if (!this.openaiApiKey || this.openaiApiKey === 'your_openai_key_here') {
      return this.generateSimpleSummary(text, maxLength);
    }

    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [{
          role: 'user',
          content: `Resuma este texto jurídico em português em no máximo ${maxLength} caracteres, focando nos pontos principais:\n\n${text.substring(0, 2000)}`
        }],
        max_tokens: Math.floor(maxLength / 3),
        temperature: 0.3
      }, {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('Erro na API OpenAI:', error.message);
      return this.generateSimpleSummary(text, maxLength);
    }
  }

  // Resumo simples sem IA externa
  generateSimpleSummary(text, maxLength = 200) {
    // Remove quebras de linha excessivas e espaços
    const cleanText = text.replace(/\s+/g, ' ').trim();
    
    if (cleanText.length <= maxLength) {
      return cleanText;
    }

    // Tenta cortar em uma frase completa
    const sentences = cleanText.split(/[.!?]+/);
    let summary = '';
    
    for (const sentence of sentences) {
      if ((summary + sentence).length <= maxLength - 3) {
        summary += sentence + '.';
      } else {
        break;
      }
    }

    if (summary.length === 0) {
      summary = cleanText.substring(0, maxLength - 3) + '...';
    }

    return summary;
  }

  // Análise completa de um documento
  async analyzeDocument(document) {
    const analysis = {
      id: document.id,
      title: document.title,
      type: document.type,
      articles: this.extractArticles(document.content),
      keywords: this.extractKeywords(document.content),
      summary: await this.generateSummary(document.content),
      wordCount: document.content.split(/\s+/).length,
      readingTime: Math.ceil(document.content.split(/\s+/).length / 200), // ~200 palavras/min
      analyzedAt: new Date().toISOString()
    };

    return analysis;
  }
}

module.exports = JuridicalAnalyzer;