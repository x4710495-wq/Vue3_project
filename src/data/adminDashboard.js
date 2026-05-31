/** 管理后台首页统计（演示数据，与原型一致） */
export const adminOverviewStats = {
  userCount: 1,
  providerCount: 3,
  orderCount: 7,
  orderAmount: 1278,
}

/**
 * 最近 30 天订单统计（演示）
 * @returns {{ dates: string[], quantities: number[], amounts: number[] }}
 */
export function getAdminOrderChartSeries() {
  const dates = []
  const quantities = []
  const amounts = []
  const base = new Date('2025-12-26T12:00:00')
  /** 与原型相近的金额波动 */
  const amountPattern = [0, 120, 280, 90, 300, 150, 60, 200, 0, 180, 250, 100, 0, 220, 160, 80, 300, 140, 50, 190, 0, 260, 110, 70, 240, 130, 20, 170, 90, 1]
  for (let i = 29; i >= 0; i--) {
    const d = new Date(base)
    d.setDate(d.getDate() - i)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    dates.push(`${y}-${m}-${day}`)
    const amount = amountPattern[29 - i] ?? 0
    amounts.push(amount)
    quantities.push(amount > 0 ? 1 : 0)
  }
  return { dates, quantities, amounts }
}
