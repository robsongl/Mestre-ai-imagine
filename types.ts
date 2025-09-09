// FIX: Removed a self-import of 'Mode' that was causing a declaration conflict.
export enum Mode {
  CREATE = 'create',
  EDIT = 'edit',
}

export type CreateFunction = 'free' | 'sticker' | 'text' | 'comic' | 'sketch' | 'commercial';
export type EditFunction = 'add-remove' | 'retouch' | 'style' | 'compose';

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3';

export interface UploadedImage {
  base64: string;
  mimeType: string;
}