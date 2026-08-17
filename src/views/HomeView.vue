<template>
  <v-app-bar flat color="surface" elevate-on-scroll>
    <v-toolbar-title class="text-h5">My Dashboard</v-toolbar-title>

    <v-spacer />

    <v-select
      v-model="selectedMonth"
      :items="monthOptions"
      item-title="label"
      item-value="value"
      density="compact"
      hide-details
      variant="outlined"
      rounded
      class="month-picker"
      style="max-width: 220px"
    />
  </v-app-bar>

  <v-main>
  <v-container fluid class="pa-6">
    <v-row class="mt-2" dense>
      <v-col cols="12" sm="6" md="3" class="d-flex" v-for="card in summaryCards" :key="card.key">
        <v-card elevation="2" class="pa-4 summary-card d-flex flex-column justify-space-between w-100">
          <div class="d-flex justify-space-between align-center mb-4">
            <div class="summary-card-text">
              <div class="text-subtitle-2 text-uppercase text-secondary text-truncate">{{ card.title }}</div>
              <div class="text-h5 font-weight-bold text-truncate">{{ card.value }}</div>
            </div>
            <div :class="card.deltaClass" class="flex-shrink-0 ml-2">
              <span>{{ card.deltaSymbol }}</span>
              <span>{{ card.deltaLabel }}</span>
            </div>
          </div>
          <div class="text-body-2 text-secondary text-truncate">{{ card.description }}</div>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-6" dense>
      <v-col cols="12" md="6">
        <v-card elevation="2" class="pa-4 chart-card">
          <div class="chart-title">Revenue</div>
          <div class="chart-canvas-wrapper">
            <Bar :data="revenueChartData" :options="commonChartOptions" />
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card elevation="2" class="pa-4 chart-card">
          <div class="chart-title">Visitors</div>
          <div class="chart-canvas-wrapper">
            <Line :data="visitorChartData" :options="commonChartOptions" />
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-6" dense>
      <v-col cols="12">
        <v-card elevation="2" class="pa-4 chart-card">
          <div class="chart-title">Conversion Rate</div>
          <div class="chart-canvas-wrapper">
            <Line :data="conversionChartData" :options="conversionChartOptions" />
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
  </v-main>
</template>

<script lang="ts">
import { defineComponent, computed, ref } from 'vue'
import { Bar, Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartData,
} from 'chart.js'
import metricsData from '@/data/metrics.json'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface MonthlyMetric {
  month: string
  revenue: number
  visitors: number
  conversions: number
  orders: number
}

type MetricKey = 'revenue' | 'visitors' | 'conversions' | 'orders'

