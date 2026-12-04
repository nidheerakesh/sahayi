export const saveUrl = (url: string, name: string): void => {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
};

export const saveText = (text: string, name: string): void => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  saveUrl(url, name);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
