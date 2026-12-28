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

// Page Calendrier : événements et réunions (CA, AG) à venir, mêlés par date et regroupés par mois.
// Rend une liste de mois ; chaque ligne porte sa date et soit « evenement », soit « reunion ».
export function calendrier(evenements, reunions, maintenant = new Date()) {
  const lignes = [
    ...evenements.map((evenement) => ({ evenement, data: { date: evenement.data.date } })),
    ...reunions.map((reunion) => ({ reunion, data: { date: new Date(reunion.date) } })),
  ];
  const mois = new Map();
  for (const { data, ...ligne } of separerEvenements(lignes, maintenant).aVenir) {
    const cle = data.date.toISOString().slice(0, 7);
    mois.set(cle, [...(mois.get(cle) ?? []), { date: data.date, ...ligne }]);
  }
  return [...mois.values()];
}
