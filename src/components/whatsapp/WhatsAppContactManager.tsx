/**
 * WhatsApp Contact Manager Component
 *
 * Interface de gestion des contacts et listes de diffusion WhatsApp
 */

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Users, Search, Upload, Download } from 'lucide-react';
import {
  getWhatsAppContacts,
  createWhatsAppContact,
  updateWhatsAppContact,
  deleteWhatsAppContact,
  getBroadcastLists,
  createBroadcastList,
  updateBroadcastList,
  deleteBroadcastList,
  getBroadcastListContacts,
  addContactsToList,
  removeContactsFromList,
  searchContacts,
  getOptInContacts,
  importContacts,
  isValidPhoneNumber,
  formatPhoneNumber,
  type WhatsAppContact,
  type WhatsAppBroadcastList,
  type CreateContactInput,
} from '../../api/whatsappApi';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('WhatsAppContactManager');

interface WhatsAppContactManagerProps {
  projectId?: string;
  onClose?: () => void;
}

type TabType = 'contacts' | 'lists';

export default function WhatsAppContactManager({
  projectId,
  onClose,
}: WhatsAppContactManagerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('contacts');
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [lists, setLists] = useState<WhatsAppBroadcastList[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Contact form states
  const [showContactForm, setShowContactForm] = useState(false);
  const [editingContact, setEditingContact] = useState<WhatsAppContact | null>(null);
  const [contactFormData, setContactFormData] = useState<CreateContactInput>({
    phone_number: '',
    name: '',
    opt_in: true,
    tags: [],
    notes: '',
  });

  // List form states
  const [showListForm, setShowListForm] = useState(false);
  const [editingList, setEditingList] = useState<WhatsAppBroadcastList | null>(null);
  const [listFormData, setListFormData] = useState({
    name: '',
    description: '',
    contact_ids: [] as string[],
  });
  const [selectedListContacts, setSelectedListContacts] = useState<WhatsAppContact[]>([]);

  // Selection states
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, [projectId, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'contacts') {
        const data = searchQuery
          ? await searchContacts(searchQuery, projectId)
          : await getWhatsAppContacts(projectId);
        setContacts(data);
      } else {
        const data = await getBroadcastLists(projectId);
        setLists(data);
      }
    } catch (error) {
      log.error('Failed to load data', error);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // Contact Handlers
  // ========================================

  const handleCreateContact = async () => {
    try {
      if (!isValidPhoneNumber(contactFormData.phone_number)) {
        alert('Invalid phone number format. Use international format: +33612345678');
        return;
      }

      await createWhatsAppContact({
        ...contactFormData,
        project_id: projectId,
      });

      setShowContactForm(false);
      resetContactForm();
      loadData();
    } catch (error) {
      log.error('Failed to create contact', error);
      alert('Failed to create contact');
    }
  };

  const handleUpdateContact = async () => {
    if (!editingContact) return;

    try {
      await updateWhatsAppContact(editingContact.id, {
        name: contactFormData.name,
        phone_number: contactFormData.phone_number,
        opt_in: contactFormData.opt_in,
        tags: contactFormData.tags,
        notes: contactFormData.notes,
      });

      setShowContactForm(false);
      setEditingContact(null);
      resetContactForm();
      loadData();
    } catch (error) {
      log.error('Failed to update contact', error);
      alert('Failed to update contact');
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
      await deleteWhatsAppContact(contactId);
      loadData();
    } catch (error) {
      log.error('Failed to delete contact', error);
      alert('Failed to delete contact');
    }
  };

  const resetContactForm = () => {
    setContactFormData({
      phone_number: '',
      name: '',
      opt_in: true,
      tags: [],
      notes: '',
    });
  };

  const openEditContact = (contact: WhatsAppContact) => {
    setEditingContact(contact);
    setContactFormData({
      phone_number: contact.phone_number,
      name: contact.name,
      opt_in: contact.opt_in,
      tags: contact.tags || [],
      notes: contact.notes || '',
    });
    setShowContactForm(true);
  };

  // ========================================
  // Broadcast List Handlers
  // ========================================

  const handleCreateList = async () => {
    try {
      await createBroadcastList({
        ...listFormData,
        project_id: projectId,
      });

      setShowListForm(false);
      resetListForm();
      loadData();
    } catch (error) {
      log.error('Failed to create broadcast list', error);
      alert('Failed to create broadcast list');
    }
  };

  const handleUpdateList = async () => {
    if (!editingList) return;

    try {
      await updateBroadcastList(editingList.id, listFormData);

      setShowListForm(false);
      setEditingList(null);
      resetListForm();
      loadData();
    } catch (error) {
      log.error('Failed to update broadcast list', error);
      alert('Failed to update broadcast list');
    }
  };

  const handleDeleteList = async (listId: string) => {
    if (!confirm('Are you sure you want to delete this broadcast list?')) return;

    try {
      await deleteBroadcastList(listId);
      loadData();
    } catch (error) {
      log.error('Failed to delete broadcast list', error);
      alert('Failed to delete broadcast list');
    }
  };

  const resetListForm = () => {
    setListFormData({
      name: '',
      description: '',
      contact_ids: [],
    });
    setSelectedListContacts([]);
  };

  const openEditList = async (list: WhatsAppBroadcastList) => {
    setEditingList(list);
    setListFormData({
      name: list.name,
      description: list.description || '',
      contact_ids: list.contact_ids,
    });

    // Charger les contacts de la liste
    const listContacts = await getBroadcastListContacts(list.id);
    setSelectedListContacts(listContacts);
    setShowListForm(true);
  };

  const handleContactSelection = (contactId: string, checked: boolean) => {
    if (checked) {
      setListFormData((prev) => ({
        ...prev,
        contact_ids: [...prev.contact_ids, contactId],
      }));
    } else {
      setListFormData((prev) => ({
        ...prev,
        contact_ids: prev.contact_ids.filter((id) => id !== contactId),
      }));
    }
  };

  // ========================================
  // Import/Export Handlers
  // ========================================

  const handleImportContacts = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split('\n').filter((line) => line.trim());
      const contactsToImport: CreateContactInput[] = [];

      // Format attendu: phone_number,name,opt_in (CSV)
      for (let i = 1; i < lines.length; i++) {
        // Skip header
        const [phone, name, optIn] = lines[i].split(',');
        if (phone && name) {
          contactsToImport.push({
            phone_number: formatPhoneNumber(phone.trim()),
            name: name.trim(),
            opt_in: optIn?.trim().toLowerCase() !== 'false',
            project_id: projectId,
          });
        }
      }

      const result = await importContacts(contactsToImport);

      alert(
        `Import completed:\n${result.success.length} contacts imported\n${result.errors.length} errors`
      );

      if (result.errors.length > 0) {
        log.warn('Import errors', { errors: result.errors });
      }

      loadData();
    } catch (error) {
      log.error('Failed to import contacts', error);
      alert('Failed to import contacts');
    }
  };

  const handleExportContacts = () => {
    const csv = [
      'phone_number,name,opt_in,tags,notes',
      ...contacts.map(
        (c) =>
          `${c.phone_number},${c.name},${c.opt_in},${c.tags?.join(';') || ''},${c.notes || ''}`
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-contacts-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ========================================
  // Render
  // ========================================

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          WhatsApp Contact Manager
        </h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            ✕
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('contacts')}
          className={`pb-3 px-4 font-medium transition-colors ${
            activeTab === 'contacts'
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Contacts ({contacts.length})
        </button>
        <button
          onClick={() => setActiveTab('lists')}
          className={`pb-3 px-4 font-medium transition-colors ${
            activeTab === 'lists'
              ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Broadcast Lists ({lists.length})
        </button>
      </div>

      {/* Contacts Tab */}
      {activeTab === 'contacts' && (
        <div>
          {/* Actions Bar */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyUp={loadData}
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <label className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer">
                <Upload className="w-4 h-4 mr-2" />
                Import CSV
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportContacts}
                  className="hidden"
                />
              </label>

              <button
                onClick={handleExportContacts}
                className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </button>

              <button
                onClick={() => {
                  resetContactForm();
                  setEditingContact(null);
                  setShowContactForm(true);
                }}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </button>
            </div>
          </div>

          {/* Contacts List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : contacts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No contacts found. Add your first contact to get started.
              </div>
            ) : (
              contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {contact.name}
                      </h3>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {contact.phone_number}
                      </span>
                      {contact.opt_in && (
                        <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full">
                          Opt-in
                        </span>
                      )}
                    </div>
                    {contact.tags && contact.tags.length > 0 && (
                      <div className="flex items-center space-x-1 mt-1">
                        {contact.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {contact.notes && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {contact.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openEditContact(contact)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContact(contact.id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Broadcast Lists Tab */}
      {activeTab === 'lists' && (
        <div>
          {/* Actions Bar */}
          <div className="flex justify-end mb-4">
            <button
              onClick={() => {
                resetListForm();
                setEditingList(null);
                setShowListForm(true);
              }}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Broadcast List
            </button>
          </div>

          {/* Lists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-full text-center py-8 text-gray-500">Loading...</div>
            ) : lists.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                No broadcast lists found. Create your first list to send messages to multiple
                contacts.
              </div>
            ) : (
              lists.map((list) => (
                <div
                  key={list.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{list.name}</h3>
                      {list.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {list.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => openEditList(list)}
                        className="p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteList(list.id)}
                        className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Users className="w-4 h-4" />
                    <span>{list.contact_ids.length} contacts</span>
                  </div>

                  {!list.is_active && (
                    <div className="mt-2">
                      <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                        Inactive
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Contact Form Modal */}
      {showContactForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingContact ? 'Edit Contact' : 'Add Contact'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  placeholder="+33612345678"
                  value={contactFormData.phone_number}
                  onChange={(e) =>
                    setContactFormData((prev) => ({ ...prev, phone_number: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <p className="text-xs text-gray-500 mt-1">
                  International format with country code (e.g., +33612345678)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={contactFormData.name}
                  onChange={(e) =>
                    setContactFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={contactFormData.opt_in}
                    onChange={(e) =>
                      setContactFormData((prev) => ({ ...prev, opt_in: e.target.checked }))
                    }
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Contact has opted in to receive messages
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notes
                </label>
                <textarea
                  placeholder="Additional notes..."
                  value={contactFormData.notes}
                  onChange={(e) =>
                    setContactFormData((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowContactForm(false);
                  setEditingContact(null);
                  resetContactForm();
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={editingContact ? handleUpdateContact : handleCreateContact}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {editingContact ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Broadcast List Form Modal */}
      {showListForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingList ? 'Edit Broadcast List' : 'Create Broadcast List'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  List Name *
                </label>
                <input
                  type="text"
                  placeholder="My Broadcast List"
                  value={listFormData.name}
                  onChange={(e) =>
                    setListFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Description of this broadcast list..."
                  value={listFormData.description}
                  onChange={(e) =>
                    setListFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Contacts ({listFormData.contact_ids.length} selected)
                </label>
                <div className="border border-gray-300 dark:border-gray-600 rounded-lg max-h-64 overflow-y-auto">
                  {contacts.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      No contacts available. Add contacts first.
                    </div>
                  ) : (
                    contacts.map((contact) => (
                      <label
                        key={contact.id}
                        className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-200 dark:border-gray-700 last:border-b-0"
                      >
                        <input
                          type="checkbox"
                          checked={listFormData.contact_ids.includes(contact.id)}
                          onChange={(e) =>
                            handleContactSelection(contact.id, e.target.checked)
                          }
                          className="mr-3"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {contact.name}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {contact.phone_number}
                          </div>
                        </div>
                        {contact.opt_in && (
                          <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full">
                            Opt-in
                          </span>
                        )}
                      </label>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowListForm(false);
                  setEditingList(null);
                  resetListForm();
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={editingList ? handleUpdateList : handleCreateList}
                disabled={!listFormData.name || listFormData.contact_ids.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingList ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
