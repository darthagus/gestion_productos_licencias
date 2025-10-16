import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

const emptyProducto = { nombre: '', departamento: '', centro_coste: '', extra_fields: {} }
const emptySuscripcion = { nombre_servicio: '', tipo: '', estado: 'activa', fecha_inicio: '', fecha_vencimiento: '', coste: 0 }

function App() {
  const [productos, setProductos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [newProducto, setNewProducto] = useState({ ...emptyProducto })

  const fetchProductos = async () => {
    try {
      setLoading(true)
      const { data } = await axios.get('/api/productos')
      setProductos(data)
    } catch (e) {
      setError('Error cargando productos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProductos()
  }, [])

  const handleAddProducto = async () => {
    if (!newProducto.nombre) return alert('El campo Producto es obligatorio')
    try {
      const { data } = await axios.post('/api/productos', newProducto)
      setProductos(prev => [data, ...prev])
      setNewProducto({ ...emptyProducto })
    } catch (e) {
      console.error('Error añadiendo producto', e)
      const msg = e?.response?.data?.error || e?.message || 'Error desconocido'
      alert(`Error añadiendo producto: ${msg}`)
    }
  }

  const handleUpdateProducto = async (id, patch) => {
    try {
      const { data } = await axios.put(`/api/productos/${id}`, patch)
      setProductos(prev => prev.map(p => p.id === id ? { ...p, ...data } : p))
    } catch (e) {
      alert('Error actualizando producto')
    }
  }

  const handleDeleteProducto = async (id) => {
    if (!confirm('¿Eliminar producto y todas sus suscripciones?')) return
    try {
      await axios.delete(`/api/productos/${id}`)
      setProductos(prev => prev.filter(p => p.id !== id))
    } catch (e) {
      alert('Error eliminando producto')
    }
  }

  const handleAddSuscripcion = async (productoId, sus) => {
    try {
      const { data } = await axios.post(`/api/productos/${productoId}/suscripciones`, sus)
      setProductos(prev => prev.map(p => p.id === productoId ? { ...p, suscripciones: [data, ...(p.suscripciones || [])] } : p))
    } catch (e) {
      alert('Error añadiendo suscripción')
    }
  }

  const handleUpdateSuscripcion = async (sid, patch, productoId) => {
    try {
      const { data } = await axios.put(`/api/suscripciones/${sid}`, patch)
      setProductos(prev => prev.map(p => p.id === productoId ? { ...p, suscripciones: p.suscripciones.map(s => s.id === sid ? data : s) } : p))
    } catch (e) {
      alert('Error actualizando suscripción')
    }
  }

  const handleDeleteSuscripcion = async (sid, productoId) => {
    if (!confirm('¿Eliminar suscripción?')) return
    try {
      await axios.delete(`/api/suscripciones/${sid}`)
      setProductos(prev => prev.map(p => p.id === productoId ? { ...p, suscripciones: p.suscripciones.filter(s => s.id !== sid) } : p))
    } catch (e) {
      alert('Error eliminando suscripción')
    }
  }

  return (
    <div className="container">
      <h1>Gestión de productos y licencias</h1>

      <div className="new-product">
        <input placeholder="Producto" value={newProducto.nombre} onChange={e => setNewProducto(p => ({ ...p, nombre: e.target.value }))} />
        <input placeholder="Departamento" value={newProducto.departamento} onChange={e => setNewProducto(p => ({ ...p, departamento: e.target.value }))} />
        <input placeholder="Centro de coste (CC)" value={newProducto.centro_coste} onChange={e => setNewProducto(p => ({ ...p, centro_coste: e.target.value }))} />
        <button onClick={handleAddProducto}>Añadir producto</button>
      </div>

      {loading ? <p>Cargando...</p> : error ? <p className="error">{error}</p> : (
        <div className="table">
          <div className="table-header">
            <div>Producto</div>
            <div>Departamento</div>
            <div>Centro de coste (CC)</div>
            <div>Licencias</div>
            <div>Acciones</div>
          </div>

          {productos.map(p => (
            <div key={p.id} className="table-row">
              <div>
                <input value={p.nombre} onChange={e => handleUpdateProducto(p.id, { nombre: e.target.value })} />
              </div>
              <div>
                <input value={p.departamento || ''} onChange={e => handleUpdateProducto(p.id, { departamento: e.target.value })} />
              </div>
              <div>
                <input value={p.centro_coste || ''} onChange={e => handleUpdateProducto(p.id, { centro_coste: e.target.value })} />
              </div>
              <div className="licenses">
                <LicensesTable
                  producto={p}
                  onAdd={sus => handleAddSuscripcion(p.id, sus)}
                  onUpdate={(sid, patch) => handleUpdateSuscripcion(sid, patch, p.id)}
                  onDelete={sid => handleDeleteSuscripcion(sid, p.id)}
                />
              </div>
              <div>
                <button className="danger" onClick={() => handleDeleteProducto(p.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LicensesTable({ producto, onAdd, onUpdate, onDelete }) {
  const [newLic, setNewLic] = useState({ ...emptySuscripcion })

  const isPermanente = (date) => date === '2099-12-31'

  return (
    <div>
      <div className="license-row add">
        <input placeholder="Nombre del servicio" value={newLic.nombre_servicio} onChange={e => setNewLic(l => ({ ...l, nombre_servicio: e.target.value }))} />
        <input placeholder="Tipo" value={newLic.tipo} onChange={e => setNewLic(l => ({ ...l, tipo: e.target.value }))} />
        <select value={newLic.estado} onChange={e => setNewLic(l => ({ ...l, estado: e.target.value, fecha_vencimiento: e.target.value === 'permanente' ? '2099-12-31' : l.fecha_vencimiento }))}>
          <option value="activa">activa</option>
          <option value="cancelada">cancelada</option>
          <option value="vencida">vencida</option>
          <option value="permanente">permanente</option>
        </select>
        <input type="date" value={newLic.fecha_inicio} onChange={e => setNewLic(l => ({ ...l, fecha_inicio: e.target.value }))} />
        <input type="date" value={newLic.fecha_vencimiento} onChange={e => setNewLic(l => ({ ...l, fecha_vencimiento: e.target.value }))} />
        <input type="number" step="0.01" placeholder="Coste" value={newLic.coste} onChange={e => setNewLic(l => ({ ...l, coste: parseFloat(e.target.value || '0') }))} />
        <button onClick={() => { onAdd(newLic); setNewLic({ ...emptySuscripcion }) }}>Añadir licencia</button>
      </div>

      {(producto.suscripciones || []).map(s => (
        <div key={s.id} className="license-row">
          <input value={s.nombre_servicio} onChange={e => onUpdate(s.id, { nombre_servicio: e.target.value })} />
          <input value={s.tipo || ''} onChange={e => onUpdate(s.id, { tipo: e.target.value })} />
          <select value={isPermanente(s.fecha_vencimiento) ? 'permanente' : s.estado} onChange={e => onUpdate(s.id, { estado: e.target.value, fecha_vencimiento: e.target.value === 'permanente' ? '2099-12-31' : s.fecha_vencimiento })}>
            <option value="activa">activa</option>
            <option value="cancelada">cancelada</option>
            <option value="vencida">vencida</option>
            <option value="permanente">permanente</option>
          </select>
          <input type="date" value={s.fecha_inicio || ''} onChange={e => onUpdate(s.id, { fecha_inicio: e.target.value })} />
          <input type="date" value={s.fecha_vencimiento || ''} onChange={e => onUpdate(s.id, { fecha_vencimiento: e.target.value })} />
          <input type="number" step="0.01" value={s.coste ?? 0} onChange={e => onUpdate(s.id, { coste: parseFloat(e.target.value || '0') })} />
          <button className="danger" onClick={() => onDelete(s.id)}>Eliminar</button>
        </div>
      ))}
    </div>
  )
}

export default App

// Asegurar que los POST envían JSON correctamente (evita problemas de parseo)
axios.defaults.headers.post['Content-Type'] = 'application/json'
