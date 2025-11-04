import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { itemAdminApi } from '../services/itemAdminApi';

const AdminMediumsModal = ({ onClose }) => {
  const { t } = useTranslation();
  const [mediums, setMediums] = useState([]);
  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadMediums = async () => {
    try {
      setError(null);
      const data = await itemAdminApi.getAdminMediums();
      setMediums(data);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    loadMediums();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setLoading(true);
      await itemAdminApi.createMedium({ name, active });
      setName('');
      setActive(true);
      await loadMediums();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{t('admin.items.mediumsTitle', { defaultValue: 'Manage Mediums' })}</h3>
          <button className="text-gray-500 hover:text-gray-700" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600">{error}</div>
        )}

        <form onSubmit={handleAdd} className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.items.mediumName', { defaultValue: 'Medium name' })}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t('admin.items.mediumNamePlaceholder', { defaultValue: 'e.g., Oil on Canvas' })}
            />
          </div>
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-2 text-sm text-gray-700">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              <span>{t('admin.items.active', { defaultValue: 'Active' })}</span>
            </label>
            <button type="submit" disabled={loading || !name.trim()} className="px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50">
              {t('admin.items.addMedium', { defaultValue: 'Add' })}
            </button>
          </div>
        </form>

        <div className="max-h-80 overflow-auto border rounded">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">{t('admin.items.medium', { defaultValue: 'Medium' })}</th>
                <th className="px-3 py-2">{t('admin.items.status', { defaultValue: 'Status' })}</th>
              </tr>
            </thead>
            <tbody>
              {mediums.map(m => (
                <tr key={m.id} className="border-t">
                  <td className="px-3 py-2">{m.id}</td>
                  <td className="px-3 py-2">{m.name}</td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-1 rounded text-xs ${m.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                      {m.active ? t('admin.items.active', { defaultValue: 'Active' }) : t('admin.items.inactive', { defaultValue: 'Inactive' })}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminMediumsModal;


