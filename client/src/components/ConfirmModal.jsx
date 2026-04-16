import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title = "Are you sure?", description, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop blur */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      {/* Modal */}
      <div className="bg-white rounded-card w-full max-w-sm relative z-10 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition">
          <X size={20} />
        </button>
        
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-error">
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-xl font-bold text-textPrimary mb-2">{title}</h2>
          <p className="text-sm text-textSecondary mb-6">{description}</p>
          
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-textPrimary font-medium rounded-btn transition-colors hover:scale-[1.02] active:scale-[0.98]"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm}
              className="flex-1 py-2.5 bg-error hover:bg-red-600 text-white font-medium rounded-btn transition-colors hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2"
              disabled={loading}
            >
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'Yes, Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
