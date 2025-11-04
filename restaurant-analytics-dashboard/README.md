# 🏪 Restaurant Analytics Dashboard

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)

Sistema completo de analytics para restaurantes, desenvolvido para solucionar o problema da Maria - uma empreendedora que precisa de insights de vendas sem conhecimento técnico.

## 🎯 Sobre o Projeto

Este dashboard foi criado para resolver um problema real: **permitir que donos de restaurante façam análises complexas de dados sem conhecimento técnico**. 

### 💡 Problema Resolvido
- ✅ Interface intuitiva com filtros por checkbox
- ✅ Visualizações claras de vendas, produtos e clientes  
- ✅ Dados reais de 6 meses (1.093.103 registros de vendas)
- ✅ 100 lojas, 498 produtos, 20.000 clientes
- ✅ Deploy automatizado com Docker

## 🚀 Instalação e Execução

### Pré-requisitos
- Docker e Docker Compose instalados
- Porta 3000 e 5432 disponíveis

### 🎬 Execução com Um Comando

```bash
# Clone o repositório
git clone <seu-repositorio>
cd restaurant-analytics-dashboard

# Execute o projeto completo
docker-compose up -d
```

**É só isso!** O sistema irá:
1. ✅ Criar banco PostgreSQL automaticamente
2. ✅ Executar schema e popular com dados reais
3. ✅ Buildar e subir aplicação Next.js
4. ✅ Exibir links de acesso

### 📱 Acesso à Aplicação

Após alguns minutos, acesse:

- **🏠 Dashboard Principal**: http://localhost:3000
- **📊 Analytics Flexível**: http://localhost:3000/analytics

## 🏗️ Arquitetura

### 🛠️ Stack Tecnológica

**Frontend:**
- **Next.js 15** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização utilitária
- **Recharts** - Visualizações de dados
- **Lucide React** - Ícones modernos

**Backend & Database:**
- **Prisma ORM** - Type-safe database access
- **PostgreSQL 15** - Banco de dados relacional
- **API Routes** - Endpoints RESTful integrados

**DevOps:**
- **Docker** - Containerização
- **Multi-stage builds** - Otimização de imagem
- **Health checks** - Monitoramento automático

### 📊 Funcionalidades

#### 🏠 Dashboard Principal
- **KPIs Essenciais**: Vendas, pedidos, ticket médio, clientes únicos
- **Gráficos Inteligentes**: 
  - Vendas por horário (apenas horas com movimento)
  - Produtos mais vendidos (top 10)
  - Tendências de crescimento
- **Dados em Tempo Real**: Atualização automática via API

#### 📈 Analytics Flexível
- **Filtros Intuitivos**: 100 lojas reais, 6 canais únicos, 498 produtos
- **Métricas Customizáveis**: Escolha o que analisar via checkbox
- **Visualizações Dinâmicas**: Gráficos que se adaptam aos filtros
- **Interface Não-Técnica**: Pensado para usuários sem conhecimento técnico

## 📁 Estrutura do Projeto

```
restaurant-analytics-dashboard/
├── 🐳 docker-compose.yml          # Orquestração completa
├── 🐳 Dockerfile                  # Build otimizado Next.js
├── 📦 package.json                # Dependências e scripts
├── ⚙️ next.config.ts              # Configuração produção
├── 🗃️ prisma/
│   └── schema.prisma              # Schema do banco
├── 📁 src/
│   ├── app/
│   │   ├── page.tsx               # Dashboard principal
│   │   ├── analytics/page.tsx     # Analytics flexível
│   │   └── api/                   # APIs backend
│   ├── components/
│   │   └── Sidebar.tsx            # Navegação
│   └── lib/
│       └── prisma.ts              # Cliente Prisma
└── 🔧 scripts/
    ├── init-db.sh                 # Inicialização banco
    └── wait-for-db.sh             # Health check
```

## 🧩 APIs Disponíveis

### Dashboard API
```
GET /api/dashboard?period=today|week|month|quarter
```
**Retorna**: KPIs, gráficos de vendas por hora, produtos mais vendidos

### Analytics API  
```
POST /api/analytics
Body: { stores, channels, products, metrics, period }
```
**Retorna**: Dados filtrados para visualizações customizadas

### Filter Options API
```
GET /api/filter-options
```
**Retorna**: Listas de lojas, canais e produtos disponíveis

## 🔧 Comandos Úteis

```bash
# Parar containers
docker-compose down

# Ver logs em tempo real
docker-compose logs -f

# Reconstruir imagens
docker-compose up --build

# Limpar volumes (reset completo)
docker-compose down -v
```

## 📈 Performance

- **Build Time**: ~2-3 minutos (primeira vez)
- **Start Time**: ~30 segundos (após build)
- **Database**: 1.093.103 registros indexados
- **Memory Usage**: ~200MB (aplicação)
- **Image Size**: ~150MB (produção)

## 🔒 Segurança

- ✅ Headers de segurança configurados
- ✅ Usuário não-root nos containers
- ✅ Imagens Alpine (surface reduzida)
- ✅ Multi-stage builds (sem deps de desenvolvimento)
- ✅ Variáveis de ambiente segregadas

## 📝 Dados de Exemplo

O sistema vem pré-configurado com:
- **📅 6 meses** de dados históricos
- **🏪 100 lojas** com nomes realistas
- **👥 20.000 clientes** únicos
- **🛍️ 498 produtos** categorizados
- **📊 6 canais** de venda únicos
- **💰 1.093.103 transações** completas

## 🤝 Contribuição

Este projeto foi desenvolvido para resolver o problema específico da Maria, mas pode ser adaptado para outras necessidades de analytics. 

### Para desenvolvedores:
```bash
# Ambiente de desenvolvimento
npm install
npm run dev

# Database setup
npm run db:generate
npm run db:push
```

## 📞 Suporte

Para questões técnicas ou melhorias:
1. Abra uma issue descrevendo o problema
2. Inclua logs relevantes (`docker-compose logs`)
3. Descreva o comportamento esperado vs atual

## 📄 Licença

Este projeto é privado e proprietário. Todos os direitos reservados.

---

**🎉 Desenvolvido com foco na experiência do usuário final - especialmente para empreendedores como a Maria que precisam de insights sem complexidade técnica.**
