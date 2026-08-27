"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

type ModalType = 'alert' | 'confirm';

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  title: string;
  message: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  icon?: 'info' | 'success' | 'warning' | 'error';
}

interface ModalContextType {
  showAlert: (title: string, message: string, icon?: 'info' | 'success' | 'warning' | 'error') => void;
  showConfirm: (title: string, message: string, onConfirm: () => void, onCancel?: () => void) => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    type: 'alert',
    title: '',
    message: '',
  });

  const showAlert = (title: string, message: string, icon: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    setModalState({ isOpen: true, type: 'alert', title, message, icon });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void, onCancel?: () => void) => {
    setModalState({ isOpen: true, type: 'confirm', title, message, onConfirm, onCancel });
  };

  const closeModal = () => {
    setModalState(prev => ({ ...prev, isOpen: false }));
  };

  const handleConfirm = () => {
    if (modalState.onConfirm) modalState.onConfirm();
    closeModal();
  };

  const handleCancel = () => {
    if (modalState.onCancel) modalState.onCancel();
    closeModal();
  };

  const getIcon = () => {
    switch (modalState.icon) {
      case 'success': return <CheckCircle size={32} color="#10b981" />;
      case 'warning': return <AlertCircle size={32} color="#f59e0b" />;
      case 'error': return <AlertCircle size={32} color="#ef4444" />;
      default: return <Info size={32} color="var(--primary)" />;
    }
  };

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      <AnimatePresence>
        {modalState.isOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              style={{ backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: '1.5rem', maxWidth: '400px', width: '90%', border: '1px solid var(--border)', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', textAlign: 'center' }}
            >
              <div style={{ margin: '0 auto 1rem', display: 'flex', justifyContent: 'center' }}>
                {modalState.type === 'confirm' ? <AlertCircle size={40} color="#f59e0b" /> : getIcon()}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{modalState.title}</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.6 }}>{modalState.message}</p>
              
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                {modalState.type === 'confirm' && (
                  <button 
                    className="btn-outline" 
                    style={{ flex: 1, padding: '0.75rem 1rem', fontSize: '1rem', fontWeight: 'bold' }}
                    onClick={handleCancel}
                  >
                    Batal
                  </button>
                )}
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, padding: '0.75rem 1rem', fontSize: '1rem', fontWeight: 'bold', minWidth: '120px' }}
                  onClick={modalState.type === 'confirm' ? handleConfirm : closeModal}
                >
                  {modalState.type === 'confirm' ? 'Ya, Yakin' : 'Mengerti'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
}
