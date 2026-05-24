import { useState } from 'react'

const fmt = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
const fmtDate = s => new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(s + 'T00:00:00'))
const fmtMonth = m => new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long' }).format(new Date(m + '-01T00:00:00'))

export default function Transactions({ entries, onDelete, onEdit, onBack }) {
  const [filterMonth, setFilterMonth] = useState('')

  const months = [...new Set(entries.map(e => e.date.slice(0, 7)))].sort().reverse()
  const filtered = filterMonth ? entries.filter(e => e.date.startsWith(filterMonth)) : entries
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)

  return (
    <>
      <div className="tx-page-header">
        <h1 className="page-title">All Transactions</h1>
        <button className="btn-link" onClick={onBack}>← Back to Dashboard</button>
      </div>

      <div className="filter-bar">
        <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
          <option value="">All months</option>
          {months.map(m => <option key={m} value={m}>{fmtMonth(m)}</option>)}
        </select>
      </div>

      {sorted.length === 0
        ? <div className="empty">
            <p>{filterMonth ? 'No transactions for this month.' : 'No transactions yet.'}</p>
            <small>{filterMonth ? 'Try selecting a different month.' : 'Click "+ Add Entry" to get started.'}</small>
          </div>
        : (
          <div className="tx-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Note</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(e => (
                  <tr key={e.id}>
                    <td>{fmtDate(e.date)}</td>
                    <td><span className={`badge ${e.type}`}>{e.type}</span></td>
                    <td>{e.category}</td>
                    <td style={{ color: 'var(--muted)' }}>{e.note || '—'}</td>
                    <td className={`tx-amount ${e.type}`} style={{ textAlign: 'right' }}>
                      {e.type === 'income' ? '+' : '-'}{fmt(e.amount)}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-edit" onClick={() => onEdit(e)}>Edit</button>
                        <button className="btn-delete" onClick={() => onDelete(e.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </>
  )
}
