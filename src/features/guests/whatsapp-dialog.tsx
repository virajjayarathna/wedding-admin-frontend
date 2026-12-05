'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { WhatsAppLinkData } from '@/lib/types';

/**
 * Copy text to the clipboard, falling back to a hidden textarea + execCommand.
 * navigator.clipboard is only available in a secure context, so the modern
 * path silently disappears whenever the admin panel is reached over plain
 * http:// on a LAN address — which is exactly how it gets used before a
 * domain is set up. Returns false only if both paths fail.
 */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permission denied or unavailable — fall through to the legacy path.
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface WhatsAppDialogProps {
  data: WhatsAppLinkData | null;
  onOpenChange: (open: boolean) => void;
}

export function WhatsAppDialog({ data, onOpenChange }: WhatsAppDialogProps) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  async function handleCopy() {
    if (!data) return;
    const ok = await copyToClipboard(data.message);
    if (!ok) {
      toast.error('Clipboard blocked by the browser — select the message above and copy it manually.');
      return;
    }
    setCopied(true);
    toast.success('Message copied — paste it into the WhatsApp chat');
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog open={!!data} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-0 overflow-hidden sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send Invitation</DialogTitle>
        </DialogHeader>
        {data && (
          <div className="min-w-0 space-y-3">
            <p className="text-sm text-muted-foreground">
              Invite link for <strong className="text-foreground">{data.guestName}</strong>:
            </p>
            <div className="rounded-lg bg-muted p-3 text-[13px] [overflow-wrap:anywhere] text-primary">{data.inviteUrl}</div>
            <div className="max-h-56 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg bg-muted p-3 text-[13px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] text-muted-foreground [scrollbar-width:thin]">
              {data.message}
            </div>
            <p className="text-[11.5px] leading-normal text-muted-foreground">
              Copy this and paste it into the guest&apos;s WhatsApp chat. The preview card — photo, couple names and date
              — is built by WhatsApp from the link itself, so it appears above the message on its own once you paste.
              Give it a second to load before you hit send.
            </p>
            <div className="flex gap-2.5">
              <Button type="button" className="flex-1" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="size-4" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-4" /> Copy Message
                  </>
                )}
              </Button>
              {data.whatsappUrl && (
                <Button variant="secondary" asChild>
                  <a href={data.whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" /> Open WhatsApp
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
