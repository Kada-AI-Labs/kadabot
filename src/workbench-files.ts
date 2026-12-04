import { createHash } from 'node:crypto';
import { publishAssistantBytes } from './assistant-files.js';
import { Workspace } from './workspace.js';

export const workbenchFileMaxBytes = 5 * 1024 * 1024;
export class WorkbenchFileError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

/** Browser-selected bytes use the existing no-overwrite assistant file publisher. */
export async function importWorkbenchFile(project: string, id: string, name: unknown, content: Buffer) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) || typeof name !== 'string' || !name.length || name.length > 180 ||
      /[<>:"/\\|?*\u0000-\u001f\u007f]/.test(name) || /[. ]$/.test(name) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)) {
    throw new WorkbenchFileError(400, '请选择名称有效的本地文件。');
  }
  if (content.length > workbenchFileMaxBytes) throw new WorkbenchFileError(413, '每个文件最多 5 MiB。');
  const reference = '.sources/uploads/' + id + '/files/' + name;
  const receipt = { reference, name, bytes: content.length, sha256: createHash('sha256').update(content).digest('hex') };
  const workspace = await Workspace.open(project, { create: false });
  try {
    await publishAssistantBytes(workspace, '.sources/uploads/' + id + '/receipt.json', Buffer.from(JSON.stringify(receipt)));
    await publishAssistantBytes(workspace, reference, content);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'EACCES' || code === 'EPERM' || code === 'ENOSPC') throw new WorkbenchFileError(409, '无法保存所选文件，请检查工作区写入权限和可用空间。');
    throw new WorkbenchFileError(409, '原文件上传记录已变化，未覆盖已有内容。请重新选择文件。');
  }
  return receipt;
}
