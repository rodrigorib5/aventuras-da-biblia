/**
 * Registro da revisão bíblico-teológica de "Noé e a arca".
 *
 * SÓ UM REVISOR HUMANO muda este arquivo, depois de ler docs/revisao-noe.md.
 * Nenhum agente ou ferramenta preenche estes campos, nem como exemplo. Os
 * passos estão no fim daquele documento.
 */
export interface Review {
  editorialStatus: 'draft' | 'theological_review' | 'approved' | 'published';
  reviewer: string;
  /** AAAA-MM-DD */
  approvedAt: string;
  /** O código impresso no documento que a pessoa leu. */
  textCode: string;
}

export const noeReview: Review = {
  editorialStatus: 'draft',
  reviewer: '',
  approvedAt: '',
  textCode: '',
};

export const isApproved = (review: Review): boolean =>
  review.editorialStatus === 'approved' ||
  review.editorialStatus === 'published';
