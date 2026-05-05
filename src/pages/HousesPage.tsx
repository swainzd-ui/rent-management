import React, { useState } from 'react';
import { useHouses } from '../hooks/useHouses';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { PlusIcon, PencilIcon, TrashIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';
import type { House } from '../types';

const HousesPage: React.FC = () => {
  const { houses, loading, addHouse, updateHouse, deleteHouse } = useHouses();
  const { role } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHouse, setEditingHouse] = useState<House | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
  });

  const handleOpenModal = (house?: House) => {
    if (house) {
      setEditingHouse(house);
      setFormData({
        name: house.name,
        address: house.address || '',
      });
    } else {
      setEditingHouse(null);
      setFormData({ name: '', address: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingHouse) {
        await updateHouse(editingHouse.id, formData);
      } else {
        await addHouse(formData);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this house? This will delete all associated tenants and rents.')) {
      await deleteHouse(id);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Houses</h1>
        {role === 'admin' && (
          <Button onClick={() => handleOpenModal()} className="flex items-center w-full sm:w-auto justify-center">
            <PlusIcon className="h-5 w-5 mr-2" />
            Add House
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full text-center py-12 text-gray-500">Loading houses...</div>
        ) : houses.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">No houses found. Add your first house to get started!</div>
        ) : (
          houses.map((house) => (
            <div key={house.id} className="bg-white dark:bg-gray-900 shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                    <BuildingOfficeIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{house.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{house.address || 'No address provided'}</p>
                  </div>
                </div>
                {role === 'admin' && (
                  <div className="flex space-x-2">
                    <button onClick={() => handleOpenModal(house)} className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                      <PencilIcon className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleDelete(house.id)} className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingHouse ? 'Edit House' : 'Add New House'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="House Name"
            placeholder="e.g. Green Villa"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label="Address"
            placeholder="e.g. 123 Main St"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <div className="flex justify-end pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="mr-2">
              Cancel
            </Button>
            <Button type="submit">
              {editingHouse ? 'Save Changes' : 'Add House'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HousesPage;
