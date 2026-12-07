// Réduit la photo avant de l'enregistrer dans le navigateur.
export async function reduirePhoto(fichier, largeurMax = 420) {
  const image = await createImageBitmap(fichier);
  const k = Math.min(1, largeurMax / image.width);
  const toile = document.createElement('canvas');
  toile.width = Math.round(image.width * k);
  toile.height = Math.round(image.height * k);
  const dessin = toile.getContext('2d');
  dessin.fillStyle = '#fff';
  dessin.fillRect(0, 0, toile.width, toile.height);
  dessin.drawImage(image, 0, 0, toile.width, toile.height);
  return toile.toDataURL('image/jpeg', 0.88);
}
