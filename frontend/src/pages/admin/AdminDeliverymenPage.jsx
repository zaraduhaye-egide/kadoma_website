import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDeliverymenPage() {
  const [deliverymen, setDeliverymen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    setLoading(true);
    api
      .get('/deliverymen')
      .then((res) => setDeliverymen(res.data.deliverymen))
      .catch(() => toast.error('Failed to load deliverymen'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const resetForm = () => {
    setForm({ name: '', phone: '' });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error('Name and phone are required');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/deliverymen/${editing.id}`, form);
        toast.success('Deliveryman updated');
      } else {
        await api.post('/deliverymen', form);
        toast.success('Deliveryman added');
      }
      resetForm();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (dm) => {
    setEditing(dm);
    setForm({ name: dm.name, phone: dm.phone });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this deliveryman? They will be unassigned from orders.')) return;
    try {
      await api.delete(`/deliverymen/${id}`);
      toast.success('Deliveryman removed');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Delivery Team</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-lg mb-4">{editing ? 'Edit Deliveryman' : 'Add Deliveryman'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name *</label>
              <input
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jean Claude"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone Number *</label>
              <input
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0788123456"
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : editing ? 'Update' : 'Add Deliveryman'}
              </button>
              {editing && (
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              )}
            </div>
          </form>
        </div>

        <div className="card overflow-hidden">
          <div className="p-4 border-b font-semibold">All Deliverymen ({deliverymen.length})</div>
          {loading ? (
            <LoadingSpinner className="py-12" />
          ) : deliverymen.length === 0 ? (
            <p className="p-8 text-center text-gray-500">No deliverymen yet. Add one to assign to orders.</p>
          ) : (
            <div className="divide-y">
              {deliverymen.map((dm) => (
                <div key={dm.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-gray-900">{dm.name}</p>
                    <a href={`tel:${dm.phone}`} className="text-sm text-primary-600">{dm.phone}</a>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(dm)} className="text-primary-600 text-sm font-medium hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(dm.id)} className="text-red-600 text-sm font-medium hover:underline">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
