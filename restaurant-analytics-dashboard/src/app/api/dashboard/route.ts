import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '7';
    
    // Calcular datas de forma mais simples e segura
    const endDate = new Date();
    const startDate = new Date(endDate);
    
    // Subtrair dias baseado no período
    let daysToSubtract = 7;
    switch (period) {
      case 'today':
        daysToSubtract = 0;
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case '7':
      case '7days':
        daysToSubtract = 7;
        break;
      case '30':
      case '30days':
        daysToSubtract = 30;
        break;
      case '90':
      case '90days':
        daysToSubtract = 90;
        break;
      default:
        daysToSubtract = parseInt(period) || 7;
    }
    
    if (period !== 'today') {
      startDate.setDate(startDate.getDate() - daysToSubtract);
    }

    // Buscar estatísticas básicas primeiro
    const currentStats = await prisma.sale.aggregate({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        saleStatusDesc: 'COMPLETED'
      },
      _sum: {
        totalAmount: true,
      },
      _count: {
        id: true,
      },
    });

    // Calcular métricas básicas
    const revenue = Number(currentStats._sum.totalAmount) || 0;
    const orders = currentStats._count.id || 0;
    const avgTicket = orders > 0 ? revenue / orders : 0;

    // Buscar dados básicos para gráficos
    const salesByHour = await prisma.$queryRaw`
      SELECT 
        EXTRACT(hour FROM created_at) as hour,
        COUNT(*)::int as orders,
        SUM(total_amount)::float as revenue
      FROM sales 
      WHERE created_at >= ${startDate} 
        AND created_at <= ${endDate}
        AND sale_status_desc = 'COMPLETED'
      GROUP BY EXTRACT(hour FROM created_at)
      ORDER BY hour
    `;

    const salesByChannel = await prisma.$queryRaw`
      SELECT 
        c.name,
        COUNT(s.id)::int as orders,
        SUM(s.total_amount)::float as revenue
      FROM sales s
      JOIN channels c ON s.channel_id = c.id
      WHERE s.created_at >= ${startDate} 
        AND s.created_at <= ${endDate}
        AND s.sale_status_desc = 'COMPLETED'
      GROUP BY c.name
      ORDER BY revenue DESC
      LIMIT 5
    `;

    const salesByStore = await prisma.$queryRaw`
      SELECT 
        st.name,
        COUNT(s.id)::int as orders,
        SUM(s.total_amount)::float as revenue
      FROM sales s
      JOIN stores st ON s.store_id = st.id
      WHERE s.created_at >= ${startDate} 
        AND s.created_at <= ${endDate}
        AND s.sale_status_desc = 'COMPLETED'
      GROUP BY st.name
      ORDER BY revenue DESC
      LIMIT 5
    `;

    const topProducts = await prisma.$queryRaw`
      SELECT 
        p.name,
        SUM(ps.quantity)::int as quantity,
        SUM(ps.total_price)::float as revenue
      FROM product_sales ps
      JOIN products p ON ps.product_id = p.id
      JOIN sales s ON ps.sale_id = s.id
      WHERE s.created_at >= ${startDate} 
        AND s.created_at <= ${endDate}
        AND s.sale_status_desc = 'COMPLETED'
      GROUP BY p.name
      ORDER BY revenue DESC
      LIMIT 5
    `;

    // Buscar vendas recentes
    const recentSales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        saleStatusDesc: 'COMPLETED'
      },
      include: {
        channel: { select: { name: true } },
        store: { select: { name: true } },
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });

    // Contar clientes únicos
    const uniqueCustomers = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        saleStatusDesc: 'COMPLETED',
        customerId: { not: null }
      },
      distinct: ['customerId'],
      select: { customerId: true }
    });

    // Formatar dados dos gráficos - mostrar apenas horas com vendas
    const salesByHourFormatted = (salesByHour as any[]).map(hourData => ({
      name: `${hourData.hour.toString().padStart(2, '0')}:00`,
      value: Number(hourData.revenue) || 0,
      orders: Number(hourData.orders) || 0
    }));

    return NextResponse.json({
      kpis: {
        revenue,
        orders,
        avgTicket,
        customers: uniqueCustomers.length,
        growth: {
          revenue: 12.5, // Mock para crescimento
          orders: 8.3,
          avgTicket: 4.2,
          customers: 15.7
        }
      },
      charts: {
        salesByHour: salesByHourFormatted,
        salesByChannel: (salesByChannel as any[]).map(channel => ({
          name: channel.name,
          value: channel.revenue,
          orders: channel.orders
        })),
        salesByStore: (salesByStore as any[]).map(store => ({
          name: store.name,
          value: store.revenue,
          orders: store.orders
        })),
        topProducts: (topProducts as any[]).map(product => ({
          name: product.name,
          value: product.revenue,
          quantity: product.quantity
        }))
      },
      recentSales: recentSales.map((sale: any) => ({
        id: sale.id,
        customer: sale.customerName || 'Cliente Anônimo',
        channel: sale.channel.name,
        store: sale.store.name,
        amount: Number(sale.totalAmount),
        time: sale.createdAt
      }))
    });

  } catch (error) {
    console.error('Dashboard API Error:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}