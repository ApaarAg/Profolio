import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { EDITORIAL_EASE } from './MotionPrimitives';

interface ModalShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  labelledBy?: string;
  backdropClassName?: string;
  panelClassName?: string;
  children: React.ReactNode;
  titleForSrOnly?: string;
}

export function ModalShell({
  open,
  onOpenChange,
  backdropClassName,
  panelClassName,
  children,
  titleForSrOnly,
}: ModalShellProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className={clsx('modal-backdrop is-open vm-dialog-overlay', backdropClassName)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              aria-describedby={undefined}
            >
              <motion.div
                className="vm-dialog-positioner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <motion.div
                  className={clsx('vm-dialog-panel', panelClassName)}
                  initial={{ opacity: 0, scale: 0.965, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.975, y: 6 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                >
                  {titleForSrOnly && (
                    <Dialog.Title className="sr-only">{titleForSrOnly}</Dialog.Title>
                  )}
                  {children}
                </motion.div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
