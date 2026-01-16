import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Trash2, Copy, Check, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function AdminCoupons() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_type: 'percent',
    discount_value: 0,
    usage_limit_type: 'unlimited',
    usage_limit: null,
    expires_at: '',
    is_promotion: false,
    promotion_start_date: '',
    promotion_end_date: ''
  });
  const queryClient = useQueryClient();

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => base44.entities.Coupon.list('-created_date')
  });

  const createMutation = useMutation({
    mutationFn: (coupon) => base44.entities.Coupon.create(coupon),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      resetForm();
      setOpen(false);
      toast.success('Coupon created successfully');
    },
    onError: () => toast.error('Failed to create coupon')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, coupon }) => base44.entities.Coupon.update(id, coupon),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      resetForm();
      setOpen(false);
      toast.success('Coupon updated successfully');
    },
    onError: () => toast.error('Failed to update coupon')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Coupon.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon deleted');
    },
    onError: () => toast.error('Failed to delete coupon')
  });

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discount_type: 'percent',
      discount_value: 0,
      usage_limit_type: 'unlimited',
      usage_limit: null,
      expires_at: '',
      is_promotion: false,
      promotion_start_date: '',
      promotion_end_date: ''
    });
    setEditingId(null);
  };

  const openEditDialog = (coupon) => {
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      usage_limit_type: coupon.usage_limit_type,
      usage_limit: coupon.usage_limit,
      expires_at: coupon.expires_at || '',
      is_promotion: coupon.is_promotion || false,
      promotion_start_date: coupon.promotion_start_date || '',
      promotion_end_date: coupon.promotion_end_date || ''
    });
    setEditingId(coupon.id);
    setOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.code || !formData.discount_value) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (editingId) {
      updateMutation.mutate({ id: editingId, coupon: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Coupon Codes</CardTitle>
          <Dialog open={open} onOpenChange={(newOpen) => {
            setOpen(newOpen);
            if (!newOpen) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="bg-[#1e3a5f] hover:bg-[#2a4c6f]">
                <Plus className="w-4 h-4 mr-2" />
                New Coupon
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Coupon' : 'Create New Coupon'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold">Code</label>
                  <Input
                    placeholder="E.g., SUMMER2024"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Description</label>
                  <Input
                    placeholder="Summer discount"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold">Discount Type</label>
                    <Select value={formData.discount_type} onValueChange={(value) => setFormData({...formData, discount_type: value})}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percent">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold">Discount Value</label>
                    <Input
                      type="number"
                      placeholder={formData.discount_type === 'percent' ? '10' : '2.50'}
                      value={formData.discount_value}
                      onChange={(e) => setFormData({...formData, discount_value: parseFloat(e.target.value) || 0})}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold">Usage Limit</label>
                  <Select value={formData.usage_limit_type} onValueChange={(value) => setFormData({...formData, usage_limit_type: value, usage_limit: null})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unlimited">Unlimited</SelectItem>
                      <SelectItem value="single_use">Single Use</SelectItem>
                      <SelectItem value="multiple_use">Multiple Uses</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.usage_limit_type === 'multiple_use' && (
                  <div>
                    <label className="text-sm font-semibold">Max Uses</label>
                    <Input
                      type="number"
                      placeholder="10"
                      value={formData.usage_limit || ''}
                      onChange={(e) => setFormData({...formData, usage_limit: parseInt(e.target.value) || null})}
                      className="mt-1"
                    />
                  </div>
                )}

                <div>
                   <label className="text-sm font-semibold">Expires At (Optional)</label>
                   <Input
                     type="datetime-local"
                     value={formData.expires_at}
                     onChange={(e) => setFormData({...formData, expires_at: e.target.value})}
                     className="mt-1"
                   />
                </div>

                <div className="border-t pt-4">
                   <label className="flex items-center gap-2 cursor-pointer">
                     <input
                       type="checkbox"
                       checked={formData.is_promotion}
                       onChange={(e) => setFormData({...formData, is_promotion: e.target.checked})}
                       className="w-4 h-4"
                     />
                     <span className="text-sm font-semibold">Public Promotion</span>
                   </label>
                   <p className="text-xs text-gray-500 mt-1">Show promotional pricing on pricing page</p>
                </div>

                {formData.is_promotion && (
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="text-sm font-semibold">Promotion Start</label>
                       <Input
                         type="datetime-local"
                         value={formData.promotion_start_date}
                         onChange={(e) => setFormData({...formData, promotion_start_date: e.target.value})}
                         className="mt-1"
                       />
                     </div>
                     <div>
                       <label className="text-sm font-semibold">Promotion End</label>
                       <Input
                         type="datetime-local"
                         value={formData.promotion_end_date}
                         onChange={(e) => setFormData({...formData, promotion_end_date: e.target.value})}
                         className="mt-1"
                       />
                     </div>
                   </div>
                )}

                <Button type="submit" className="w-full bg-[#1e3a5f] hover:bg-[#2a4c6f]" disabled={createMutation.isPending || updateMutation.isPending}>
                   {createMutation.isPending || updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                   {editingId ? 'Update Coupon' : 'Create Coupon'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {!coupons || coupons.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No coupons yet. Create one to get started!</p>
          ) : (
            <div className="space-y-3">
              {coupons.map((coupon) => (
                <div key={coupon.id} className="border rounded-lg p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <code className="font-bold text-lg">{coupon.code}</code>
                      <Badge variant={coupon.is_active ? 'default' : 'secondary'}>
                        {coupon.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      {coupon.discount_type === 'percent' ? (
                        <Badge variant="outline">{coupon.discount_value}% off</Badge>
                      ) : (
                        <Badge variant="outline">${coupon.discount_value.toFixed(2)} off</Badge>
                      )}
                    </div>
                    {coupon.description && (
                       <p className="text-sm text-gray-600 mb-2">{coupon.description}</p>
                     )}
                     {coupon.is_promotion && (
                       <p className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded mb-2 inline-block">Public Promotion</p>
                     )}
                     <div className="text-xs text-gray-500 space-y-1">
                       <p>Usage: {coupon.times_used} / {
                         coupon.usage_limit_type === 'unlimited' ? '∞' :
                         coupon.usage_limit_type === 'single_use' ? '1' :
                         coupon.usage_limit
                       }</p>
                       {coupon.expires_at && (
                         <p>Expires: {format(new Date(coupon.expires_at), 'MMM d, yyyy')}</p>
                       )}
                       {coupon.is_promotion && coupon.promotion_start_date && coupon.promotion_end_date && (
                         <p>Promotion: {format(new Date(coupon.promotion_start_date), 'MMM d')} - {format(new Date(coupon.promotion_end_date), 'MMM d, yyyy')}</p>
                       )}
                     </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyCode(coupon.code)}
                      className="gap-2"
                    >
                      {copied === coupon.code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditDialog(coupon)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteMutation.mutate(coupon.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}