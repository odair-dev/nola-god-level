import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Buscar todas as lojas ordenadas por nome
    const stores = await prisma.store.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: 'asc'
      }
    });

    // Buscar todos os canais e agrupar por nome para evitar duplicatas
    const channelsRaw = await prisma.channel.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: 'asc'
      }
    });

    // Agrupar canais por nome, coletando todos os IDs correspondentes
    const channelsGrouped = channelsRaw.reduce((acc: { [key: string]: number[] }, channel: { id: number; name: string }) => {
      if (!acc[channel.name]) {
        acc[channel.name] = [];
      }
      acc[channel.name].push(channel.id);
      return acc;
    }, {});

    // Converter para formato necessário (mantendo apenas nomes únicos)
    const channels = Object.keys(channelsGrouped)
      .sort()
      .map(name => ({
        name,
        ids: channelsGrouped[name]
      }));

    // Buscar produtos com base nas vendas (produtos que tiveram vendas)
    const products = await prisma.$queryRaw`
      SELECT DISTINCT p.id, p.name 
      FROM products p
      INNER JOIN product_sales ps ON p.id = ps.product_id
      ORDER BY p.name ASC
      LIMIT 50
    ` as { id: number; name: string }[];

    // Formatear as opções para o frontend
    const filterOptions = {
      stores: stores.map((store: { id: number; name: string }) => ({
        value: store.id.toString(),
        label: `🏪 ${store.name}`
      })),
      channels: channels.map((channel: { name: string; ids: number[] }) => ({
        value: channel.name, // Usar o nome como value para facilitar busca
        label: `📱 ${channel.name}`,
        ids: channel.ids // Incluir os IDs para busca no backend
      })),
      products: products.map((product: { id: number; name: string }) => ({
        value: product.id.toString(),
        label: `🛍️ ${product.name}`
      }))
    };

    return NextResponse.json(filterOptions);
  } catch (error) {
    console.error('Erro ao buscar opções de filtro:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}