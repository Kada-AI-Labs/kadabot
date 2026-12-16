type PickerModel = { provider: string; modelId: string; configured?: boolean };

export function isPreviewModel(model: PickerModel) {
  return model.provider === 'local-test' && model.modelId === 'scripted';
}

export function isSelectableModel(model: PickerModel) {
  return model.configured !== false && !isPreviewModel(model);
}

export function modelLabel(model: PickerModel & { name?: string }) {
  return isPreviewModel(model) ? '本地示例模型' : model.name || model.modelId;
}
