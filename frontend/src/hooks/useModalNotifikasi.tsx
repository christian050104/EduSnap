import type { ReactNode } from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import ModalNotifikasi from '../components/ModalNotifikasi';

type ModalType = 'success' | 'error' | 'warning' | 'info';

interface ModalOptions {
  title: string;
  message: string;
  type?: ModalType;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}
//cek
interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: ModalType;
  confirmText: string;
  cancelText: string;
}

interface UseModalNotifikasiResult {
  showModal: (options: ModalOptions) => void;
  closeModal: () => void;
  modalElement: ReactNode;
}

export const useModalNotifikasi = (): UseModalNotifikasiResult => {
  const [state, setState] = useState<ModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    confirmText: 'Tutup',
    cancelText: '',
  });

  const confirmHandler = useRef<(() => void) | undefined>(undefined);
  const cancelHandler = useRef<(() => void) | undefined>(undefined);

  const closeModal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isOpen: false,
    }));
  }, []);

  const handleConfirm = useCallback(() => {
    if (confirmHandler.current) {
      confirmHandler.current();
    }
    closeModal();
  }, [closeModal]);

  const handleCancel = useCallback(() => {
    if (cancelHandler.current) {
      cancelHandler.current();
    }
    closeModal();
  }, [closeModal]);

  const showModal = useCallback((options: ModalOptions) => {
    confirmHandler.current = options.onConfirm;
    cancelHandler.current = options.onCancel;

    setState({
      isOpen: true,
      title: options.title,
      message: options.message,
      type: options.type ?? 'info',
      confirmText: options.confirmText ?? 'Tutup',
      cancelText: options.cancelText ?? '',
    });
  }, []);

  const modalElement = useMemo(
    () => (
      <ModalNotifikasi
        isOpen={state.isOpen}
        title={state.title}
        message={state.message}
        type={state.type}
        confirmText={state.confirmText}
        cancelText={state.cancelText}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    ),
    [handleCancel, handleConfirm, state]
  );

  return {
    showModal,
    closeModal,
    modalElement,
  };
};

export default useModalNotifikasi;

