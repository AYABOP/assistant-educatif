import type { MockAudioFile, MockSession } from '../../types';

export const mockAudioFiles: MockAudioFile[] = [
  {
    id: 'audio-comm-1',
    name: 'communication-professionnelle.mp3',
    duration: '18 min',
    size: '24 MB',
    format: 'mp3',
    course: 'Communication professionnelle',
  },
  {
    id: 'audio-db-1',
    name: 'normalisation-base-donnees.wav',
    duration: '12 min',
    size: '31 MB',
    format: 'wav',
    course: 'Normalisation des bases de données',
  },
  {
    id: 'audio-anatomy-1',
    name: 'anatomie-systeme-circulatoire.m4a',
    duration: '21 min',
    size: '28 MB',
    format: 'm4a',
    course: 'Anatomie du système circulatoire',
  },
];

const transcriptBase =
  "Dans cette séance, l'enseignant explique comment structurer un message professionnel clair et convaincant. Il insiste sur l'importance de l'écoute, de la reformulation et de la hiérarchie des idées afin de mieux transmettre l'information. Le cours montre aussi comment adapter son discours au contexte, au public et à l'objectif visé, avec plusieurs exemples tirés de situations académiques et professionnelles.";

const shortSummaryBase =
  "La séance présente les principes d'une communication claire, structurée et adaptée au contexte.";

const detailedSummaryBase =
  "Le cours rappelle qu'une bonne communication repose sur la clarté, la cohérence et l'adaptation au destinataire. L'enseignant souligne le rôle de l'écoute active, de la reformulation et du choix d'un vocabulaire précis. La séance montre également comment organiser ses idées de manière progressive afin de mieux convaincre et de faciliter la compréhension.";

const translationBase =
  "Cette leçon présente les bases d'une communication professionnelle efficace, fondée sur la clarté, l'écoute et l'organisation des idées.";

export const initialMockSessions: MockSession[] = [
  {
    id: '101',
    title: 'Communication professionnelle',
    fileName: 'communication-professionnelle.mp3',
    audioDuration: '18 min',
    language: 'FR',
    status: 'completed',
    createdAt: '2026-03-31T09:15:00.000Z',
    updatedAt: '2026-03-31T09:27:00.000Z',
    tags: ['Oral', 'Cours', 'Révision'],
    transcript: transcriptBase,
    shortSummary: shortSummaryBase,
    detailedSummary: detailedSummaryBase,
    translation: translationBase,
    course: 'Communication',
  },
  {
    id: '102',
    title: 'Normalisation des bases de données',
    fileName: 'normalisation-base-donnees.wav',
    audioDuration: '12 min',
    language: 'FR',
    status: 'edited',
    createdAt: '2026-03-29T14:10:00.000Z',
    updatedAt: '2026-03-29T14:24:00.000Z',
    tags: ['BDD', 'Schéma', 'Examen'],
    transcript:
      "Le cours revient sur les formes normales en base de données relationnelle. L'objectif principal est de réduire les redondances et d'améliorer la cohérence des informations stockées. L'enseignant compare les dépendances fonctionnelles avec des exemples concrets provenant d'un système de gestion universitaire.",
    shortSummary:
      "La séance explique les formes normales et montre comment structurer une base de données plus fiable et plus évolutive.",
    detailedSummary:
      "Cette séance de normalisation rappelle les dépendances fonctionnelles, la première, deuxième et troisième forme normale, ainsi que les problèmes liés aux redondances. L'enseignant montre qu'une bonne conception réduit les anomalies de mise à jour et facilite la maintenance des données dans un contexte universitaire.",
    translation:
      "Cette séance explique la normalisation des bases de données relationnelles, les dépendances fonctionnelles et les formes normales afin de limiter les redondances et de garantir la cohérence des données.",
    course: 'Bases de données',
  },
  {
    id: '103',
    title: 'Anatomie du système circulatoire',
    fileName: 'anatomie-systeme-circulatoire.m4a',
    audioDuration: '21 min',
    language: 'EN',
    status: 'processing',
    createdAt: '2026-03-30T16:02:00.000Z',
    updatedAt: '2026-03-30T16:05:00.000Z',
    tags: ['Santé', 'Anatomie'],
    transcript:
      "La séance décrit les principaux éléments du système circulatoire, notamment le cœur, les artères, les veines et les capillaires. L'enseignant explique le rôle de chaque structure dans la circulation du sang et insiste sur les liens entre oxygénation, nutrition cellulaire et élimination des déchets.",
    shortSummary:
      "Le cours présente les organes et les fonctions essentielles du système circulatoire.",
    detailedSummary:
      "Cette séance rappelle le rôle central du cœur comme pompe, puis détaille la fonction des artères, des veines et des capillaires. L'enseignant relie ensuite la circulation sanguine à l'apport en oxygène, au transport des nutriments et à l'élimination des déchets, afin d'offrir une vision globale du fonctionnement du corps.",
    translation:
      "This lesson presents the main structures of the circulatory system and explains how blood circulation supports oxygen supply, nutrition, and waste removal.",
    course: 'Anatomie',
  },
];

export const defaultMockUser = {
  id: 1,
  email: 'manar@addadi.com',
  full_name: 'Manar Addadi',
  preferred_language: 'fr',
  is_active: true,
  created_at: '2026-03-01T08:00:00.000Z',
  updated_at: '2026-03-31T09:00:00.000Z',
};
