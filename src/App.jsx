import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabase'
import AuthPage from './AuthPage'
import Dashboard from './Dashboard'
import EntryForm from './EntryForm'
import Transactions from './Transactions'

export const EXPENSE_CATEGORIES = ['Food','Rent','Transportation','Entertainment','Education','Health','Shopping','Bills','Other']
export const INCOME_CATEGORIES  = ['Salary','Freelance','Investment','Gift','Other']

export default function App() {
  const [user, setUser]               = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [entries, setEntries]         = useState([])
  const [view, setView]               = useState('dashboard')
  const [showForm, setShowForm]       = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)

  // Auth state listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Load entries whenever the user changes
  useEffect(() => {
    if (!user) { setEntries([]); return }
    supabase
      .from('entries')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) =>
        setEntries((data ?? []).map(({ created_at, ...e }) => ({ ...e, createdAt: created_at })))
      )
  }, [user])

  const totalIncome   = entries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0)
  const totalExpenses = entries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
  const balance       = totalIncome - totalExpenses

  async function addEntry(formData) {
    const id         = crypto.randomUUID()
    const created_at = Date.now()
    setEntries(prev => [{ ...formData, id, createdAt: created_at }, ...prev])
    closeModal()
    await supabase.from('entries').insert({ ...formData, id, user_id: user.id, created_at })
  }

  async function editEntry(formData) {
    setEntries(prev => prev.map(e => e.id === editingEntry.id ? { ...e, ...formData } : e))
    closeModal()
    await supabase.from('entries').update(formData).eq('id', editingEntry.id)
  }

  async function deleteEntry(id) {
    setEntries(prev => prev.filter(e => e.id !== id))
    await supabase.from('entries').delete().eq('id', id)
  }

  function startEdit(entry) { setEditingEntry(entry) }

  function closeModal() {
    setShowForm(false)
    setEditingEntry(null)
  }

  if (authLoading) return <div className="auth-loading">Loading…</div>
  if (!user)       return <AuthPage />

  const isModalOpen = showForm || editingEntry !== null

  return (
    <>
      <nav className="nav">
        <span className="nav-brand">Budget Tracker</span>
        <div className="nav-tabs">
          <button className={`nav-tab ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}>Dashboard</button>
          <button className={`nav-tab ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}>History</button>
        </div>
        <div className="nav-right">
          <span className="nav-user">{user.email}</span>
          <button className="btn-signout" onClick={() => supabase.auth.signOut()}>Sign out</button>
          <button className="btn-add" onClick={() => setShowForm(true)}>+ Add Entry</button>
        </div>
      </nav>

      <main className="page">
        {view === 'dashboard'
          ? <Dashboard
              entries={entries}
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              balance={balance}
              onViewAll={() => setView('history')}
              onAddEntry={() => setShowForm(true)}
            />
          : <Transactions
              entries={entries}
              onDelete={deleteEntry}
              onEdit={startEdit}
              onBack={() => setView('dashboard')}
            />
        }
      </main>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{editingEntry ? 'Edit Entry' : 'Add Entry'}</span>
              <button className="btn-close" onClick={closeModal}>×</button>
            </div>
            <EntryForm
              entry={editingEntry}
              onSubmit={editingEntry ? editEntry : addEntry}
            />
          </div>
        </div>
      )}
    </>
  )
}
