# 🏛️ Jusbrasil Scraper

Sistema completo de scraping local do Jusbrasil com interface web para buscas jurídicas e visualização de resultados.

## 🚀 Características

- **Backend**: Node.js + Express + Puppeteer
- **Frontend**: React + TailwindCSS (Dark Mode)
- **Banco**: SQLite com busca full-text
- **Scraping**: Jurisprudência, Diários Oficiais, Legislação
- **Interface**: Busca, visualização, exportação (JSON/CSV)

## 📦 Instalação

### Pré-requisitos
- Node.js 16+ 
- npm ou yarn

### Setup Rápido

```bash
# 1. Clone/baixe o projeto
cd scraping-jusbrasil

# 2. Instale dependências do backend
npm install

# 3. Instale dependências do frontend
cd frontend
npm install
cd ..

# 4. Configure o ambiente (opcional)
cp .env.example .env
# Edite o .env conforme necessário

# 5. Inicie o sistema
npm start
```

### Setup Completo

```bash
# Instalar tudo de uma vez
npm run setup

# Construir frontend para produção
cd frontend && npm run build && cd ..

# Iniciar servidor
npm start
```

## 🎯 Como Usar

### 1. Iniciar o Sistema
```bash
npm start
```
Acesse: http://localhost:3001

### 2. Executar Scraping
- Vá para a aba "🕷️ Scraping"
- Digite um termo jurídico (ex: "responsabilidade civil médica")
- Clique em "🚀 Iniciar Scraping"
- Aguarde a coleta (pode levar alguns minutos)

### 3. Buscar Documentos
- Vá para a aba "🔍 Buscar"
- Digite termos de busca
- Escolha a categoria (opcional)
- Visualize, expanda e exporte resultados

### 4. Ver Estatísticas
- Aba "📊 Estatísticas" mostra:
  - Total de documentos
  - Distribuição por categoria
  - Atividade recente

## 🔧 Configuração

### Arquivo `.env`
```env
PORT=3001
DB_PATH=./database/jusbrasil.db

# Scraper
MAX_PAGES=5
DELAY_BETWEEN_REQUESTS=2000
CONCURRENT_REQUESTS=2
DEFAULT_SEARCH_TERMS=responsabilidade civil,direito penal,direito trabalhista

# OpenAI (opcional)
OPENAI_API_KEY=your_key_here
```

### Personalização
- **Delays**: Ajuste `DELAY_BETWEEN_REQUESTS` para evitar bloqueios
- **Páginas**: Configure `MAX_PAGES` por categoria
- **Termos**: Defina `DEFAULT_SEARCH_TERMS` para scraping automático

## 📊 API Endpoints

### Busca
```
GET /api/search?q=termo&type=categoria&limit=50&offset=0
```

### Scraping
```
POST /api/scrape
{
  "searchTerm": "direito trabalhista"
}
```

### Exportação
```
GET /api/export?format=json&q=termo&type=categoria
GET /api/export?format=csv&q=termo&type=categoria
```

### Estatísticas
```
GET /api/stats
```

## 🗂️ Estrutura do Projeto

```
scraping-jusbrasil/
├── 📁 database/          # SQLite + configuração
├── 📁 scraper/           # Lógica de scraping
├── 📁 routes/            # API endpoints
├── 📁 frontend/          # Interface React
│   ├── 📁 src/
│   │   ├── 📁 components/
│   │   ├── App.js
│   │   └── index.css
│   └── package.json
├── server.js             # Servidor principal
├── package.json
├── .env                  # Configurações
└── README.md
```

## 🕷️ Como Funciona o Scraping

### Processo
1. **Inicialização**: Puppeteer abre navegador headless
2. **Busca**: Acessa URLs do Jusbrasil com termos específicos
3. **Extração**: Coleta título, conteúdo, fonte, data, URL
4. **Armazenamento**: Salva no SQLite com índices full-text
5. **Proteção**: User-agents rotativos + delays configuráveis

### Categorias Coletadas
- **⚖️ Jurisprudência**: Decisões de tribunais
- **📰 Diários**: Trechos de diários oficiais  
- **📜 Legislação**: Leis e normas comentadas

## 🎨 Interface

### Características
- **Dark Mode**: Interface escura profissional
- **Responsiva**: Funciona em desktop e mobile
- **Produtiva**: Foco em eficiência (estilo HackerNews)
- **Exportação**: JSON e CSV com um clique
- **Busca**: Full-text search no SQLite

### Funcionalidades
- ✅ Busca por termo e categoria
- ✅ Visualização expandível de conteúdo
- ✅ Cópia para área de transferência
- ✅ Links para conteúdo original
- ✅ Paginação de resultados
- ✅ Exportação de dados
- ✅ Estatísticas em tempo real

## ⚠️ Considerações Legais

- **Uso**: Apenas para pesquisa e desenvolvimento local
- **Dados**: Conteúdo público do Jusbrasil
- **Responsabilidade**: Respeite os termos de uso do site
- **Comercial**: Não use para fins comerciais diretos

## 🔧 Troubleshooting

### Problemas Comuns

**Erro de instalação do Puppeteer:**
```bash
npm install puppeteer --unsafe-perm=true
```

**Banco não inicializa:**
```bash
# Remova e recrie
rm database/jusbrasil.db
npm start
```

**Frontend não carrega:**
```bash
cd frontend
npm run build
cd ..
npm start
```

**Scraping falha:**
- Verifique conexão com internet
- Aumente delays no `.env`
- Teste com termos mais simples

## 🚀 Próximos Passos

### Melhorias Planejadas
- [ ] Análise automática com IA
- [ ] Extração de artigos mencionados
- [ ] Detecção de palavras-chave jurídicas
- [ ] Sistema de tags automáticas
- [ ] Backup/restore do banco
- [ ] Proxy rotativo
- [ ] Agendamento de scraping

### Contribuições
Pull requests são bem-vindos! Áreas de interesse:
- Melhorias no scraping
- Novas funcionalidades da interface
- Otimizações de performance
- Documentação

## 📄 Licença

MIT License - Use livremente para projetos pessoais e educacionais.

---

**Desenvolvido para pesquisa jurídica e desenvolvimento de IA com base prática nacional.**

🔗 **Links Úteis:**
- [Jusbrasil](https://www.jusbrasil.com.br)
- [Puppeteer Docs](https://pptr.dev/)
- [React Docs](https://react.dev/)
- [TailwindCSS](https://tailwindcss.com/)