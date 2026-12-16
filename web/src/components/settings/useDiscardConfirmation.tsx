import { useState } from 'react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function useDiscardConfirmation() {
  const [pending, setPending] = useState<{ description: string; proceed: () => void }>();

  function confirmDiscard(description: string, proceed: () => void) {
    setPending({ description, proceed });
  }

  const discardDialog = <AlertDialog open={!!pending} onOpenChange={open => { if (!open) setPending(undefined); }}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>要放弃更改吗？</AlertDialogTitle>
        <AlertDialogDescription>{pending?.description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel variant="ghost">继续编辑</AlertDialogCancel>
        <AlertDialogAction variant="destructive" onClick={() => {
          setPending(undefined);
          pending?.proceed();
        }}>放弃更改</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;

  return { confirmDiscard, discardDialog };
}
