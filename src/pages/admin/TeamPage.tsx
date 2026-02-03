import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Button, Input, Card, Badge, Modal, FileUpload } from '../../components/common';
import { teamService } from '../../services';
import type { TeamMember } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export const TeamPage: React.FC = () => {
  const { user } = useAuth();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    bio: '',
    photo: '',
    email: '',
    phone: '',
    linkedin: '',
    twitter: '',
    status: 'active' as 'active' | 'inactive',
  });

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    try {
      setIsLoading(true);
      const data = await teamService.getAll();
      setTeam(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load team members';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTeam = team.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    setEditingMember(null);
    setUploadedFile(null);
    setFormData({
      name: '',
      position: '',
      bio: '',
      photo: '',
      email: '',
      phone: '',
      linkedin: '',
      twitter: '',
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (member: TeamMember) => {
    setEditingMember(member);
    setUploadedFile(null);
    setFormData({
      name: member.name,
      position: member.position,
      bio: member.bio,
      photo: member.photo,
      email: member.email,
      phone: member.phone || '',
      linkedin: member.socialMedia?.linkedin || '',
      twitter: member.socialMedia?.twitter || '',
      status: member.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (memberId: string) => {
    if (!window.confirm('Are you sure you want to delete this team member?')) {
      return;
    }

    try {
      await teamService.delete(memberId);
      setTeam(team.filter(m => m.id !== memberId));
      toast.success('Team member deleted successfully');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete team member';
      toast.error(message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.companyId) {
      toast.error('No company ID found');
      console.error('User or companyId missing:', { user });
      return;
    }
    
    if (!formData.name.trim() || !formData.position.trim() || !formData.email.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);

      const memberData = {
        name: formData.name,
        position: formData.position,
        bio: formData.bio,
        photo: formData.photo,
        email: formData.email,
        phone: formData.phone,
        linkedIn: formData.linkedin,
        twitter: formData.twitter,
        companyId: user.companyId,
      };

      let savedMember: TeamMember;
      
      if (editingMember) {
        savedMember = await teamService.update(editingMember.id, memberData);
        
        // Upload photo if a new file was selected
        if (uploadedFile) {
          await teamService.uploadPhoto(savedMember.id, uploadedFile);
          savedMember = await teamService.getById(savedMember.id);
        }
        
        setTeam(team.map(m => m.id === editingMember.id ? savedMember : m));
        toast.success('Team member updated successfully');
      } else {
        savedMember = await teamService.create(memberData);
        
        // Upload photo if a file was selected
        if (uploadedFile) {
          await teamService.uploadPhoto(savedMember.id, uploadedFile);
          savedMember = await teamService.getById(savedMember.id);
        }
        
        setTeam([...team, savedMember]);
        toast.success('Team member created successfully');
      }
      
      setIsModalOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save team member';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
            <p className="text-gray-600 mt-1">Manage your team members</p>
          </div>
          <Button onClick={handleAdd} disabled={isLoading}>
            <span className="mr-2">+</span> Add Member
          </Button>
        </div>

        <Card>
          <div className="mb-6">
            <Input
              type="text"
              placeholder="Search team members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="text-gray-500 mt-2">Loading team members...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bio</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredTeam.map((member) => (
                      <tr key={member.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <img src={member.photo} alt={member.name} className="w-12 h-12 rounded-full object-cover" />
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{member.name}</div>
                              <div className="text-xs text-gray-500">{member.position}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{member.email}</div>
                          <div className="text-xs text-gray-500">{member.phone || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 line-clamp-2 max-w-md">
                            {member.bio}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={member.status === 'active' ? 'success' : 'error'}>
                            {member.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEdit(member)}
                            className="mr-2"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(member.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredTeam.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No team members found</p>
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title={editingMember ? 'Edit Team Member' : 'Add Team Member'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <Input
            label="Full Name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Position"
            type="text"
            required
            value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
              rows={3}
              required
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              disabled={isSubmitting}
            />
          </div>

          <FileUpload
            label="Photo"
            accept="image/*"
            maxSize={5 * 1024 * 1024}
            onUpload={(file) => setUploadedFile(file)}
            currentFile={formData.photo}
            onRemove={() => {
              setUploadedFile(null);
              setFormData({ ...formData, photo: '' });
            }}
            disabled={isSubmitting}
          />

          <Input
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Phone"
            type="text"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="LinkedIn URL"
            type="url"
            value={formData.linkedin}
            onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
            disabled={isSubmitting}
          />

          <Input
            label="Twitter URL"
            type="url"
            value={formData.twitter}
            onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
            disabled={isSubmitting}
          />

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingMember ? 'Update Member' : 'Add Member'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};
