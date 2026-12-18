const markText = 'MON RÉSEAU';

/** Converts a user-selected photo to a compressed WEBP and burns in the agency mark before it reaches storage. */
export async function watermarkImage(file: File): Promise<Blob> {
  const source = await createImageBitmap(file);
  const maxDimension = 2400;
  const scale = Math.min(1, maxDimension / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Impossible de traiter cette image.');
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const pad = Math.max(16, canvas.width * 0.025);
  const fontSize = Math.max(15, canvas.width * 0.018);
  context.font = `700 ${fontSize}px Manrope, Arial, sans-serif`;
  const textWidth = context.measureText(markText).width;
  const markWidth = textWidth + pad * 1.7;
  const markHeight = fontSize + pad;
  const x = canvas.width - markWidth - pad;
  const y = canvas.height - markHeight - pad;
  context.fillStyle = 'rgba(2, 43, 96, .76)';
  context.beginPath();
  context.roundRect(x, y, markWidth, markHeight, Math.max(6, fontSize * .35));
  context.fill();
  context.fillStyle = '#fff';
  context.fillText(markText, x + pad * .85, y + markHeight * .68);
  source.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('La conversion de l’image a échoué.')), 'image/webp', .84));
}
