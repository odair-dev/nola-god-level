# 🏆 God Level Coder Challenge

## O Problema

Donos de restaurantes gerenciam operações complexas através de múltiplos canais (presencial, iFood, Rappi, app próprio). Eles têm dados de **vendas, produtos, clientes e operações**, mas não conseguem extrair insights personalizados para tomar decisões de negócio.

Ferramentas como Power BI são genéricas demais. Dashboards fixos não respondem perguntas específicas. **Como empoderar donos de restaurantes a explorarem seus próprios dados?**

## Seu Desafio

Construa uma solução que permita donos de restaurantes **criarem suas próprias análises** sobre seus dados operacionais. Pense: "Power BI para restaurantes" ou "Metabase específico para food service".

### O que esperamos

Uma plataforma onde um dono de restaurante possa:
- Visualizar métricas relevantes (faturamento, produtos mais vendidos, horários de pico)
- Criar dashboards personalizados sem escrever código
- Comparar períodos e identificar tendências
- Extrair valor de dados complexos de forma intuitiva

### O que você recebe

- Script para geração de **500.000 vendas** de 6 meses (50 lojas, múltiplos canais)
- Schema PostgreSQL com dados realistas de operação
- Liberdade total de tecnologias e arquitetura
- Liberdade total no uso de AI e ferramentas de geração de código

### O que você entrega

1. Uma solução funcionando (deployed ou local) - com frontend e backend adequados ao banco fornecido
2. Documentação de decisões arquiteturais
3. Demo em vídeo (5-10 min) explicando sua abordagem - mostrando a solução funcional e deployada / rodando na sua máquina, apresentando-a no nível de detalhes que julgar relevante
4. Código bem escrito e testável

## � Como Executar a Solução

### Pré-requisitos
- Docker e Docker Compose instalados
- Porta 3000 e 5432 disponíveis

### Execução Completa (3 comandos)

```bash
# 1. Iniciar PostgreSQL
docker-compose up -d postgres

# 2. Popular banco com dados (549k vendas de 6 meses)
# ⚠️ AGUARDE: Este processo pode levar 5-15 minutos
docker-compose run --rm data-generator

# 3. Iniciar aplicação frontend
docker-compose up -d frontend
```

### Verificação do Sistema

```bash
# Verificar se containers estão rodando
docker-compose ps

# Verificar dados no banco
docker-compose exec postgres psql -U challenge challenge_db -c 'SELECT COUNT(*) FROM sales;'

### Acesso
- 📊 **Dashboard**: http://localhost:3000
- 📈 **Analytics**: http://localhost:3000/analytics

### Setup Detalhado
👉 **Ver [SETUP.md](./SETUP.md)** para instruções completas, troubleshooting e comandos úteis.

## 📚 Documentação

| Documento | Descrição |
|-----------|-----------|
| [SETUP.md](./SETUP.md) | **Instruções completas de execução e troubleshooting** |
| [PROBLEMA.md](./PROBLEMA.md) | Contexto detalhado, persona Maria, dores do usuário |
| [DADOS.md](./DADOS.md) | Schema completo, padrões, volume de dados |
| [AVALIACAO.md](./AVALIACAO.md) | Como avaliaremos sua solução |
| [FAQ.md](./FAQ.md) | Perguntas frequentes |
| [QUICKSTART.md](./QUICKSTART.md) | Tutorial rápido para começar o desafio |
```

### Sistema Populado
- ✅ **549,308 vendas** de 6 meses
- ✅ **50 lojas** distribuídas 
- ✅ **498 produtos** variados
- ✅ **10,000 clientes** únicos
- ✅ **Múltiplos canais** (presencial, delivery, takeout)
- ✅ **Dados realistas** com padrões de horário e sazonalidade

### Troubleshooting

```bash
# Limpar e reiniciar tudo
docker-compose down -v
# Depois execute os 3 comandos novamente

# Ver logs do frontend
docker logs restaurant_frontend

# Ver logs do banco
docker logs restaurant_postgres
```

## �📚 Documentação

| Documento | Descrição |
|-----------|-----------|
| [PROBLEMA.md](./PROBLEMA.md) | Contexto detalhado, persona Maria, dores do usuário |
| [DADOS.md](./DADOS.md) | Schema completo, padrões, volume de dados |
| [AVALIACAO.md](./AVALIACAO.md) | Como avaliaremos sua solução |
| [FAQ.md](./FAQ.md) | Perguntas frequentes |
| [QUICKSTART.md](./QUICKSTART.md) | Tutorial rápido para começar o desafio |

## Avaliação

**Não** estamos avaliando se você seguiu instruções específicas.  
**Sim** estamos avaliando:
- Pensamento arquitetural e decisões técnicas
- Qualidade da solução para o problema do usuário
- Performance e escala
- UX e usabilidade
- Metodologia de trabalho e entrega


## Prazo

Até 03/11/2025 às 23:59.

## Submissão

Mande um email para gsilvestre@arcca.io

Com:
- Link do repositório (público ou nos dê acesso)
- Link do vídeo demo (5-10 min)
- Link do deploy (opcional mas valorizado)
- Documento de decisões arquiteturais

## Suporte
- 💬 **Discord**: https://discord.gg/z8pVH26j
- 📧 **Email**: gsilvestre@arcca.io
- 📧 **Telefone**: (11) 93016 - 3509

---

**Não queremos que você adivinhe o que queremos. Queremos ver como VOCÊ resolveria este problema.**

_Nola • 2025_
