'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { 
  Calendar, Filter, Download, RefreshCw, TrendingUp, TrendingDown, 
  DollarSign, ShoppingBag, Users, MapPin, Clock, Smartphone
} from 'lucide-react';
import Skeleton from 'react-loading-skeleton';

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

interface FilterOption {
  value: string;
  label: string;
  icon?: any;
}

interface FilterOptions {
  dateRanges: FilterOption[];
  stores: FilterOption[];
  channels: FilterOption[];
  products: FilterOption[];
  metrics: FilterOption[];
  periods: FilterOption[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AnalyticsPage() {
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateRange: '7days',
    stores: [],
    channels: [],
    products: [],
    metrics: ['revenue'],
    period: 'daily'
  });

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    dateRanges: [
      { value: '7days', label: '🗓️ Últimos 7 dias' },
      { value: '30days', label: '🗓️ Últimos 30 dias' },
      { value: '90days', label: '🗓️ Últimos 3 meses' },
      { value: 'custom', label: '📅 Período personalizado' }
    ],
    stores: [],
    channels: [],
    products: [],
    metrics: [
      { value: 'revenue', label: '💰 Faturamento', icon: DollarSign },
      { value: 'orders', label: '📦 Pedidos', icon: ShoppingBag },
      { value: 'customers', label: '👥 Clientes', icon: Users },
      { value: 'avgTicket', label: '🎯 Ticket Médio', icon: TrendingUp }
    ],
    periods: [
      { value: 'hourly', label: '⏰ Por hora' },
      { value: 'daily', label: '📅 Por dia' },
      { value: 'weekly', label: '📊 Por semana' },
      { value: 'monthly', label: '📈 Por mês' }
    ]
  });

  // Carregar opções de filtro na inicialização
  useEffect(() => {
    fetchFilterOptions();
  }, []);

  // Buscar dados quando filtros mudarem
  useEffect(() => {
    if (filters.metrics.length > 0) {
      fetchAnalyticsData();
    }
  }, [filters]);

  const fetchFilterOptions = async () => {
    try {
      const response = await fetch('/api/filter-options');
      if (!response.ok) {
        throw new Error('Erro ao carregar opções de filtro');
      }
      
      const options = await response.json();
      setFilterOptions(prev => ({
        ...prev,
        stores: options.stores || [],
        channels: options.channels || [],
        products: options.products || []
      }));
    } catch (err) {
      console.error('Error fetching filter options:', err);
    }
  };

  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filters),
      });
      
      if (!response.ok) {
        throw new Error('Erro ao carregar dados');
      }
      
      const analyticsData = await response.json();
      setData(analyticsData);
    } catch (err) {
      setError('Erro ao carregar dados. Tente novamente.');
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType: keyof AnalyticsFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const toggleArrayFilter = (filterType: 'stores' | 'channels' | 'products' | 'metrics', value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: prev[filterType].includes(value)
        ? prev[filterType].filter(item => item !== value)
        : [...prev[filterType], value]
    }));
  };

  const clearFilters = () => {
    setFilters({
      dateRange: '7days',
      stores: [],
      channels: [],
      products: [],
      metrics: ['revenue'],
      period: 'daily'
    });
  };

  const exportData = () => {
    // Implementar exportação
    alert('Exportando dados para Excel...');
  };

  const renderChart = () => {
    if (!data || loading) {
      return <Skeleton height={400} />;
    }

    const { chartData, chartType } = data;

    switch (chartType) {
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`R$ ${value}`, 'Valor']} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`R$ ${value}`, 'Valor']} />
              <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'combo':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="value" fill="#8884d8" name="Faturamento (R$)" />
              <Bar yAxisId="right" dataKey="orders" fill="#82ca9d" name="Pedidos" />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`R$ ${value}`, 'Valor']} />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="max-w-7xl mx-auto">{/* Usar estrutura similar ao Dashboard */}
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            📊 Analytics Flexível
          </h1>
          <p className="text-gray-600">
            Crie suas próprias análises de forma simples e intuitiva. 
            Escolha os filtros que deseja e veja os resultados instantaneamente!
          </p>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <Filter className="mr-2" size={20} />
              🎛️ Seus Filtros
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                🧹 Limpar tudo
              </button>
              <button
                onClick={exportData}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <Download className="mr-2" size={16} />
                📑 Exportar
              </button>
              <button
                onClick={fetchAnalyticsData}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                disabled={loading}
              >
                <RefreshCw className={`mr-2 ${loading ? 'animate-spin' : ''}`} size={16} />
                🔄 Atualizar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {/* Período */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📅 Período
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {filterOptions.dateRanges.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Agrupamento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📊 Agrupar por
              </label>
              <select
                value={filters.period}
                onChange={(e) => handleFilterChange('period', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {filterOptions.periods.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Métricas */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              📈 O que você quer analisar?
            </label>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {filterOptions.metrics.map(metric => {
                const Icon = metric.icon;
                return (
                  <label
                    key={metric.value}
                    className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      filters.metrics.includes(metric.value)
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={filters.metrics.includes(metric.value)}
                      onChange={() => toggleArrayFilter('metrics', metric.value)}
                      className="sr-only"
                    />
                    <Icon className="mr-2" size={16} />
                    <span className="text-sm font-medium">{metric.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Lojas */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              🏪 Quais lojas?
            </label>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {filterOptions.stores.map(store => (
                <label
                  key={store.value}
                  className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    filters.stores.includes(store.value)
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={filters.stores.includes(store.value)}
                    onChange={() => toggleArrayFilter('stores', store.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{store.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Canais */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              📱 Quais canais de venda?
            </label>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {filterOptions.channels.map(channel => (
                <label
                  key={channel.value}
                  className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    filters.channels.includes(channel.value)
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={filters.channels.includes(channel.value)}
                    onChange={() => toggleArrayFilter('channels', channel.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{channel.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Produtos */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              🍕 Quais produtos?
            </label>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {filterOptions.products.map(product => (
                <label
                  key={product.value}
                  className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    filters.products.includes(product.value)
                      ? 'border-orange-500 bg-orange-50 text-orange-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={filters.products.includes(product.value)}
                    onChange={() => toggleArrayFilter('products', product.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">{product.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Resultados */}
        {filters.metrics.length > 0 && (
          <div className="space-y-6">
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filters.metrics.map(metric => {
                const metricConfig = filterOptions.metrics.find(m => m.value === metric);
                if (!metricConfig) return null;

                const Icon = metricConfig.icon;
                let value = '';
                let growth = 0;

                if (data) {
                  switch (metric) {
                    case 'revenue':
                      value = `R$ ${data.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
                      growth = data.growth.revenue;
                      break;
                    case 'orders':
                      value = data.orders.toString();
                      growth = data.growth.orders;
                      break;
                    case 'avgTicket':
                      value = `R$ ${data.avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
                      growth = data.growth.avgTicket;
                      break;
                    case 'customers':
                      value = data.customers.toString();
                      growth = data.growth.customers;
                      break;
                  }
                }

                return (
                  <div key={metric} className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <Icon className="text-blue-600 mr-2" size={20} />
                        <h3 className="text-sm font-medium text-gray-600">
                          {metricConfig.label}
                        </h3>
                      </div>
                      {growth !== 0 && (
                        <div className={`flex items-center ${growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {growth > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                          <span className="ml-1 text-sm font-medium">
                            {Math.abs(growth).toFixed(1)}%
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                      {loading ? <Skeleton width={100} /> : value}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Gráfico */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                📊 Visualização dos Dados
              </h3>
              {error ? (
                <div className="text-center py-12 text-red-600">
                  <p>{error}</p>
                </div>
              ) : (
                renderChart()
              )}
            </div>
          </div>
        )}

        {/* Mensagem quando nenhuma métrica selecionada */}
        {filters.metrics.length === 0 && (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Pronto para começar!
            </h3>
            <p className="text-gray-600">
              Selecione pelo menos uma métrica acima para ver suas análises personalizadas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}