// Sépare les événements à venir (dès le jour même) des passés.
// À venir : du plus proche au plus lointain. Passés : du plus récent au plus ancien.
export function separerEvenements(evenements, maintenant = new Date()) {
  const debutDuJour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  const parDate = [...evenements].sort((a, b) => a.data.date - b.data.date);
  return {
    aVenir: parDate.filter((e) => e.data.date >= debutDuJour),
    passes: parDate.filter((e) => e.data.date < debutDuJour).reverse(),
  };
}
