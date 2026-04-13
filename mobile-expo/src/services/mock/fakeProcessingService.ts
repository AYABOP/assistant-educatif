export const demoProcessingSteps = [
  {
    key: 'uploading',
    title: 'Import',
    description: 'Préparation du fichier et organisation de la session.',
  },
  {
    key: 'transcribing',
    title: 'Lecture',
    description: 'Mise en forme du contenu pour une lecture plus claire.',
  },
  {
    key: 'summarizing',
    title: 'Résumé',
    description: 'Création d’une version courte puis d’une version détaillée.',
  },
  {
    key: 'translating',
    title: 'Traduction',
    description: 'Adaptation du contenu pour une lecture multilingue.',
  },
] as const;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const fakeProcessingService = {
  async run(onStepChange: (step: number) => void): Promise<void> {
    for (let index = 0; index < demoProcessingSteps.length; index += 1) {
      onStepChange(index);
      await delay(index === 0 ? 700 : 1100);
    }
  },
};
