import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'

const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
const fmtDate = s => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(s + 'T00:00:00'))

const COLORS = ['#4f46e5','#dc2626','#16a34a','#0284c7','#d97706','#7c3aed','#db2777','#059669','#ea580c']

function buildChartData(entries) {
  const map = {}
  entries.filter(e => e.type === 'expense').forEach(e => {
    map[e.category] = (map[e.category] ?? 0) + e.amount
  })
  return Object.entries(map).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
}

export default function Dashboard({ entries, totalIncome, totalExpenses, balance, onViewAll, onAddEntry }) {
  const recent    = [...entries].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)
  const chartData = buildChartData(entries)
  const overspent = totalExpenses > totalIncome && entries.length > 0

  if (entries.length === 0) {
    return (
      <div className="welcome-empty">
        <div className="welcome-icon">💰</div>
        <h2>Welcome to Budget Tracker</h2>
        <p>Track your income and expenses to understand where your money goes.</p>
        <button className="btn-add" onClick={onAddEntry}>+ Add your first entry</button>
      </div>
    )
  }

  return (
    <>
      <div className="summary-grid">
        <div className="card">
          <div className="card-label">Total Income</div>
          <div className="card-value income">{fmt(totalIncome)}</div>
        </div>
        <div className="card">
          <div className="card-label">Total Expenses</div>
          <div className="card-value expense">{fmt(totalExpenses)}</div>
        </div>
        <div className="card">
          <div className="card-label">Balance</div>
          <div className="card-value balance">{fmt(balance)}</div>
        </div>
      </div>

      {overspent && (
        <div className="warning-banner">
          ⚠ Your expenses exceed your income. Consider reviewing your spending.
        </div>
      )}

      <div className="dashboard-body">
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Spending by Category</span>
          </div>
          {chartData.length === 0
            ? <div className="empty"><p>No expense data yet.</p><small>Add an expense to see the chart.</small></div>
            : (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <PieChart width={320} height={280}>
                  <Pie data={chartData} dataKey="value" nameKey="name" cx={160} cy={120} outerRadius={95} innerRadius={40} isAnimationActive={false}>
                    {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => fmt(v)} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13 }} />
                </PieChart>
              </div>
            )
          }
        </div>

        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Recent Transactions</span>
            {entries.length > 5 && <button className="btn-link" onClick={onViewAll}>View all</button>}
          </div>
          <div className="tx-list">
            {recent.map(e => (
              <div key={e.id} className="tx-item">
                <div className={`tx-dot ${e.type}`} />
                <div className="tx-info">
                  <div className="tx-category">{e.category}</div>
                  <div className="tx-date">{fmtDate(e.date)}{e.note && <span className="tx-note"> · {e.note}</span>}</div>
                </div>
                <div className={`tx-amount ${e.type}`}>{e.type === 'income' ? '+' : '-'}{fmt(e.amount)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
