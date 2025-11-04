import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface AnalyticsFilters {
  dateRange: string;
  stores: string[];
  channels: string[];
  products: string[];
  metrics: string[];
  period: string;
}

interface AnalyticsData {
  revenue: number;
  orders: number;
  avgTicket: number;
  customers: number;
  growth: {
    revenue: number;
    orders: number;
    avgTicket: number;
    customers: number;
  };
  chartData: any[];
  chartType: string;
}

export async function POST(request: NextRequest) {
  try {
    const filters: AnalyticsFilters = await request.json();
    
    // Calcular datas baseadas nos filtros
    const { startDate, endDate } = calculateDateRange(filters.dateRange);
    const { prevStartDate, prevEndDate } = calculatePreviousDateRange(startDate, endDate);
    
    // Construir condições WHERE baseadas nos filtros
    const whereConditions: any = {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
      saleStatusDesc: 'COMPLETED'
    };

    // Filtrar por lojas se especificado
    if (filters.stores.length > 0) {
      const storeIds = filters.stores.map(id => parseInt(id)).filter(id => !isNaN(id));
      if (storeIds.length > 0) {
        whereConditions.storeId = { in: storeIds };
      }
    }

    // Filtrar por canais se especificado
    if (filters.channels.length > 0) {
      // Buscar todos os IDs correspondentes aos nomes selecionados
      const channelIds = await prisma.channel.findMany({
        where: {
          name: { in: filters.channels }
        },
        select: { id: true }
      });
      
      if (channelIds.length > 0) {
        whereConditions.channelId = { in: channelIds.map((channel: any) => channel.id) };
      }
    }

    // Buscar dados principais
    const [currentStats, previousStats] = await Promise.all([
      // Estatísticas atuais
      prisma.sale.aggregate({
        where: whereConditions,
        _sum: {
          totalAmount: true,
        },
        _count: {
          id: true,
        },
      }),

      // Estatísticas anteriores para crescimento
      prisma.sale.aggregate({
        where: {
          ...whereConditions,
          createdAt: {
            gte: prevStartDate,
            lte: prevEndDate,
          }
        },
        _sum: {
          totalAmount: true,
        },
        _count: {
          id: true,
        },
      })
    ]);

    // Calcular métricas
    const currentRevenue = Number(currentStats._sum.totalAmount) || 0;
    const currentOrders = currentStats._count.id || 0;
    const currentAvgTicket = currentOrders > 0 ? currentRevenue / currentOrders : 0;

    const previousRevenue = Number(previousStats._sum.totalAmount) || 0;
    const previousOrders = previousStats._count.id || 0;
    const previousAvgTicket = previousOrders > 0 ? previousRevenue / previousOrders : 0;

    // Calcular crescimentos
    const revenueGrowth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;
    const ordersGrowth = previousOrders > 0 ? ((currentOrders - previousOrders) / previousOrders) * 100 : 0;
    const avgTicketGrowth = previousAvgTicket > 0 ? ((currentAvgTicket - previousAvgTicket) / previousAvgTicket) * 100 : 0;

    // Contar clientes únicos
    const uniqueCustomers = await prisma.sale.findMany({
      where: {
        ...whereConditions,
        customerId: { not: null }
      },
      distinct: ['customerId'],
      select: { customerId: true }
    });

    const customerCount = uniqueCustomers.length;

    // Gerar dados do gráfico baseado no período
    let chartData: any[] = [];
    
    if (filters.period === 'hourly') {
      chartData = await generateHourlyChart(whereConditions);
    } else if (filters.period === 'daily') {
      chartData = await generateDailyChart(whereConditions, startDate, endDate);
    } else if (filters.period === 'weekly') {
      chartData = await generateWeeklyChart(whereConditions, startDate, endDate);
    } else if (filters.period === 'monthly') {
      chartData = await generateMonthlyChart(whereConditions);
    }

    // Se canais são filtrados, mostrar por canal
    if (filters.channels.length > 1) {
      chartData = await generateChannelChart(whereConditions);
    }

    const analyticsData: AnalyticsData = {
      revenue: currentRevenue,
      orders: currentOrders,
      avgTicket: currentAvgTicket,
      customers: customerCount,
      growth: {
        revenue: revenueGrowth,
        orders: ordersGrowth,
        avgTicket: avgTicketGrowth,
        customers: 0 // Para ser implementado
      },
      chartData,
      chartType: determineChartType(filters)
    };

    return NextResponse.json(analyticsData);
  } catch (error) {
    console.error('Analytics API Error:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

function calculateDateRange(dateRange: string) {
  const endDate = new Date();
  const startDate = new Date();
  
  switch (dateRange) {
    case '7days':
      startDate.setDate(endDate.getDate() - 7);
      break;
    case '30days':
      startDate.setDate(endDate.getDate() - 30);
      break;
    case '90days':
      startDate.setDate(endDate.getDate() - 90);
      break;
    default:
      startDate.setDate(endDate.getDate() - 7);
  }
  
  return { startDate, endDate };
}

function calculatePreviousDateRange(startDate: Date, endDate: Date) {
  const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const prevEndDate = new Date(startDate);
  const prevStartDate = new Date(startDate);
  prevStartDate.setDate(prevStartDate.getDate() - daysDiff);
  
  return { prevStartDate, prevEndDate };
}

async function generateHourlyChart(whereConditions: any) {
  const hourlyData = await prisma.$queryRaw`
    SELECT 
      EXTRACT(hour FROM created_at) as hour,
      COUNT(*)::int as orders,
      SUM(total_amount)::float as value,
      COUNT(DISTINCT customer_id)::int as customers
    FROM sales 
    WHERE created_at >= ${whereConditions.createdAt.gte} 
      AND created_at <= ${whereConditions.createdAt.lte}
      AND sale_status_desc = 'COMPLETED'
    GROUP BY EXTRACT(hour FROM created_at)
    ORDER BY hour
  `;

  return Array.from({ length: 24 }, (_, hour) => {
    const hourData = (hourlyData as any[]).find(h => h.hour === hour);
    return {
      name: `${hour.toString().padStart(2, '0')}:00`,
      value: hourData?.value || 0,
      orders: hourData?.orders || 0,
      customers: hourData?.customers || 0
    };
  });
}

async function generateDailyChart(whereConditions: any, startDate: Date, endDate: Date) {
  const dailyData = await prisma.$queryRaw`
    SELECT 
      DATE(created_at) as date,
      COUNT(*)::int as orders,
      SUM(total_amount)::float as value,
      COUNT(DISTINCT customer_id)::int as customers
    FROM sales 
    WHERE created_at >= ${startDate} 
      AND created_at <= ${endDate}
      AND sale_status_desc = 'COMPLETED'
    GROUP BY DATE(created_at)
    ORDER BY date
  `;

  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    
    const dayData = (dailyData as any[]).find((d: any) => d.date.toISOString().split('T')[0] === dateStr);
    
    return {
      name: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      value: dayData?.value || 0,
      orders: dayData?.orders || 0,
      customers: dayData?.customers || 0
    };
  });
}

async function generateWeeklyChart(whereConditions: any, startDate: Date, endDate: Date) {
  const weeklyData = await prisma.$queryRaw`
    SELECT 
      EXTRACT(week FROM created_at) as week,
      COUNT(*)::int as orders,
      SUM(total_amount)::float as value,
      COUNT(DISTINCT customer_id)::int as customers
    FROM sales 
    WHERE created_at >= ${startDate} 
      AND created_at <= ${endDate}
      AND sale_status_desc = 'COMPLETED'
    GROUP BY EXTRACT(week FROM created_at)
    ORDER BY week
  `;

  return (weeklyData as any[]).map((week, index) => ({
    name: `Semana ${index + 1}`,
    value: week.value || 0,
    orders: week.orders || 0,
    customers: week.customers || 0
  }));
}

async function generateMonthlyChart(whereConditions: any) {
  const monthlyData = await prisma.$queryRaw`
    SELECT 
      EXTRACT(month FROM created_at) as month,
      COUNT(*)::int as orders,
      SUM(total_amount)::float as value,
      COUNT(DISTINCT customer_id)::int as customers
    FROM sales 
    WHERE created_at >= ${whereConditions.createdAt.gte} 
      AND created_at <= ${whereConditions.createdAt.lte}
      AND sale_status_desc = 'COMPLETED'
    GROUP BY EXTRACT(month FROM created_at)
    ORDER BY month
  `;

  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  
  return (monthlyData as any[]).map((month: any) => ({
    name: months[month.month - 1] || `Mês ${month.month}`,
    value: month.value || 0,
    orders: month.orders || 0,
    customers: month.customers || 0
  }));
}

async function generateChannelChart(whereConditions: any) {
  const channelData = await prisma.$queryRaw`
    SELECT 
      c.name,
      COUNT(s.id)::int as orders,
      SUM(s.total_amount)::float as value,
      COUNT(DISTINCT s.customer_id)::int as customers
    FROM sales s
    JOIN channels c ON s.channel_id = c.id
    WHERE s.created_at >= ${whereConditions.createdAt.gte} 
      AND s.created_at <= ${whereConditions.createdAt.lte}
      AND s.sale_status_desc = 'COMPLETED'
    GROUP BY c.name
    ORDER BY value DESC
  `;

  return (channelData as any[]).map((channel: any) => ({
    name: channel.name,
    value: channel.value || 0,
    orders: channel.orders || 0,
    customers: channel.customers || 0
  }));
}

function determineChartType(filters: AnalyticsFilters): string {
  // Se múltiplas métricas selecionadas, usar combo
  if (filters.metrics.length > 1) {
    return 'combo';
  }
  
  // Se canais selecionados, usar pizza
  if (filters.channels.length > 1) {
    return 'pie';
  }
  
  // Se período horário, usar área
  if (filters.period === 'hourly') {
    return 'area';
  }
  
  // Padrão: barra
  return 'bar';
}