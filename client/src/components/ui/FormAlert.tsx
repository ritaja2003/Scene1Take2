import { AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function FormAlert({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          role="alert"
          className="overflow-hidden"
        >
          <div className="flex items-start gap-3 rounded-xl border border-ember-400/30 bg-ember-500/10 px-4 py-3 text-sm text-ember-300">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