export default defineComponent({
  name: 'HomeView',
  components: {
    Bar,
    Line,
  },
  setup() {
    const selectedMonth = ref<string>('All')
    const allMetrics = metricsData as MonthlyMetric[]

    const monthOptions = computed(() => [
      { label: 'All months', value: 'All' },
      ...allMetrics.map((item) => ({ label: item.month, value: item.month })),
    ])

    const filteredMetrics = computed(() => {
      if (selectedMonth.value === 'All') {
        return allMetrics
      }
      return allMetrics.filter((item) => item.month === selectedMonth.value)
    })

    const selectedMetrics = computed(() => {
      if (filteredMetrics.value.length === 1) {
        return filteredMetrics.value[0]
      }

      return {
        month: 'All',
        revenue: allMetrics.reduce((sum, item) => sum + item.revenue, 0),
        visitors: allMetrics.reduce((sum, item) => sum + item.visitors, 0),
        conversions:
          allMetrics.reduce((sum, item) => sum + item.conversions, 0) / allMetrics.length,
        orders: allMetrics.reduce((sum, item) => sum + item.orders, 0),
      } as MonthlyMetric
    })

    const formattedCurrency = (value: number) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(value)
    }

    const formattedNumber = (value: number) => {
      return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)
    }

    const valueForMetric = (metric: MetricKey) => {
      const value = selectedMetrics.value[metric]
      switch (metric) {
        case 'revenue':
          return formattedCurrency(value)
        case 'visitors':
          return `${formattedNumber(value)} visitors`
        case 'conversions':
          return `${value.toFixed(1)}%`
        case 'orders':
          return formattedNumber(value)
      }
    }

    const getPreviousMetricValue = (metric: MetricKey) => {
      if (selectedMonth.value === 'All') {
        const lastIndex = allMetrics.length - 1
        if (lastIndex < 1) return null
        return allMetrics[lastIndex - 1][metric]
      }

      const index = allMetrics.findIndex((item) => item.month === selectedMonth.value)
      if (index <= 0) return null
      return allMetrics[index - 1][metric]
    }

    const formatDelta = (metric: MetricKey) => {
      const previous = getPreviousMetricValue(metric)
      if (previous === null || previous === undefined || previous === 0) {
        return null
      }

      const current = selectedMetrics.value[metric]
      const percent = ((current - previous) / previous) * 100
      return Number(percent.toFixed(1))
    }

    const getDeltaClass = (value: number | null) => {
      if (value === null) return 'delta-neutral'
      return value >= 0 ? 'delta-positive' : 'delta-negative'
    }

    const summaryCards = computed(() => [
      {
        key: 'revenue',
        title: 'Revenue',
        value: valueForMetric('revenue'),
        delta: formatDelta('revenue'),
        description:
          selectedMonth.value === 'All' ? 'Yearly total revenue' : `${selectedMonth.value} revenue`,
      },
      {
        key: 'visitors',
        title: 'Visitors',
        value: valueForMetric('visitors'),
        delta: formatDelta('visitors'),
        description:
          selectedMonth.value === 'All' ? 'Yearly visitors' : `${selectedMonth.value} visitors`,
      },
      {
        key: 'conversions',
        title: 'Conversion rate',
        value: valueForMetric('conversions'),
        delta: formatDelta('conversions'),
        description:
          selectedMonth.value === 'All'
            ? 'Average conversion rate'
            : `${selectedMonth.value} conversion rate`,
      },
      {
        key: 'orders',
        title: 'Orders',
        value: valueForMetric('orders'),
        delta: formatDelta('orders'),
        description:
          selectedMonth.value === 'All' ? 'Yearly order volume' : `${selectedMonth.value} orders`,
      },
    ].map((card) => {
      const deltaValue = card.delta
      const sign = deltaValue === null ? '' : deltaValue >= 0 ? '▲' : '▼'
      return {
        ...card,
        deltaSymbol: sign,
        deltaLabel: deltaValue === null ? 'N/A' : `${Math.abs(deltaValue)}%`,
        deltaClass: getDeltaClass(deltaValue),
      }
    }))

    const revenueChartData = computed<ChartData<'bar'>>(() => ({
      labels: filteredMetrics.value.map((item) => item.month),
      datasets: [
        {
          label: 'Revenue',
          data: filteredMetrics.value.map((item) => item.revenue),
          backgroundColor: '#7C4DFF',
          borderRadius: 12,
          barPercentage: 0.55,
        },
      ],
    }))

    const visitorChartData = computed<ChartData<'line'>>(() => ({
      labels: filteredMetrics.value.map((item) => item.month),
      datasets: [
        {
          label: 'Visitors',
          data: filteredMetrics.value.map((item) => item.visitors),
          borderColor: '#03DAC6',
          backgroundColor: 'rgba(3, 218, 198, 0.16)',
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: '#03DAC6',
        },
      ],
    }))

    const conversionChartData = computed<ChartData<'line'>>(() => ({
      labels: filteredMetrics.value.map((item) => item.month),
      datasets: [
        {
          label: 'Conversion Rate',
          data: filteredMetrics.value.map((item) => item.conversions),
          borderColor: '#FFB300',
          backgroundColor: 'rgba(255, 179, 0, 0.18)',
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: '#FFB300',
        },
      ],
    }))

    const commonChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          mode: 'index' as const,
          intersect: false,
        },
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255,255,255,0.08)',
          },
          ticks: {
            color: '#E0E0E0',
          },
        },
        y: {
          grid: {
            color: 'rgba(255,255,255,0.08)',
          },
          ticks: {
            color: '#E0E0E0',
          },
        },
      },
    }

    const conversionChartOptions = {
      ...commonChartOptions,
      scales: {
        ...commonChartOptions.scales,
        y: {
          ...commonChartOptions.scales.y,
          ticks: {
            ...commonChartOptions.scales.y.ticks,
            callback: (value: string | number) => `${value}%`,
          },
        },
      },
    }

    return {
      selectedMonth,
      monthOptions,
      summaryCards,
      revenueChartData,
      visitorChartData,
      conversionChartData,
      commonChartOptions,
      conversionChartOptions,
    }
  },
})
</script>

<style scoped>
.month-picker {
  min-width: 180px;
}
.summary-card {
  height: 140px;
}
.summary-card-text {
  min-width: 0;
}
.chart-card {
  min-height: unset;
}
.chart-canvas-wrapper {
  position: relative;
  height: 260px;
  width: 100%;
}
.chart-title {
  font-weight: 600;
  margin-bottom: 16px;
}
.delta-positive {
  color: #4caf50;
}
.delta-negative {
  color: #ef5350;
}
.delta-neutral {
  color: #b0bec5;
}
</style>
