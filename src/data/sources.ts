export interface Source {
  id: string;
  label: string;
  kind: 'artigo' | 'livro' | 'guia' | 'órgão de saúde';
  url?: string;
}

export const SOURCES: Record<string, Source> = {
  nccih: {
    id: 'nccih',
    label: 'NCCIH (NIH) · Massage Therapy: What You Need To Know',
    kind: 'órgão de saúde',
    url: 'https://www.nccih.nih.gov/health/massage-therapy-what-you-need-to-know',
  },
  umn: {
    id: 'umn',
    label: 'University of Minnesota · Taking Charge: quando evitar massagem',
    kind: 'guia',
    url: 'https://takingcharge.csh.umn.edu/explore-healing-practices/massage-therapy/are-there-times-when-i-shouldnt-have-massage',
  },
  painscience: {
    id: 'painscience',
    label: 'PainScience · Basic Self-Massage Tips for Myofascial Trigger Points',
    kind: 'guia',
    url: 'https://www.painscience.com/articles/self-massage.php',
  },
  painscienceBall: {
    id: 'painscienceBall',
    label: 'PainScience · Tennis ball massage guide',
    kind: 'guia',
    url: 'https://painscience.com/articles/tennis-ball.php',
  },
  ucr: {
    id: 'ucr',
    label: 'UC Riverside Wellness · Self-myofascial release with a ball',
    kind: 'guia',
    url: 'https://documents.ucr.edu/HR-Wellness/fswp-move-well-self-myofascial-released-ball.pdf',
  },
  aarp: {
    id: 'aarp',
    label: 'AARP · A Do-It-Yourself Massage Plan for Head-to-Toe Tension Relief',
    kind: 'guia',
    url: 'https://www.aarp.org/health/conditions-treatments/info-2021/self-massage-for-pain-relief.html',
  },
  healthlineSelf: {
    id: 'healthlineSelf',
    label: 'Healthline · Self-Massage for Pain Relief',
    kind: 'guia',
    url: 'https://www.healthline.com/health/self-massage',
  },
  healthlinePlantar: {
    id: 'healthlinePlantar',
    label: 'Healthline · Plantar fasciitis massage',
    kind: 'guia',
    url: 'https://www.healthline.com/health/plantar-fasciitis-massage',
  },
  cleveland: {
    id: 'cleveland',
    label: 'Cleveland Clinic · How Your Body Can Benefit From Myofascial Release',
    kind: 'órgão de saúde',
    url: 'https://health.clevelandclinic.org/how-your-body-can-benefit-from-myofascial-release',
  },
  hinge: {
    id: 'hinge',
    label: 'Hinge Health · Trigger point massage: what physical therapists want you to know',
    kind: 'guia',
    url: 'https://www.hingehealth.com/gb/en/resources/articles/trigger-point-massage/',
  },
  wiewelhove: {
    id: 'wiewelhove',
    label: 'Wiewelhove et al., 2019 · A Meta-Analysis of the Effects of Foam Rolling on Performance and Recovery',
    kind: 'artigo',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31024339/',
  },
  cheatham: {
    id: 'cheatham',
    label: 'Cheatham et al., 2015 · Effects of self-myofascial release: a systematic review',
    kind: 'artigo',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26592233/',
  },
  davies: {
    id: 'davies',
    label: 'Clair Davies · The Trigger Point Therapy Workbook (livro)',
    kind: 'livro',
  },
  fritz: {
    id: 'fritz',
    label: "Sandy Fritz · Mosby's Fundamentals of Therapeutic Massage (livro)",
    kind: 'livro',
  },
};
