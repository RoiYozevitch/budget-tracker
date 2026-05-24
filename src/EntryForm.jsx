import { useState } from 'react'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './App'

const today = () => new Date().toISOString().slice(0, 10)

export default function EntryForm({ entry, onSubmit }) {
  const [type, setType]         = useState(entry?.type ?? 'expense')
  const [amount, setAmount]     = useState(entry?.amount?.toString() ?? '')
  const [category, setCategory] = useState(entry?.category ?? '')
  const [date, setDate]         = useState(entry?.date ?? today())
  const [note, setNote]         = useState(entry?.note ?? '')
  const [error, setError]       = useState('')

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  function handleTypeChange(t) {
    setType(t)
    setCategory('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt) || amt <= 0) { setError('Enter a valid amount greater than 0.'); return }
    if (!category) { setError('Please select a category.'); return }
    if (!date) { setError('Please select a date.'); return }
    setError('')
    onSubmit({ type, amount: amt, category, date, note: note.trim() })
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="type-toggle">
        <button type="button" className={`type-btn expense ${type === 'expense' ? 'active' : ''}`} onClick={() => handleTypeChange('expense')}>Expense</button>
        <button type="button" className={`type-btn income  ${type === 'income'  ? 'active' : ''}`} onClick={() => handleTypeChange('income')}>Income</button>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="amount">Amount</label>
          <input id="amount" type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="category">Category</label>
        <select id="category" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Select category…</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="form-group no-margin">
        <label htmlFor="note">Note (optional)</label>
        <textarea id="note" placeholder="Add a note…" value={note} onChange={e => setNote(e.target.value)} />
      </div>

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="btn-submit">{entry ? 'Save Changes' : 'Add Entry'}</button>
    </form>
  )
}
