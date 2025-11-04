# 🛠️ Setup e Execução Completa

## Visão Geral

Este projeto é uma solução completa de analytics para restaurantes que funciona através de Docker Compose. Com apenas 3 comandos você terá:

- ✅ PostgreSQL configurado na porta 5432
- ✅ Banco populado com 549k vendas de 6 meses
- ✅ Dashboard web rodando na porta 3000
- ✅ Sistema completo funcionando

## Pré-requisitos

```bash
# Verificar se Docker está instalado
docker --version
docker-compose --version

# Verificar portas disponíveis
netstat -an | grep :3000
netstat -an | grep :5432
```

## Execução Passo a Passo

### 1. PostgreSQL + Schema

```bash
docker-compose up -d postgres
```

**O que acontece:**
- Cria container PostgreSQL 15
- Configura banco `challenge_db`
- Executa schema de 19 tabelas
- Healthcheck para garantir que está pronto

### 2. População de Dados

```bash
docker-compose run --rm data-generator
```

**O que acontece:**
- Verifica se banco está vazio
- Instala dependências Python (psycopg2, faker)
- Gera dados realistas:
  - 50 lojas com endereços reais
  - 498 produtos de diferentes categorias
  - 10,000 clientes únicos
  - 549,308 vendas de 6 meses
  - Padrões realistas de horários e sazonalidade
- **Tempo:** 5-15 minutos com feedback visual

### 3. Frontend Dashboard

```bash
docker-compose up -d frontend
```

**O que acontece:**
- Builds aplicação Next.js
- Conecta ao banco PostgreSQL
- Sincroniza schema Prisma
- Inicia servidor na porta 3000

## Verificação

### Status dos Containers
```bash
docker-compose ps
```

**Esperado:**
```
NAME                  STATUS
restaurant_postgres   Up (healthy)
restaurant_frontend   Up (healthy)
```

### Dados no Banco
```bash
docker-compose exec postgres psql -U challenge challenge_db -c "
SELECT 
  'Vendas' as tabela, COUNT(*) as registros FROM sales
UNION ALL SELECT 
  'Produtos', COUNT(*) FROM products
UNION ALL SELECT 
  'Clientes', COUNT(*) FROM customers
UNION ALL SELECT 
  'Lojas', COUNT(*) FROM stores;
"
```

**Esperado:**
```
  tabela  | registros 
----------+-----------
 Vendas   |    549308
 Produtos |       498
 Clientes |     10000
 Lojas    |        50
```

## Acesso ao Sistema

### Dashboard Principal
```
http://localhost:3000
```
- Métricas gerais de vendas
- Gráficos de faturamento
- Rankings de produtos
- Análise por loja

### Analytics Flexível
```
http://localhost:3000/analytics
```
- Filtros personalizados
- Comparação de períodos
- Análise por canal
- Métricas detalhadas

## Estrutura dos Dados

### Principais Tabelas
- **sales**: Vendas com timestamps, valores, status
- **product_sales**: Itens de cada venda
- **customers**: Clientes com dados demográficos
- **stores**: Lojas com localização e tipo
- **delivery_sales**: Dados de delivery
- **payments**: Métodos de pagamento

### Padrões Realistas
- **Horários de pico**: 11h-15h (35%) e 19h-23h (40%)
- **Fins de semana**: 30-50% mais movimento
- **Sazonalidade**: Variação mensal natural
- **Taxa de sucesso**: 95% vendas completadas

## Troubleshooting

### Problema: Porta em uso
```bash
# Verificar o que está usando a porta
sudo lsof -i :3000
sudo lsof -i :5432

# Parar processos ou mudar porta no docker-compose.yml
```

### Problema: Container não inicia
```bash
# Ver logs detalhados
docker logs restaurant_postgres
docker logs restaurant_frontend

# Limpar tudo e reiniciar
docker-compose down -v
docker system prune -f
```

### Problema: Banco não popula
```bash
# Verificar logs do data-generator
docker-compose run --rm data-generator

# Se necessário, popular manualmente
docker-compose exec postgres psql -U challenge challenge_db
```

### Problema: Frontend não conecta
```bash
# Verificar se banco está acessível
docker-compose exec frontend sh -c "npm run test:db"

# Verificar variáveis de ambiente
docker-compose exec frontend env | grep DATABASE_URL
```

## Limpeza Completa

```bash
# Parar todos os containers
docker-compose down

# Remover volumes (deleta dados)
docker-compose down -v

# Limpar imagens não usadas
docker system prune -f
```

## Comandos Úteis

```bash
# Acompanhar logs em tempo real
docker-compose logs -f

# Entrar no container PostgreSQL
docker-compose exec postgres bash

# Executar SQL direto no banco
docker-compose exec postgres psql -U challenge challenge_db

# Rebuildar frontend
docker-compose build frontend --no-cache

# Ver uso de recursos
docker stats
```

## Arquivos Importantes

- **docker-compose.yml**: Configuração dos serviços
- **database-schema.sql**: Schema PostgreSQL
- **generate_data.py**: Script de população
- **Dockerfile**: Build do frontend Next.js
- **.env**: Variáveis de ambiente

## Next Steps

Após o setup:

1. 🔍 **Explore os dados** via pgAdmin ou SQL direto
2. 📊 **Teste o dashboard** em http://localhost:3000
3. 🎯 **Use os filtros** para análises específicas
4. 📈 **Compare períodos** para identificar tendências
5. 🏪 **Analise por loja** para otimizar operações

---

**Sistema pronto para demonstração e uso! 🚀**